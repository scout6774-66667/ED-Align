import logging
logger = logging.getLogger(__name__)

class AnalyticsEvents:
    @staticmethod
    async def on_kpi_updated(kpi_name: str, value: float):
        logger.info(f"EVENT analytics.kpi_updated {kpi_name}={value}")

    @staticmethod
    async def on_forecast_generated(region: str, predictions: list):
        logger.info(f"EVENT analytics.forecast_generated region={region}")
