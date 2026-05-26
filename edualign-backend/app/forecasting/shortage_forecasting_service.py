import logging
logger = logging.getLogger(__name__)

def _polyfit_linear(x: list, y: list):
    """Pure-Python linear regression (slope, intercept). No numpy needed."""
    n = len(x)
    if n < 2:
        return 0.0, float(y[-1]) if y else 0.0
    sx  = sum(x);  sy  = sum(y)
    sxy = sum(xi*yi for xi, yi in zip(x, y))
    sxx = sum(xi**2 for xi in x)
    denom = (n * sxx - sx * sx) or 1
    slope = (n * sxy - sx * sy) / denom
    intercept = (sy - slope * sx) / n
    return slope, intercept

class ShortageForecastingService:
    def naive_forecast(self, historical: list, periods: int = 6) -> list:
        if len(historical) < 2:
            return [historical[-1] if historical else 0] * periods
        trend = (historical[-1] - historical[0]) / max(len(historical) - 1, 1)
        last = historical[-1]
        return [round(last + trend * (i + 1), 1) for i in range(periods)]

    def lstm_forecast(self, historical: list, periods: int = 6) -> list:
        """Linear trend forecast. Falls back to naive on error."""
        try:
            # Try numpy for speed; fall back to pure Python if not installed
            try:
                import numpy as np
                arr = list(map(float, historical))
                slope, intercept = np.polyfit(range(len(arr)), arr, 1)
            except ImportError:
                arr = list(map(float, historical))
                slope, intercept = _polyfit_linear(list(range(len(arr))), arr)
            n = len(arr)
            return [round(float(slope * (n + i) + intercept), 1) for i in range(periods)]
        except Exception as e:
            logger.warning(f"Forecast fallback: {e}")
            return self.naive_forecast(historical, periods)

    async def forecast_region(self, region: str, subject: str = "") -> dict:
        historical = [28, 31, 35, 40, 45, 52]
        forecast = self.lstm_forecast(historical)
        return {"region": region, "subject": subject,
                "historical": historical, "forecast": forecast,
                "months": ["Feb","Mar","Apr","May","Jun","Jul"]}
