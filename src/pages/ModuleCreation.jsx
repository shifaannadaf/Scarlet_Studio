import React, { useState } from "react";

export default function ModuleCreation() {
  const [courseTitle, setCourseTitle] = useState("");
  const [modules, setModules] = useState([]);
  const [feedbacks, setFeedbacks] = useState({}); // feedback per module

  // Module fields
  const [moduleTitle, setModuleTitle] = useState("");
  const [slide1, setSlide1] = useState("");
  const [slide2, setSlide2] = useState("");
  const [slide3, setSlide3] = useState("");

  // Quiz fields
  const [quizQuestion, setQuizQuestion] = useState("");
  const [quizAnswer, setQuizAnswer] = useState("");

  // Flashcards
  const [flashFront, setFlashFront] = useState("");
  const [flashBack, setFlashBack] = useState("");
  const [flashcards, setFlashcards] = useState([]);

  const addFlashcard = () => {
    if (!flashFront || !flashBack) return;
    setFlashcards([...flashcards, { front: flashFront, back: flashBack }]);
    setFlashFront("");
    setFlashBack("");
  };

  const addModule = () => {
    if (!moduleTitle || !slide1 || !slide2 || !slide3 || !quizQuestion || !quizAnswer || flashcards.length === 0) {
      alert("⚠️ Fill all module fields and add at least one flashcard.");
      return;
    }

    const newModuleId = Date.now().toString(); // unique module ID

    const newModule = {
      id: newModuleId,
      title: moduleTitle,
      content: [slide1, slide2, slide3],
      quiz: [{ question: quizQuestion, answer: quizAnswer }],
      flashcards: flashcards
    };

    setModules([...modules, newModule]);
    setFeedbacks({ ...feedbacks, [newModuleId]: [] }); // initialize feedback array

    // Reset fields
    setModuleTitle("");
    setSlide1("");
    setSlide2("");
    setSlide3("");
    setQuizQuestion("");
    setQuizAnswer("");
    setFlashcards([]);
  };

  // Submit feedback and simulate AI response
  const submitFeedback = (moduleId, text) => {
    if (!text.trim()) return;

    const instructorFeedback = {
      sender: "Instructor",
      message: text.trim(),
      timestamp: new Date().toLocaleTimeString(),
    };

    // Update instructor feedback
    setFeedbacks(prev => ({
      ...prev,
      [moduleId]: [...(prev[moduleId] || []), instructorFeedback],
    }));

    // Animate feedback box for instructor
    const box = document.getElementById(`feedback-${moduleId}`);
    if (box) {
      box.style.transition = "0.4s";
      box.style.backgroundColor = "#c9ffd8"; // light green flash
      setTimeout(() => (box.style.backgroundColor = "white"), 500);
    }

    // Clear input
    const inputEl = document.getElementById(`feedback-text-${moduleId}`);
    if (inputEl) inputEl.value = "";

    // Simulate AI feedback after 1 second
    setTimeout(() => {
      const aiFeedback = {
        sender: "AI",
        message: `AI Suggestion: Consider improving the clarity or structure of "${moduleTitle}" module.`,
        timestamp: new Date().toLocaleTimeString(),
        highlight: true,
      };
      setFeedbacks(prev => {
        const updated = {
          ...prev,
          [moduleId]: [...(prev[moduleId] || []), aiFeedback],
        };

        // Animate AI feedback immediately
        setTimeout(() => {
          const aiBox = document.getElementById(`feedback-${moduleId}-ai-${updated[moduleId].length - 1}`);
          if (aiBox) {
            aiBox.style.transition = "0.5s";
            aiBox.style.backgroundColor = "#d0f0ff"; // light blue flash
            setTimeout(() => (aiBox.style.backgroundColor = "#eef"), 500); // settle
          }
        }, 50);

        return updated;
      });
    }, 1000);
  };

  const saveCourse = () => {
    if (!courseTitle || modules.length === 0) {
      alert("⚠️ Enter a course title and add at least one module.");
      return;
    }

    const stored = JSON.parse(localStorage.getItem("mock_courses") || "[]");

    const newCourse = {
      id: Date.now().toString(),
      title: courseTitle,
      modules: modules,
      feedbacks: feedbacks // save feedbacks per module
    };

    stored.push(newCourse);
    localStorage.setItem("mock_courses", JSON.stringify(stored));

    alert("✅ Course saved successfully! Open it from the Dashboard.");
  };

  return (
    <div style={{ maxWidth: "750px", margin: "40px auto", fontFamily: "sans-serif" }}>
      <h1>Create Course</h1>

      <input
        placeholder="Course Title"
        value={courseTitle}
        onChange={e => setCourseTitle(e.target.value)}
        style={{ width: "100%", marginBottom: "20px", padding: "8px" }}
      />

      <h2>Add Module</h2>

      <input
        placeholder="Module Title"
        value={moduleTitle}
        onChange={e => setModuleTitle(e.target.value)}
        style={{ width: "100%", marginBottom: "10px", padding: "8px" }}
      />

      <h3>Slides (3 paragraphs)</h3>
      <textarea placeholder="Slide 1" value={slide1} onChange={e => setSlide1(e.target.value)} style={{ width: "100%", marginBottom: "8px" }} />
      <textarea placeholder="Slide 2" value={slide2} onChange={e => setSlide2(e.target.value)} style={{ width: "100%", marginBottom: "8px" }} />
      <textarea placeholder="Slide 3" value={slide3} onChange={e => setSlide3(e.target.value)} style={{ width: "100%", marginBottom: "8px" }} />

      <h3>Quiz</h3>
      <input placeholder="Quiz Question" value={quizQuestion} onChange={e => setQuizQuestion(e.target.value)} style={{ width: "100%", marginBottom: "8px" }} />
      <input placeholder="Correct Answer" value={quizAnswer} onChange={e => setQuizAnswer(e.target.value)} style={{ width: "100%", marginBottom: "8px" }} />

      <h3>Flashcards</h3>
      <input placeholder="Front" value={flashFront} onChange={e => setFlashFront(e.target.value)} style={{ marginRight: "4px" }} />
      <input placeholder="Back" value={flashBack} onChange={e => setFlashBack(e.target.value)} />
      <button onClick={addFlashcard}>Add Flashcard</button>

      {flashcards.map((f, i) => (
        <p key={i}>🟩 {f.front} → {f.back}</p>
      ))}

      <button style={{ display: "block", marginTop: "20px", padding: "8px" }} onClick={addModule}>
        ➕ Add Module
      </button>

      <hr />

      <h2>Modules Added</h2>
      {modules.map((m, i) => (
        <div key={m.id} id={`feedback-${m.id}`} style={{ border: "1px solid #ccc", padding: "16px", marginBottom: "12px" }}>
          <h3>{m.title}</h3>

          <textarea id={`feedback-text-${m.id}`} placeholder="Write feedback..." style={{ width: "100%", marginBottom: "8px", padding: "8px" }} />
          <button onClick={() => submitFeedback(m.id, document.getElementById(`feedback-text-${m.id}`).value)}>Send Feedback</button>

          {/* Render Instructor + AI feedback */}
          {feedbacks[m.id]?.map((fb, j) => (
            <p
              key={j}
              id={`feedback-${m.id}${fb.sender === "AI" ? `-ai-${j}` : ""}`}
              style={{
                marginTop: "6px",
                padding: "6px",
                background: fb.sender === "AI" ? "#eef" : "#f5f5f5",
                borderRadius: "4px",
                transition: "background 0.5s",
              }}
            >
              💬 {fb.sender}: {fb.message} <small>({fb.timestamp})</small>
            </p>
          ))}
        </div>
      ))}

      <button style={{ marginTop: "30px", padding: "12px", fontWeight: "bold", width: "100%" }} onClick={saveCourse}>
        🚀 Save Course
      </button>
    </div>
  );
}
