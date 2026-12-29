import base64
import binascii
import os
import secrets

from collections import deque
from contextlib import asynccontextmanager
from pathlib import Path
from time import monotonic

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from api import app as backend
from database import init_db


# ==================================================
# DEPLOYMENT CONFIGURATION
# ==================================================

ROOT = Path(__file__).resolve().parent

DIST = ROOT / "frontend" / "dist"

MAX_RUNS_PER_HOUR = 6

_attempts = deque()


# ==================================================
# APPLICATION STARTUP
# ==================================================

@asynccontextmanager
async def lifespan(app):

    password = os.getenv("DEMO_PASSWORD", "")

    if len(password) < 16:

        raise RuntimeError(
            "Set DEMO_PASSWORD with at least 16 characters."
        )

    if not (DIST / "index.html").is_file():

        raise RuntimeError(
            "Frontend build missing."
        )

    app.state.demo_password = password

    init_db()

    yield


# ==================================================
# PRODUCTION APPLICATION
# ==================================================

app = FastAPI(
    title="WhatIF AI Deployment",
    docs_url=None,
    redoc_url=None,
    openapi_url=None,
    lifespan=lifespan
)


# ==================================================
# AUTHENTICATION
# ==================================================

def authorized(header, password):

    scheme, _, token = header.partition(" ")

    if scheme.lower() != "basic" or not token:

        return False

    try:

        decoded = base64.b64decode(
            token,
            validate=True
        )

        decoded = decoded.decode("utf-8")

        user, separator, supplied = (
            decoded.partition(":")
        )

    except (ValueError, UnicodeError, binascii.Error):

        return False

    return (
        bool(separator)
        and secrets.compare_digest(
            user.encode(),
            b"demo"
        )
        and secrets.compare_digest(
            supplied.encode(),
            password.encode()
        )
    )


# ==================================================
# SECURITY AND RATE LIMITING MIDDLEWARE
# ==================================================

@app.middleware("http")
async def demo_guard(request: Request, call_next):

    if (
        request.url.path == "/healthz"
        and request.method == "GET"
    ):

        return await call_next(request)

    if not authorized(
        request.headers.get("Authorization", ""),
        request.app.state.demo_password
    ):

        return JSONResponse(
            {
                "detail": "Demo authentication required."
            },
            status_code=401,
            headers={
                "WWW-Authenticate":
                    'Basic realm="WhatIF AI"',

                "Cache-Control": "no-store"
            }
        )

    if request.method == "POST":

        if (
            request.headers.get("Sec-Fetch-Site")
            == "cross-site"
        ):

            return JSONResponse(
                {
                    "detail": "Cross-site request blocked."
                },
                status_code=403
            )

        if request.url.path.rstrip("/") in {

            "/api/simulate",
            "/api/compare",
            "/api/multi-agent"

        }:

            now = monotonic()

            while (
                _attempts
                and now - _attempts[0] >= 3600
            ):

                _attempts.popleft()

            if len(_attempts) >= MAX_RUNS_PER_HOUR:

                return JSONResponse(
                    {
                        "detail":
                            "Demo request limit reached. Try later."
                    },
                    status_code=429
                )

            _attempts.append(now)

    response = await call_next(request)

    response.headers["Cache-Control"] = "no-store"

    return response


# ==================================================
# PRODUCTION HEALTH CHECK
# ==================================================

@app.get("/healthz")
def healthz():

    return {
        "status": "running"
    }


# ==================================================
# MOUNT BACKEND AND FRONTEND
# ==================================================

app.mount("/api", backend)

app.mount(
    "/",
    StaticFiles(
        directory=str(DIST),
        html=True,
        check_dir=False
    )
)