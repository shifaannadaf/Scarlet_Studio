// CreateCourseWizard.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

// Mock modules with slides, quiz, and flashcards
const mockModulesJson = [
  {
    id: "m1",
    title: "Introduction & Foundations",
    description: "Covers the core concepts and context needed to get started.",
    goals: ["Understand the problem space", "Recognize common terms and definitions", "Set expectations for learners"],
    content: ["Slide 1 content", "Slide 2 content", "Slide 3 content"],
    quiz: [{ question: "What is React?", answer: "Library" }],
    flashcards: [{ front: "React", back: "A JS library for UI" }]
  },
  {
    id: "m2",
    title: "Hands-on Implementation",
    description: "Practical exercises for learners to apply knowledge.",
    goals: ["Complete a project", "Trace example code", "Debug applications"],
    content: ["Slide 1 content", "Slide 2 content", "Slide 3 content"],
    quiz: [{ question: "What is JSX?", answer: "Syntax" }],
    flashcards: [{ front: "JSX", back: "JavaScript XML syntax" }]
  },
  {
    id: "m3",
    title: "Advanced Topics & Assessment",
    description: "Deeper dives and a final assessment.",
    goals: ["Explore advanced patterns", "Apply techniques to real cases", "Pass final assessment"],
    content: ["Slide 1 content", "Slide 2 content", "Slide 3 content"],
    quiz: [{ question: "What is a hook?", answer: "Function" }],
    flashcards: [{ front: "Hook", back: "A function in React" }]
  }
];

function useLocalCourses() {
  const key = "mock_courses";
  const read = () => {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  };
  const write = (courses) => localStorage.setItem(key, JSON.stringify(courses));
  return { read, write };
}

export default function CreateCourseWizard() {
  const navigate = useNavigate();
  const { read, write } = useLocalCourses();

  const [step, setStep] = useState(1);
  const [title, setTitle] = useState("");
  const [objectives, setObjectives] = useState("");
  const [persona, setPersona] = useState("");
  const [prereqs, setPrereqs] = useState("");
  const [touched, setTouched] = useState({});

  const markTouched = (field) => setTouched(s => ({ ...s, [field]: true }));

  const errors = {
    title: !title.trim() ? "Title is required" : undefined,
    objectives: !objectives.trim() || objectives.trim().length < 10 ? "Provide 10+ characters" : undefined,
    persona: !persona.trim() ? "Persona is required" : undefined
  };

  const step1Valid = !errors.title && !errors.objectives && !errors.persona;

  const [modules, setModules] = useState(null);
  const [loadingModules, setLoadingModules] = useState(false);

  function triggerGenerateModules() {
    setModules(null);
    setLoadingModules(true);
    setTimeout(() => {
      setModules(mockModulesJson);
      setLoadingModules(false);
    }, 1200);
  }

  useEffect(() => {
    if (step === 2 && !modules && !loadingModules) triggerGenerateModules();
  }, [step]);

  function handlePublish() {
    const existing = read();
    const newCourse = {
      id: `course_${Date.now()}`,
      title: title.trim(),
      objectives: objectives.trim(),
      persona: persona.trim(),
      prerequisites: prereqs.trim(),
      modules: modules || [],
      createdAt: new Date().toISOString()
    };
    write([newCourse, ...existing]);
    navigate("/dashboard");
  }

  return (
    <div style={{ maxWidth: "700px", margin: "40px auto", fontFamily: "sans-serif" }}>
      <h1>Create Course</h1>

      {/* Stepper */}
      <div style={{ display: "flex", gap: "16px", marginBottom: "24px" }}>
        <div style={{ flex: 1, textAlign: step >= 1 ? "left" : "center" }}><strong>1</strong> Course Details</div>
        <div style={{ flex: 1, textAlign: step >= 2 ? "left" : "center" }}><strong>2</strong> Review Modules</div>
        <div style={{ flex: 1, textAlign: step >= 3 ? "left" : "center" }}><strong>3</strong> Publish</div>
      </div>

      {/* Step 1: Course Details */}
      {step === 1 && (
        <div>
          <label>Course Title *</label>
          <input type="text" value={title} onChange={e => setTitle(e.target.value)} onBlur={() => markTouched("title")} style={{ width: "100%", padding: "8px", marginBottom: "16px" }} />
          {touched.title && errors.title && <div style={{ color: "red" }}>{errors.title}</div>}

          <label>Learning Objectives *</label>
          <textarea value={objectives} onChange={e => setObjectives(e.target.value)} onBlur={() => markTouched("objectives")} rows={3} style={{ width: "100%", padding: "8px", marginBottom: "16px" }} />
          {touched.objectives && errors.objectives && <div style={{ color: "red" }}>{errors.objectives}</div>}

          <label>Persona *</label>
          <input type="text" value={persona} onChange={e => setPersona(e.target.value)} onBlur={() => markTouched("persona")} style={{ width: "100%", padding: "8px", marginBottom: "16px" }} />
          {touched.persona && errors.persona && <div style={{ color: "red" }}>{errors.persona}</div>}

          <label>Prerequisites (optional)</label>
          <input type="text" value={prereqs} onChange={e => setPrereqs(e.target.value)} style={{ width: "100%", padding: "8px", marginBottom: "16px" }} />

          <button disabled={!step1Valid} onClick={() => setStep(2)} style={{ padding: "10px 20px", backgroundColor: step1Valid ? "black" : "gray", color: "white", border: "none", cursor: step1Valid ? "pointer" : "not-allowed" }}>Next</button>
        </div>
      )}

      {/* Step 2: Review Modules */}
      {step === 2 && (
        <div>
          <h2>Review AI Modules</h2>
          {loadingModules && <p>Loading modules...</p>}
          {!loadingModules && modules && modules.map(m => (
            <div key={m.id} style={{ border: "1px solid #ccc", padding: "12px", marginBottom: "12px" }}>
              <h3>{m.title}</h3>
              <p>{m.description}</p>
              {m.goals && m.goals.length > 0 && (
                <ul>{m.goals.map((g, i) => <li key={i}>{g}</li>)}</ul>
              )}
            </div>
          ))}
          <button onClick={() => setStep(1)} style={{ marginRight: "12px", padding: "8px 16px" }}>Back</button>
          <button disabled={!modules || loadingModules} onClick={() => setStep(3)} style={{ padding: "8px 16px" }}>Next</button>
        </div>
      )}

      {/* Step 3: Publish */}
      {step === 3 && (
        <div>
          <h2>Publish Confirmation</h2>
          <p><strong>Title:</strong> {title}</p>
          <p><strong>Objectives:</strong> {objectives}</p>
          <p><strong>Persona:</strong> {persona}</p>
          <p><strong>Prerequisites:</strong> {prereqs}</p>
          <button onClick={() => setStep(2)} style={{ marginRight: "12px", padding: "8px 16px" }}>Back</button>
          <button onClick={handlePublish} style={{ padding: "8px 16px", backgroundColor: "green", color: "white", border: "none" }}>Publish</button>
        </div>
      )}
    </div>
  );
}
