
from typing import Annotated
from threading import Lock
from datetime import datetime

import httpx2
from time import perf_counter

from fastapi import FastAPI, HTTPException, Query
from pydantic import (
    BaseModel,
    Field,
    StringConstraints,
    ValidationError
)

from google.genai import errors
from sqlalchemy.exc import SQLAlchemyError

from main import simulate_reality
from comparison import compare_scenarios
from multi_agent import app as agent_workflow
from rag import (
    retrieve_evidence,
    get_retrieval_cache_info
)
from api_utils import cached_simulation

from database import (
    save_run,
    list_runs,
    get_run
)

from schemas import (
    SimulationResult,
    ComparisonResult,
    AgentReport,
    CriticReport,
    GroundedSimulationResult
)


# FastAPI application

app = FastAPI(
    title="WhatIF AI",
    description="Multi-Agent Alternative Reality Simulator",
    version="1.1.0"
)

operation_lock = Lock()

# ==================================================
# PHASE 18 - API PERFORMANCE MONITORING
# ==================================================

@app.middleware("http")
async def measure_response_time(request, call_next):

    start = perf_counter()

    response = await call_next(request)

    elapsed = (perf_counter() - start) * 1000

    response.headers["X-Response-Time-Ms"] = (
        f"{elapsed:.2f}"
    )

    response.headers["Server-Timing"] = (
        f"app;dur={elapsed:.2f}"
    )

    return response


# Input validation

ScenarioText = Annotated[
    str,
    StringConstraints(
        strip_whitespace=True,
        min_length=1,
        max_length=2000
    )
]


# Request models

class SimulationRequest(BaseModel):
    scenario: ScenarioText


class ComparisonRequest(BaseModel):
    scenario_a: ScenarioText
    scenario_b: ScenarioText


class EvidenceRequest(BaseModel):
    query: ScenarioText
    top_k: int = Field(default=3, ge=1, le=20)


# Response models

class SimulationResponse(SimulationResult):
    scenario: str


class ComparisonResponse(BaseModel):
    scenario_a: SimulationResponse
    scenario_b: SimulationResponse
    comparison: ComparisonResult


class MultiAgentResponse(BaseModel):
    scenario: str
    evidence: list[dict]
    reports: dict[str, AgentReport]
    critique: CriticReport
    simulation: GroundedSimulationResult


class EvidenceResponse(BaseModel):
    query: str
    evidence: list[dict]


class HistoryItem(BaseModel):
    id: str
    run_type: str
    input_data: dict
    created_at: datetime


class HistoryDetail(HistoryItem):
    result_data: dict


# Safe AI task execution

def run_task(function, *args, **kwargs):

    if not operation_lock.acquire(blocking=False):
        raise HTTPException(
            status_code=409,
            detail="Another operation is running. Try again later."
        )

    try:
        return function(*args, **kwargs)

    except errors.APIError as error:

        if error.code == 503:
            raise HTTPException(
                status_code=503,
                detail="Gemini is currently unavailable."
            ) from error

        if error.code == 429:
            raise HTTPException(
                status_code=429,
                detail="Gemini API rate limit reached."
            ) from error

        raise HTTPException(
            status_code=502,
            detail=f"Gemini API request failed: {error.code}"
        ) from error

    except httpx2.RequestError as error:

        raise HTTPException(
            status_code=503,
            detail="Network connection interrupted. Try again."
        ) from error

    except ValueError as error:

        raise HTTPException(
            status_code=502,
            detail="Invalid simulation data or AI response."
        ) from error

    except FileNotFoundError as error:

        raise HTTPException(
            status_code=500,
            detail="A required application file is missing."
        ) from error

    finally:
        operation_lock.release()


# Safe database operations

def db_task(function, *args, **kwargs):

    try:
        return function(*args, **kwargs)

    except SQLAlchemyError as error:

        raise HTTPException(
            status_code=503,
            detail="Database operation failed. Check PostgreSQL."
        ) from error


# Generate and save validated results

def run_and_save(
    run_type,
    request,
    response_model,
    function,
    *args
):

    result = run_task(function, *args)

    try:

        validated_result = response_model.model_validate(
            result
        ).model_dump(mode="json")

    except ValidationError as error:

        raise HTTPException(
            status_code=502,
            detail="Generated result failed schema validation."
        ) from error

    run_id = db_task(
        save_run,
        run_type,
        request.model_dump(mode="json"),
        validated_result
    )

    print(f"Run saved to PostgreSQL: {run_id}")

    return validated_result


# Home endpoint

@app.get("/")
def home():

    return {
        "application": "WhatIF AI",
        "version": "1.1.0",
        "message": "Welcome to the Alternative Reality API"
    }


# Health check

@app.get("/health")
def health_check():

    return {
        "status": "running"
    }


# Scenario simulation

@app.post(
    "/simulate",
    response_model=SimulationResponse
)
def simulate(request: SimulationRequest):

    return run_and_save(
        "simulation",
        request,
        SimulationResponse,
        cached_simulation,
        request.scenario,
        simulate_reality
    )


# Scenario comparison

@app.post(
    "/compare",
    response_model=ComparisonResponse
)
def compare(request: ComparisonRequest):

    if request.scenario_a.casefold() == request.scenario_b.casefold():

        raise HTTPException(
            status_code=400,
            detail="Please provide two different scenarios."
        )

    return run_and_save(
        "comparison",
        request,
        ComparisonResponse,
        compare_scenarios,
        request.scenario_a,
        request.scenario_b
    )


# Multi-agent simulation

@app.post(
    "/multi-agent",
    response_model=MultiAgentResponse
)
def multi_agent(request: SimulationRequest):

    initial_state = {
        "scenario": request.scenario,
        "reports": {},
        "evidence": []
    }

    return run_and_save(
        "multi_agent",
        request,
        MultiAgentResponse,
        agent_workflow.invoke,
        initial_state
    )


# Semantic evidence search

@app.post(
    "/evidence",
    response_model=EvidenceResponse
)
def evidence_search(request: EvidenceRequest):

    evidence = run_task(
        retrieve_evidence,
        request.query,
        request.top_k
    )

    return {
        "query": request.query,
        "evidence": evidence
    }


# Retrieve simulation history

@app.get(
    "/history",
    response_model=list[HistoryItem]
)
def history(
    limit: int = Query(default=20, ge=1, le=100)
):

    return db_task(list_runs, limit)


# Retrieve a specific saved simulation

@app.get(
    "/history/{run_id}",
    response_model=HistoryDetail
)
def history_detail(run_id: str):

    record = db_task(get_run, run_id)

    if record is None:

        raise HTTPException(
            status_code=404,
            detail="Simulation record not found."
        )

    return record
# ==================================================
# PERFORMANCE STATISTICS ENDPOINT
# ==================================================

@app.get("/performance")
def performance():

    return {
        "evidence_cache": get_retrieval_cache_info(),
        "scope": "Current backend process",
        "timing_header": "X-Response-Time-Ms"
    }
