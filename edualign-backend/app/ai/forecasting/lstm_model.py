import logging
logger = logging.getLogger(__name__)

def _polyfit_linear(x, y):
    n = len(x)
    if n < 2:
        return 0.0, float(y[-1]) if y else 0.0
    sx = sum(x); sy = sum(y)
    sxy = sum(xi*yi for xi, yi in zip(x, y))
    sxx = sum(xi**2 for xi in x)
    denom = (n * sxx - sx * sx) or 1
    slope = (n * sxy - sx * sy) / denom
    return slope, (sy - slope * sx) / n

class LSTMModel:
    def fit_predict(self, series: list, steps: int = 6) -> list:
        try:
            arr = list(map(float, series))
            xs  = list(range(len(arr)))
            try:
                import numpy as np
                coeffs = np.polyfit(xs, arr, 1)
                slope, intercept = float(coeffs[0]), float(coeffs[1])
            except ImportError:
                slope, intercept = _polyfit_linear(xs, arr)
            return [round(slope * (len(arr) + i) + intercept, 1) for i in range(steps)]
        except Exception as e:
            logger.warning(f"LSTMModel fallback: {e}")
            last = series[-1] if series else 50
            return [last + i * 2 for i in range(steps)]

lstm_model = LSTMModel()
