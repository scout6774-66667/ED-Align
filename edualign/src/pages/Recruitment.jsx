import { useState } from "react";
import { useApp } from "../context/AppContext";
import { PipelineTab, InterviewsTab, SchedulerTab, StatusTrackerTab } from "../components/recruitment";

const TABS = [
  { id:"pipeline",   label:"📋 Pipeline" },
  { id:"interviews", label:"🎤 Interviews" },
  { id:"scheduler",  label:"📅 Scheduler" },
  { id:"tracker",    label:"📊 Status Tracker" },
];

export default function RecruitmentPage() {
  const { applications=[], teachers=[], advanceApp, showToast } = useApp();
  const [tab, setTab] = useState("pipeline");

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
      {tab==="pipeline"   && <PipelineTab   applications={applications} teachers={teachers} advanceApp={advanceApp} showToast={showToast}/>}
      {tab==="interviews" && <InterviewsTab  applications={applications} teachers={teachers} showToast={showToast}/>}
      {tab==="scheduler"  && <SchedulerTab   showToast={showToast}/>}
      {tab==="tracker"    && <StatusTrackerTab applications={applications} teachers={teachers}/>}
    </div>
  );
}
