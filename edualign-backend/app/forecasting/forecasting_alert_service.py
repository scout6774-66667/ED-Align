class ForecastingAlertService:
    @staticmethod
    def generate_alerts(forecasts: list) -> list:
        alerts = []
        for f in forecasts:
            preds = f.get("predictions", [])
            if not preds: continue
            max_pred = max(preds)
            if max_pred > 80:
                alerts.append({"severity": "critical", "region": f.get("region"), "message": f"Critical shortage expected: {max_pred} teachers needed"})
            elif max_pred > 50:
                alerts.append({"severity": "warning", "region": f.get("region"), "message": f"Moderate shortage: {max_pred} teachers needed"})
        return alerts
