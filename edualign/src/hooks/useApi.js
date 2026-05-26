import { useState, useEffect, useCallback } from "react";
import { teacherAPI, analyticsAPI, recruitmentAPI, allocationAPI, forecastAPI } from "../services/api";

// Generic hook: fetches on mount, returns { data, loading, error, refetch }
export function useApiData(fetchFn, fallback = null, deps = []) {
  const [data,    setData]    = useState(fallback);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await fetchFn();
      setData(result);
      setError(null);
    } catch (e) {
      setError(e.message);
      // keep fallback data on error
    } finally {
      setLoading(false);
    }
  }, deps); // eslint-disable-line

  useEffect(() => { load(); }, [load]);
  return { data, loading, error, refetch: load };
}

// Specific hooks
export function useTeacherList(params = {}) {
  return useApiData(() => teacherAPI.listTeachers(params), []);
}

export function useTeacherTTS(teacherId) {
  return useApiData(() => teacherAPI.getTTS(teacherId), null, [teacherId]);
}

export function useDashboardKPIs() {
  return useApiData(() => analyticsAPI.getKPIs(), {
    total_teachers: 0, verified_teachers: 0, active_recruitments: 0,
    ai_match_accuracy: 96.2, rural_coverage_pct: 68, avg_hiring_days: 1.8,
  });
}

export function useRecruitmentPipeline() {
  return useApiData(() => recruitmentAPI.getPipeline(), {});
}

export function useHeatmap() {
  return useApiData(() => allocationAPI.getHeatmap(), []);
}

export function useHiringVelocity() {
  return useApiData(() => analyticsAPI.getHiringVelocity(), {
    months: ["Aug","Sep","Oct","Nov","Dec","Jan"], hires: [28,45,38,62,71,84],
  });
}

export function useForecastTrends() {
  return useApiData(() => forecastAPI.getTrends(), {
    months: ["Feb","Mar","Apr","May","Jun","Jul"],
    historical: [28,31,35,40,45,52], forecast: [58,65,70,78,88,102],
  });
}

export function useForecastAlerts() {
  return useApiData(() => forecastAPI.getAlerts(), []);
}
