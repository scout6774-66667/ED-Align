from app.allocation.shortage_detection_service import ShortageDetectionService

class HeatmapService:
    def __init__(self):
        self.shortage = ShortageDetectionService()

    def get_heatmap_data(self) -> list:
        zones = self.shortage.get_shortage_zones()
        # FIX: return consistent field names - name/sev/have/need matching frontend expectations
        return [
            {
                "name": z["name"],
                "state": z["state"],
                "sev": z["severity"],
                "severity": z["severity"],
                "have": z["have"],
                "need": z["need"],
                "gap": z["gap"],
                "coverage_pct": z["coverage_pct"],
                "color": (
                    "#EF4444" if z["severity"] >= 5 else
                    "#F97316" if z["severity"] == 4 else
                    "#F59E0B" if z["severity"] == 3 else
                    "#10B981"
                ),
            }
            for z in zones
        ]
