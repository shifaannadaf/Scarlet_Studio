import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import CreateCourseWizard from "./pages/CreateCourseWizard";
import Dashboard from "./pages/Dashboard";
import CourseScreen from "./pages/CourseScreen";
import ModuleCreation from "./pages/ModuleCreation";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/instructor/create-course" element={<CreateCourseWizard />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/course" element={<CourseScreen />} />
        <Route path="/module-creation" element={<ModuleCreation />} />
        <Route path="/" element={<h1>Instructor Portal Home</h1>} />
        <Route path="/course/:courseId" element={<CourseScreen />} />

      </Routes>
    </Router>
  );
}

export default App;
