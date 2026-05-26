import { useState } from "react";
import { useApp } from "../context/AppContext";
import { HeatmapTab, LoadBalancerTab, MultiSchoolTab, RuralPriorityTab } from "../components/allocation";
import OptimizationEngine from "../components/allocation/OptimizationEngine";

const TABS = [
  { id:"optimizer",    label:"⚙️ Optimizer" },
  { id:"heatmap",      label:"🗺 Heatmap" },
  { id:"load",         label:"⚖ Load Balancer" },
  { id:"multi-school", label:"🏫 Multi-School" },
  { id:"rural",        label:"🌾 Rural Priority" },
];

export default function AllocationPage() {
  const { teachers=[], showToast } = useApp();
  const [tab, setTab] = useState("optimizer");

  return (
    <div className="page-content fade-in">
      <div className="tabs" style={{ marginBottom:18 }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`tab-btn${tab===t.id?" tab-active":""}`}>
            {t.label}
          </button>
        ))}
      </div>
      {tab==="optimizer"    && <OptimizationEngine showToast={showToast}/>}
      {tab==="heatmap"      && <HeatmapTab         showToast={showToast}/>}
      {tab==="load"         && <LoadBalancerTab     showToast={showToast}/>}
      {tab==="multi-school" && <MultiSchoolTab/>}
      {tab==="rural"        && <RuralPriorityTab    teachers={teachers} showToast={showToast}/>}
    </div>
  );
}
