import { useApp } from "../context/AppContext";

export function useTeachers() {
  const { teachers, setTeachers, saved, toggleSave } = useApp();
  const getById = (id) => teachers.find(t => t.id === id);
  const verified = teachers.filter(t => t.status === "verified");
  const rural    = teachers.filter(t => t.rural);
  return { teachers, setTeachers, getById, verified, rural, saved, toggleSave };
}

export function useApplications() {
  const { applications, setApps, advanceApp } = useApp();
  const byStatus = (s) => applications.filter(a => a.status === s);
  const byTeacher = (tid) => applications.filter(a => a.tid === tid);
  return { applications, setApps, advanceApp, byStatus, byTeacher };
}

export function useNavigation() {
  const { page, navigate } = useApp();
  return { page, navigate };
}

// Re-export useApi hooks so all hooks come from one place
export {
  useApiData,
  useTeacherList,
  useTeacherTTS,
  useDashboardKPIs,
  useRecruitmentPipeline,
  useHeatmap,
  useHiringVelocity,
  useForecastTrends,
  useForecastAlerts,
} from "./useApi";
