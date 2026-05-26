from fastapi import APIRouter
from app.forecasting.shortage_forecasting_service import ShortageForecastingService
from app.forecasting.demand_prediction_service import DemandPredictionService
from app.forecasting.forecasting_alert_service import ForecastingAlertService
from app.core.response_handler import success_response

router = APIRouter(prefix="/api/forecast", tags=["forecasting"])

@router.get("/shortage")
async def forecast_shortage(region: str = "Jharkhand", subject: str = "Physics"):
    svc = ShortageForecastingService()
    result = await svc.forecast_region(region, subject)
    return success_response(result)

@router.get("/demand")
async def demand_forecast():
    svc = DemandPredictionService()
    current = {"Mathematics": 120, "Physics": 85, "Chemistry": 90, "Biology": 70, "English": 110}
    predictions = svc.get_all_predictions(current)
    return success_response(predictions)

@router.get("/trends")
async def trends():
    svc = ShortageForecastingService()
    historical = [28, 31, 35, 40, 45, 52]
    forecast = svc.lstm_forecast(historical)
    return success_response({"historical": historical, "forecast": forecast, "months": ["Feb","Mar","Apr","May","Jun","Jul"]})

@router.get("/alerts")
async def forecast_alerts():
    svc = ShortageForecastingService()
    alert_svc = ForecastingAlertService()
    regions = ["Jharkhand", "Bihar", "UP East"]
    forecasts = [await svc.forecast_region(r) for r in regions]
    alerts = alert_svc.generate_alerts(forecasts)
    return success_response(alerts)
