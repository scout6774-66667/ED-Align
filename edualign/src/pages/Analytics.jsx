import { useApp } from "../context/AppContext";
import {
  AnalyticsKPIs, HiringVelocityChart, ForecastChart,
  TeacherPerformancePanel, AIInsightsPanel,
  RecruitmentFunnelPanel, InstitutionalPanel, ForecastAlertsPanel
} from "../components/analytics/index";

export default function AnalyticsPage() {
  const { teachers } = useApp();
  return (
    <div className="page-content fade-in">
      <AnalyticsKPIs/>
      {/* 2-col grid for charts */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:18 }}>
        <HiringVelocityChart/>
        <ForecastChart/>
        <TeacherPerformancePanel teachers={teachers}/>
        <AIInsightsPanel/>
      </div>
      {/* Full-width funnel */}
      <RecruitmentFunnelPanel/>
      {/* 2-col for institutional + alerts */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:18 }}>
        <InstitutionalPanel/>
        <ForecastAlertsPanel/>
      </div>
    </div>
  );
}
