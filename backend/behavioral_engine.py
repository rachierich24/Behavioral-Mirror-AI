import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from models import BehavioralSignals, EmotionState, EmotionResponse
from typing import List


def _generate_training_data():
    np.random.seed(42)
    n = 1200

    # Features: [mouse_velocity, click_rate, typing_speed, backspace_ratio,
    #            decision_time, navigation_urgency, scroll_velocity]

    calm = np.column_stack([
        np.random.normal(0.5, 0.15, n // 4),
        np.random.normal(1.5, 0.5, n // 4),
        np.random.normal(38, 8, n // 4),
        np.random.normal(0.04, 0.02, n // 4),
        np.random.normal(35, 10, n // 4),
        np.random.normal(0.4, 0.2, n // 4),
        np.random.normal(45, 15, n // 4),
    ])

    anxious = np.column_stack([
        np.random.normal(1.3, 0.3, n // 4),
        np.random.normal(3.8, 0.8, n // 4),
        np.random.normal(58, 12, n // 4),
        np.random.normal(0.18, 0.06, n // 4),
        np.random.normal(14, 5, n // 4),
        np.random.normal(2.2, 0.6, n // 4),
        np.random.normal(160, 40, n // 4),
    ])

    panic = np.column_stack([
        np.random.normal(3.8, 0.6, n // 4),
        np.random.normal(8.5, 1.5, n // 4),
        np.random.normal(95, 18, n // 4),
        np.random.normal(0.38, 0.08, n // 4),
        np.random.normal(3.5, 1.5, n // 4),
        np.random.normal(8.5, 1.5, n // 4),
        np.random.normal(420, 80, n // 4),
    ])

    overconfident = np.column_stack([
        np.random.normal(0.9, 0.2, n // 4),
        np.random.normal(2.2, 0.4, n // 4),
        np.random.normal(72, 10, n // 4),
        np.random.normal(0.02, 0.01, n // 4),
        np.random.normal(2.2, 0.8, n // 4),
        np.random.normal(0.3, 0.1, n // 4),
        np.random.normal(210, 45, n // 4),
    ])

    X = np.vstack([calm, anxious, panic, overconfident])
    y = np.array([0] * (n // 4) + [1] * (n // 4) + [2] * (n // 4) + [3] * (n // 4))
    return X, y


class BehavioralEngine:
    STATE_MAP = {0: EmotionState.CALM, 1: EmotionState.ANXIOUS,
                 2: EmotionState.PANIC, 3: EmotionState.OVERCONFIDENT}
    BASE_SCORE = {0: 12, 1: 48, 2: 84, 3: 71}

    EXPLANATIONS = {
        EmotionState.CALM: (
            "Your interaction patterns suggest deliberate, rational decision-making. "
            "No concerning signals detected. You may proceed."
        ),
        EmotionState.ANXIOUS: (
            "Elevated stress signals detected in your navigation and input patterns. "
            "Consider reviewing your financial goals before proceeding."
        ),
        EmotionState.PANIC: (
            "High-urgency behavioral signals detected. Historical data shows panic-driven "
            "decisions produce 23% worse outcomes. A brief pause is recommended."
        ),
        EmotionState.OVERCONFIDENT: (
            "You're moving unusually fast without hesitation on a significant action. "
            "Double-check your research to mitigate overconfidence bias."
        ),
    }

    def __init__(self):
        X, y = _generate_training_data()
        self.scaler = StandardScaler()
        X_s = self.scaler.fit_transform(X)
        self.model = LogisticRegression(max_iter=1000, C=1.0, random_state=42)
        self.model.fit(X_s, y)
        
        # Calibration state (could be persisted in DB)
        self.personalization_factor = 1.0  # 1.0 = Default, <1.0 = Less Sensitive, >1.0 = More Sensitive
        self.overrides_count = 0
        self.heeded_count = 0
        self.total_sessions = 0

    def calibrate(self, user_overrode: bool):
        self.total_sessions += 1
        if user_overrode:
            self.overrides_count += 1
            # If user overrides frequently but outcome is good, lower sensitivity
            self.personalization_factor = max(0.6, self.personalization_factor - 0.05)
        else:
            self.heeded_count += 1
            self.personalization_factor = min(1.4, self.personalization_factor + 0.02)

    def get_calibration_status(self) -> dict:
        progress = min(100, (self.total_sessions / 10) * 100)
        status = "Initializing" if progress < 30 else "Learning" if progress < 70 else "Calibrated"
        return {
            "calibration_score": round(progress, 1),
            "total_sessions": self.total_sessions,
            "overrides_total": self.overrides_count,
            "heeded_total": self.heeded_count,
            "personalization_factor": round(self.personalization_factor, 2),
            "status": status
        }

    def analyze(self, signals: BehavioralSignals) -> EmotionResponse:
        features = np.array([[
            signals.mouse_velocity,
            signals.click_rate,
            signals.typing_speed,
            signals.backspace_ratio,
            signals.decision_time,
            signals.navigation_urgency,
            signals.scroll_velocity,
        ]])
        features_s = self.scaler.transform(features)
        pred_class = int(self.model.predict(features_s)[0])
        pred_proba = self.model.predict_proba(features_s)[0]

        # Rule-based override layer
        rule_flags: List[str] = []
        reasoning_tree = []
        rule_override = None

        # Logic for reasoning tree
        if signals.click_rate > 5:
            rule_flags.append("High Click Frequency")
            reasoning_tree.append({
                "label": "Click Cadence", 
                "inference": f"{signals.click_rate} clicks/10s matches Panic pattern.",
                "risk_impact": "High probability of impulsive error.",
                "recommendation": "Step back and breathe for 30s."
            })
            if rule_override is None: rule_override = 2
            
        if signals.mouse_velocity > 2.5:
            rule_flags.append("Frantic Cursor Movement")
            reasoning_tree.append({
                "label": "Cursor Dynamics", 
                "inference": "High velocity jitter detected.",
                "risk_impact": "Loss of fine motor control (Adrenaline spike).",
                "recommendation": "Pause to lower heart rate."
            })

        if signals.navigation_urgency > 5 and signals.decision_time < 8:
            rule_flags.append("Rapid Navigation + Fast Decision")
            reasoning_tree.append({
                "label": "Decision Speed", 
                "inference": "Decision made without reviewing full context.",
                "risk_impact": "Missing critical risk variables.",
                "recommendation": "Review Goal Collision report."
            })
            rule_override = 2
            
        if signals.backspace_ratio > 0.22:
            rule_flags.append("High Correction Rate")
            reasoning_tree.append({
                "label": "Input Stability", 
                "inference": "High error rate in data entry.",
                "risk_impact": "Cognitive load exceeded.",
                "recommendation": "Check values twice before confirm."
            })

        if signals.decision_time < 3.0 and signals.backspace_ratio < 0.02:
            rule_flags.append("Impulsive Overconfidence Detected")
            reasoning_tree.append({
                "label": "Confidence Bias", 
                "inference": "Zero correction with very low latency.",
                "risk_impact": "Underestimating transaction risk.",
                "recommendation": "Simulate a life shock scenario."
            })
            if rule_override is None: rule_override = 3

        final_class = rule_override if rule_override is not None else pred_class
        state = self.STATE_MAP[final_class]
        confidence = float(max(pred_proba))
        
        # Apply personalization factor to score
        base_s = self.BASE_SCORE[final_class]
        score = float(np.clip((base_s * self.personalization_factor) + np.random.normal(0, 2), 0, 100))
        
        intervention_required = state in (EmotionState.PANIC, EmotionState.OVERCONFIDENT) or (
            state == EmotionState.ANXIOUS and score > 58
        )

        return EmotionResponse(
            state=state,
            score=round(score, 1),
            confidence=round(confidence, 3),
            rule_flags=rule_flags,
            explanation=self.EXPLANATIONS[state],
            intervention_required=intervention_required,
            reasoning_tree=reasoning_tree
        )


engine = BehavioralEngine()
