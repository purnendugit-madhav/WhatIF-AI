
from pydantic import BaseModel


class TimelineEvent(BaseModel):
    time_period: str
    event: str
    consequence: str


class Impact(BaseModel):
    economic: str
    social: str
    technological: str
    environmental: str
    political: str


class TimelineBranch(BaseModel):
    title: str
    description: str
    assumptions: list[str]
    trigger: str
    timeline: list[TimelineEvent]
    impacts: Impact
    final_outcome: str


class BranchingTimelines(BaseModel):
    divergence_point: str
    optimistic: TimelineBranch
    moderate: TimelineBranch
    pessimistic: TimelineBranch


class SimulationResult(BaseModel):
    overview: str
    assumptions: list[str]
    short_term_consequences: list[str]
    long_term_consequences: list[str]
    impacts: Impact
    timeline: list[TimelineEvent]
    branching_timelines: BranchingTimelines
    best_case: str
    worst_case: str
    uncertainties: list[str]
    conclusion: str

class DimensionComparison(BaseModel):
    scenario_a: str
    scenario_b: str
    key_difference: str


class ComparisonResult(BaseModel):
    overview: str
    comparison_basis: str
    economic: DimensionComparison
    social: DimensionComparison
    technological: DimensionComparison
    environmental: DimensionComparison
    political: DimensionComparison
    similarities: list[str]
    key_differences: list[str]
    major_risks: list[str]
    uncertainties: list[str]
    conclusion: str


class AgentReport(BaseModel):
    summary: str
    key_findings: list[str]
    assumptions: list[str]
    causal_relationships: list[str]
    risks: list[str]
    opportunities: list[str]
    uncertainties: list[str]


class CriticReport(BaseModel):
    contradictions: list[str]
    unsupported_claims: list[str]
    suggested_corrections: list[str]
    unresolved_uncertainties: list[str]
    overall_assessment: str

class EvidenceUse(BaseModel):
    source_id: str
    claim: str


class GroundedSimulationResult(SimulationResult):
    evidence_usage: list[EvidenceUse]
    evidence_limitations: list[str]
