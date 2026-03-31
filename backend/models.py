from pydantic import BaseModel
from typing import Optional, List
from enum import Enum


class EmotionState(str, Enum):
    CALM = "calm"
    ANXIOUS = "anxious"
    PANIC = "panic"
    OVERCONFIDENT = "overconfident"


class BehavioralSignals(BaseModel):
    mouse_velocity: float = 0.5       # pixels per ms
    click_rate: float = 1.5           # clicks per 10 seconds
    typing_speed: float = 40.0        # keystrokes per minute
    backspace_ratio: float = 0.05     # backspaces / total keystrokes
    decision_time: float = 30.0       # seconds from page load to action
    navigation_urgency: float = 0.5   # page switches per minute
    scroll_velocity: float = 50.0     # pixels per second


class ReasoningStep(BaseModel):
    label: str
    inference: str
    risk_impact: str
    recommendation: str


class EmotionResponse(BaseModel):
    state: EmotionState
    score: float
    confidence: float
    rule_flags: List[str]
    explanation: str
    intervention_required: bool
    reasoning_tree: List[ReasoningStep] = []


class CalibrationStatus(BaseModel):
    calibration_score: float
    total_sessions: int
    overrides_total: int
    heeded_total: int
    personalization_factor: float
    status: str


class GoalCollisionRequest(BaseModel):
    transaction_type: str
    amount: float
    emi: Optional[float] = None
    tenure_months: Optional[int] = 60


class GoalImpact(BaseModel):
    goal_name: str
    icon: str
    current_deadline: str
    new_deadline: str
    delay_months: int
    delay_display: str
    severity: str


class GoalCollisionResponse(BaseModel):
    affected_goals: List[GoalImpact]
    total_monthly_impact: float
    primary_message: str


class LifeShockRequest(BaseModel):
    rent_increase_pct: float = 0.0
    interest_rate_hike_pct: float = 0.0
    income_drop_pct: float = 0.0
    proposed_emi: float = 0.0


class MonthlyProjection(BaseModel):
    month: str
    income: float
    expenses: float
    emi_total: float
    free_cash: float
    cumulative_savings: float


class LifeShockResponse(BaseModel):
    projections: List[MonthlyProjection]
    survival_months: int
    danger_threshold_month: Optional[str]
    summary: str


class DecisionLog(BaseModel):
    action_type: str
    amount: float
    emotion_state: str
    emotion_score: float
    intervention_shown: bool
    user_overrode: bool
    notes: str = ""
