import logging
logger = logging.getLogger(__name__)

class ARIMAModel:
    def predict(self, series: list, steps: int = 6) -> list:
        if len(series) < 3:
            return series[-1:] * steps if series else [0] * steps
        diffs = [series[i+1] - series[i] for i in range(len(series)-1)]
        avg_diff = sum(diffs) / len(diffs)
        return [round(series[-1] + avg_diff * (i + 1), 1) for i in range(steps)]

arima_model = ARIMAModel()
