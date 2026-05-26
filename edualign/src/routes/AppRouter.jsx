import { useApp } from "../context/AppContext";
import DashboardPage    from "../pages/Dashboard";
import TeacherProfilePage from "../pages/TeacherProfile";
import RecruitmentPage  from "../pages/Recruitment";
import AllocationPage   from "../pages/Allocation";
import AnalyticsPage    from "../pages/Analytics";
import { AIMatchPage, ChatPage } from "../pages/ExtraPages";

export default function AppRouter() {
  const { page } = useApp();
  const pages = {
    dashboard:   DashboardPage,
    tts:         TeacherProfilePage,
    "ai-match":  AIMatchPage,
    recruitment: RecruitmentPage,
    allocation:  AllocationPage,
    analytics:   AnalyticsPage,
    chat:        ChatPage,
  };
  const Page = pages[page] || DashboardPage;
  return <Page/>;
}
