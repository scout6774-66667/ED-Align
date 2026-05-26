import { useApp } from "../context/AppContext";
import { TTSEngineComponents } from "../components/teacher/index";

export default function TeacherProfilePage() {
  const { teachers, navigate } = useApp();
  return (
    <div className="page-content fade-in">
      <TTSEngineComponents teachers={teachers} navigate={navigate}/>
    </div>
  );
}
