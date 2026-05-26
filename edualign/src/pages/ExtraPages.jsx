import { useApp } from "../context/AppContext";
import { AIMatchComponents } from "../components/teacher/AIMatch";
import { ChatComponents } from "../components/chat/index";

export function AIMatchPage() {
  const { teachers, saved, toggleSave, navigate, showToast } = useApp();
  return (
    <div className="page-content fade-in">
      <AIMatchComponents teachers={teachers} saved={saved} toggleSave={toggleSave} navigate={navigate} showToast={showToast}/>
    </div>
  );
}

export function ChatPage() {
  const { teachers, msgs, sendMsg, showToast } = useApp();
  return (
    <div className="page-content fade-in" style={{ height:"calc(100vh - 60px)" }}>
      <ChatComponents teachers={teachers} msgs={msgs} sendMsg={sendMsg} showToast={showToast}/>
    </div>
  );
}
