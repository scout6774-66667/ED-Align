import logging
logger = logging.getLogger(__name__)

class ForecastingEvents:
    @staticmethod
    async def on_shortage_predicted(region: str, severity: str, demand: int):
        logger.info(f"EVENT forecast.shortage region={region} severity={severity} demand={demand}")

    @staticmethod
    async def on_alert_triggered(alert: dict):
        logger.info(f"EVENT forecast.alert {alert}")
