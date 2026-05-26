class DemandPredictionService:
    SUBJECT_GROWTH = {
        "Mathematics": 18, "Physics": 22, "Chemistry": 15,
        "Biology": 12, "English": 8, "History": 5,
    }

    def predict_demand(self, subject: str, current_count: int) -> dict:
        growth_pct = self.SUBJECT_GROWTH.get(subject, 10)
        predicted = round(current_count * (1 + growth_pct / 100))
        return {"subject": subject, "current": current_count, "predicted": predicted,
                "growth_pct": growth_pct, "additional_needed": predicted - current_count}

    def get_all_predictions(self, current_counts: dict) -> list:
        return [self.predict_demand(s, current_counts.get(s, 100)) for s in self.SUBJECT_GROWTH]
