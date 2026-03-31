from datetime import datetime
from dateutil.relativedelta import relativedelta
from models import LifeShockRequest, LifeShockResponse, MonthlyProjection
from typing import Optional

BASE = {
    "income": 120_000,
    "rent": 25_000,
    "food": 12_000,
    "transport": 5_000,
    "utilities": 3_000,
    "entertainment": 5_000,
    "existing_emis": 13_000,
}


def calculate_life_shock(req: LifeShockRequest) -> LifeShockResponse:
    income = BASE["income"] * (1 - req.income_drop_pct / 100)
    rent = BASE["rent"] * (1 + req.rent_increase_pct / 100)
    emi_multiplier = 1 + req.interest_rate_hike_pct * 0.06
    existing_emis = BASE["existing_emis"] * emi_multiplier
    new_emi = req.proposed_emi * emi_multiplier
    total_emis = existing_emis + new_emi
    fixed_other = BASE["food"] + BASE["transport"] + BASE["utilities"] + BASE["entertainment"]

    today = datetime.now().date()
    projections = []
    cumulative = 0.0
    danger_month: Optional[str] = None
    survival_months = 12

    for i in range(12):
        month_date = today + relativedelta(months=i)
        label = month_date.strftime("%b '%y")
        m_income = income * (1 + i * 0.002)
        m_rent = rent * (1 + i * 0.004)
        free_cash = m_income - m_rent - fixed_other - total_emis
        cumulative += free_cash

        if free_cash < 0 and danger_month is None:
            danger_month = label
            survival_months = i

        projections.append(MonthlyProjection(
            month=label,
            income=round(m_income),
            expenses=round(m_rent + fixed_other),
            emi_total=round(total_emis),
            free_cash=round(free_cash),
            cumulative_savings=round(max(0, cumulative)),
        ))

    if danger_month:
        summary = (
            f"⚠️ Cash flow turns negative in {danger_month}. "
            f"You have {survival_months} month{'s' if survival_months != 1 else ''} "
            f"before entering debt territory."
        )
    else:
        avg_surplus = int(sum(p.free_cash for p in projections) / 12)
        summary = (
            f"Cash flow remains positive across all 12 months. "
            f"Average monthly surplus: ₹{avg_surplus:,}."
        )

    return LifeShockResponse(
        projections=projections,
        survival_months=survival_months,
        danger_threshold_month=danger_month,
        summary=summary,
    )
