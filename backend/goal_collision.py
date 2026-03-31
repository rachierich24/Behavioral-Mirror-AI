import math
from datetime import datetime
from dateutil.relativedelta import relativedelta
from models import GoalCollisionRequest, GoalCollisionResponse, GoalImpact

# Mock user financial profile
USER_GOALS = [
    {"name": "First Home", "icon": "🏡", "target": 5_000_000, "saved": 800_000,
     "monthly_contribution": 15_000},
    {"name": "Emergency Fund", "icon": "🛡️", "target": 600_000, "saved": 150_000,
     "monthly_contribution": 5_000},
    {"name": "Retirement Corpus", "icon": "🌴", "target": 20_000_000, "saved": 2_000_000,
     "monthly_contribution": 20_000},
    {"name": "Child's Education", "icon": "🎓", "target": 3_000_000, "saved": 500_000,
     "monthly_contribution": 10_000},
]

FREE_MONTHLY_CASH = 25_000   # after all current expenses
EXISTING_EMIS = 13_000


def _months_to_goal(target: float, saved: float, monthly: float, annual_rate: float = 0.09) -> float:
    remaining = target - saved
    if remaining <= 0:
        return 0.0
    if monthly <= 0:
        return float("inf")
    r = annual_rate / 12
    try:
        n = math.log(1 + remaining * r / monthly) / math.log(1 + r)
        return max(0.0, n)
    except (ValueError, ZeroDivisionError):
        return float("inf")


def _fmt_months(months: float) -> str:
    if months == float("inf"):
        return "Never"
    y, m = int(months // 12), int(months % 12)
    if y == 0:
        return f"{m}mo"
    if m == 0:
        return f"{y}yr"
    return f"{y}yr {m}mo"


def calculate_goal_collision(req: GoalCollisionRequest) -> GoalCollisionResponse:
    # Derive monthly EMI from amount if not supplied
    new_emi = req.emi if req.emi else req.amount / max(req.tenure_months or 60, 1)

    today = datetime.now().date()
    affected = []

    # How much of free cash does this new EMI consume?
    available = max(FREE_MONTHLY_CASH - EXISTING_EMIS, 1)
    reduction_ratio = min(1.0, new_emi / available)

    for goal in USER_GOALS:
        cur_months = _months_to_goal(goal["target"], goal["saved"], goal["monthly_contribution"])
        new_contrib = goal["monthly_contribution"] * max(0.0, 1 - reduction_ratio * 0.75)
        new_months = _months_to_goal(goal["target"], goal["saved"], new_contrib)
        delay = int(max(0, new_months - cur_months))

        if delay == 0:
            continue

        cur_date = (today + relativedelta(months=int(cur_months))).strftime("%b %Y")
        new_date = (today + relativedelta(months=int(new_months))).strftime("%b %Y")
        severity = "low" if delay < 6 else "medium" if delay < 12 else "high" if delay < 24 else "critical"

        affected.append(GoalImpact(
            goal_name=goal["name"],
            icon=goal["icon"],
            current_deadline=cur_date,
            new_deadline=new_date,
            delay_months=delay,
            delay_display=_fmt_months(delay),
            severity=severity,
        ))

    sev_order = {"critical": 0, "high": 1, "medium": 2, "low": 3}
    affected.sort(key=lambda g: sev_order[g.severity])

    primary_msg = ""
    if affected:
        p = affected[0]
        primary_msg = (
            f"This {req.transaction_type} of ₹{req.amount:,.0f} delays your "
            f"{p.goal_name} by {p.delay_display}"
        )

    return GoalCollisionResponse(
        affected_goals=affected[:4],
        total_monthly_impact=round(new_emi, 0),
        primary_message=primary_msg,
    )
