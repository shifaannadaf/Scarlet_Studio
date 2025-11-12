import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Dashboard() {
  const [courses, setCourses] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const raw = localStorage.getItem("mock_courses");
    const storedCourses = raw ? JSON.parse(raw) : [];
    setCourses(storedCourses);
  }, []);

  return (
    <div style={{ maxWidth: "800px", margin: "40px auto", fontFamily: "sans-serif" }}>
      <h1>Instructor Dashboard</h1>

      <button
        onClick={() => navigate("/instructor/create-course")}
        style={{ marginBottom: "20px", padding: "10px 20px", cursor: "pointer" }}
      >
        + Create New Course
      </button>

      {courses.length === 0 ? (
        <p>No courses created yet.</p>
      ) : (
        courses.map((c) => (
          <div
            key={c.id}
            style={{
              border: "1px solid #ccc",
              padding: "16px",
              marginBottom: "12px",
              cursor: "pointer",
            }}
            onClick={() => navigate(`/course/${c.id}`)}
          >
            <h2 style={{ color: "#007bff", textDecoration: "underline" }}>{c.title}</h2>
            <p><strong>Objectives:</strong> {c.objectives}</p>
            <p><strong>Persona:</strong> {c.persona}</p>
            {c.prerequisites && <p><strong>Prerequisites:</strong> {c.prerequisites}</p>}
            <p><strong>Modules:</strong> {c.modules.length} modules</p>
          </div>
        ))
      )}
    </div>
  );
}

export default Dashboard;
