from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from models import BehavioralSignals, GoalCollisionRequest, LifeShockRequest, DecisionLog
from behavioral_engine import engine
from goal_collision import calculate_goal_collision
from life_shock import calculate_life_shock
import aiosqlite
from datetime import datetime

app = FastAPI(title="Behavioral Mirror AI", version="1.0.0", description="Emotion-aware financial gatekeeping agent")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DB_PATH = "behavioral_mirror.db"

MOCK_HISTORY = [
    ("2025-11-15T10:23:00", "stock_sell", 45000, "panic", 84, 1, 1,
     "Sold Infosys during market dip (-9%). AI detected panic. User overrode. Stock recovered 14% next week."),
    ("2025-12-02T14:05:00", "loan_apply", 300000, "anxious", 62, 1, 0,
     "Personal loan application. AI showed goal collision (delayed Home by 8mo). User cancelled."),
    ("2026-01-10T09:30:00", "stock_buy", 25000, "overconfident", 73, 1, 0,
     "Bought small-cap stock rapidly. AI flagged overconfidence. User switched to a safer Nifty 50 ETF."),
    ("2026-02-14T16:45:00", "loan_apply", 800000, "panic", 91, 1, 0,
     "Car loan enquiry during FOMO event. AI intervened with Life Shock Simulator. User paused 2 weeks."),
    ("2026-03-01T11:20:00", "stock_sell", 120000, "calm", 14, 0, 0,
     "Planned portfolio rebalancing. No intervention needed. Proceeded normally."),
    ("2026-03-15T15:30:00", "loan_apply", 500000, "overconfident", 69, 1, 1,
     "Home renovation loan. AI warned of overconfidence. User overrode after reviewing goals."),
]


@app.on_event("startup")
async def startup():
    async with aiosqlite.connect(DB_PATH) as db:
        await db.execute("""
            CREATE TABLE IF NOT EXISTS decisions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                timestamp TEXT, action_type TEXT, amount REAL,
                emotion_state TEXT, emotion_score REAL,
                intervention_shown INTEGER, user_overrode INTEGER, notes TEXT
            )
        """)
        row = await (await db.execute("SELECT COUNT(*) FROM decisions")).fetchone()
        if row[0] == 0:
            await db.executemany(
                "INSERT INTO decisions VALUES (NULL,?,?,?,?,?,?,?,?)", MOCK_HISTORY
            )
        await db.commit()


@app.get("/api/profile")
async def get_profile():
    return {
        "name": "Rahul Sharma",
        "avatar": "RS",
        "portfolio": {
            "stocks": 450_000,
            "mutual_funds": 280_000,
            "fd": 150_000,
            "cash": 45_000,
            "total": 925_000,
            "change_pct": 2.3,
        },
        "income": 120_000,
        "existing_emis": 13_000,
        "goals": [
            {"name": "First Home", "icon": "🏡", "target": 5_000_000, "saved": 800_000, "progress": 16},
            {"name": "Emergency Fund", "icon": "🛡️", "target": 600_000, "saved": 150_000, "progress": 25},
            {"name": "Retirement", "icon": "🌴", "target": 20_000_000, "saved": 2_000_000, "progress": 10},
            {"name": "Child Education", "icon": "🎓", "target": 3_000_000, "saved": 500_000, "progress": 17},
        ],
        "stocks": [
            {"symbol": "RELIANCE", "name": "Reliance Industries", "qty": 10,
             "avg_price": 2450, "current_price": 2890, "change_pct": 2.3, "value": 28900},
            {"symbol": "INFY", "name": "Infosys Ltd", "qty": 25,
             "avg_price": 1650, "current_price": 1520, "change_pct": -1.8, "value": 38000},
            {"symbol": "HDFC", "name": "HDFC Bank", "qty": 15,
             "avg_price": 1580, "current_price": 1720, "change_pct": 0.7, "value": 25800},
            {"symbol": "TCS", "name": "Tata Consultancy", "qty": 8,
             "avg_price": 3800, "current_price": 4100, "change_pct": 1.2, "value": 32800},
            {"symbol": "WIPRO", "name": "Wipro Ltd", "qty": 50,
             "avg_price": 480, "current_price": 425, "change_pct": -2.1, "value": 21250},
        ],
        "market_news": [
            {"headline": "Nifty 50 down 1.2% amid global sell-off", "sentiment": "negative"},
            {"headline": "RBI holds repo rate steady at 6.5%", "sentiment": "neutral"},
            {"headline": "IT sector leads recovery — TCS up 3%", "sentiment": "positive"},
        ],
    }


@app.post("/api/emotion-score")
async def emotion_score(signals: BehavioralSignals):
    return engine.analyze(signals)


@app.post("/api/goal-collision")
async def goal_collision(req: GoalCollisionRequest):
    return calculate_goal_collision(req)


@app.post("/api/life-shock")
async def life_shock(req: LifeShockRequest):
    return calculate_life_shock(req)


@app.get("/api/history")
async def get_history():
    async with aiosqlite.connect(DB_PATH) as db:
        db.row_factory = aiosqlite.Row
        cur = await db.execute("SELECT * FROM decisions ORDER BY timestamp DESC LIMIT 20")
        rows = await cur.fetchall()
    return [dict(r) for r in rows]


@app.get("/api/calibration")
async def get_calibration():
    return engine.get_calibration_status()


@app.post("/api/log-decision")
async def log_decision(data: DecisionLog):
    # Update AI calibration based on whether user overrode
    engine.calibrate(data.user_overrode)
    
    async with aiosqlite.connect(DB_PATH) as db:
        await db.execute(
            "INSERT INTO decisions VALUES (NULL,?,?,?,?,?,?,?,?)",
            (datetime.now().isoformat(), data.action_type, data.amount,
             data.emotion_state, data.emotion_score,
             int(data.intervention_shown), int(data.user_overrode), data.notes),
        )
        await db.commit()
    return {"status": "logged", "calibration_updated": True}


@app.get("/health")
async def health():
    return {"status": "ok", "model": "BehavioralMirror v1.0"}
