import "./assets/global.css";
import { AppProvider, useApp } from "./context/AppContext";
import { Sidebar, Topbar } from "./components/common/Layout";
import { Toast } from "./components/common/index";
import LoginPage from "./pages/Login";
import AppRouter from "./routes/AppRouter";

function AppShell() {
  const { page } = useApp();
  if (page === "login") return <LoginPage/>;
  return (
    <div className="shell">
      <Sidebar/>
      <div className="shell-right">
        <Topbar/>
        <AppRouter/>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell/>
      <Toast/>
    </AppProvider>
  );
}
