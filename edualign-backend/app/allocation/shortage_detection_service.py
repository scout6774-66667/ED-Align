MOCK_HEATMAP = [
    {"name": "Jharkhand",  "state": "JH", "severity": 5, "have": 12, "need": 34},
    {"name": "Bihar Rural","state": "BR", "severity": 4, "have": 28, "need": 67},
    {"name": "UP East",    "state": "UP", "severity": 4, "have": 41, "need": 89},
    {"name": "Odisha",     "state": "OD", "severity": 3, "have": 55, "need": 78},
    {"name": "Rajasthan",  "state": "RJ", "severity": 2, "have": 93, "need": 110},
    {"name": "MP Rural",   "state": "MP", "severity": 3, "have": 47, "need": 71},
]

class ShortageDetectionService:
    def get_shortage_zones(self) -> list:
        return [
            {
                "name": z["name"],
                "state": z["state"],
                "severity": z["severity"],
                # FIX: add "sev" alias so frontend can use either key
                "sev": z["severity"],
                "have": z["have"],
                "need": z["need"],
                "gap": z["need"] - z["have"],
                "coverage_pct": round(z["have"] / z["need"] * 100, 1),
            }
            for z in MOCK_HEATMAP
        ]

    def get_critical_zones(self, min_severity: int = 4) -> list:
        return [z for z in self.get_shortage_zones() if z["severity"] >= min_severity]
