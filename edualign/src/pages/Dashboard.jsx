import { useApp } from "../context/AppContext";

import {
  Hero,
  KPIGrid,
  AIRecsPanel,
  HiringChart,
  ShortageHeatmapPanel,
  RightColumn,
} from "../components/dashboard";

export default function DashboardPage() {
  const {
    teachers = [],
    applications = [],
    navigate,
    saved,
    toggleSave,
    showToast,
  } = useApp();

  return (
    <div className="page-content fade-in">
      <Hero />

      <KPIGrid
        applications={applications}
        teachers={teachers}
      />

      <div className="dash-row">
        {/* Left Section */}
        <div className="dash-left">
          <AIRecsPanel
            teachers={teachers}
            saved={saved}
            toggleSave={toggleSave}
            navigate={navigate}
            showToast={showToast}
          />

          <div className="analytics-grid">
            <HiringChart />

            <ShortageHeatmapPanel />
          </div>
        </div>

        {/* Right Section */}
        <div className="dash-right">
          <RightColumn
            teachers={teachers}
            applications={applications}
            saved={saved}
            toggleSave={toggleSave}
            navigate={navigate}
          />
        </div>
      </div>
    </div>
  );
}