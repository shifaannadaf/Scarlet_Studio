import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

export default function CourseScreen() {
  const { courseId } = useParams();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [currentModuleIndex, setCurrentModuleIndex] = useState(0);
  const [currentSlide, setCurrentSlide] = useState(0);

  const [showQuiz, setShowQuiz] = useState(false);
  const [score, setScore] = useState(null);

  const [showFlashcards, setShowFlashcards] = useState(false);
  const [flashcardIndex, setFlashcardIndex] = useState(0);

  const [feedbackInput, setFeedbackInput] = useState(""); // for new feedback

  useEffect(() => {
    const raw = localStorage.getItem("mock_courses");
    const courses = raw ? JSON.parse(raw) : [];

    const selectedCourse = courses.find(c => String(c.id) === String(courseId));
    if (!selectedCourse) {
      alert("Course not found!");
      navigate("/dashboard");
    } else {
      setCourse(selectedCourse);
    }
  }, [courseId, navigate]);

  if (!course) return <p>Loading course...</p>;
  if (!course.modules || course.modules.length === 0) return <p>This course has no modules.</p>;

  const module = course.modules[currentModuleIndex];
  if (!module) return <p>Module data is missing or invalid.</p>;

  const slides = module.content || (module.description ? [module.description] : []);
  const flashcards = module.flashcards || [];
  const quiz = module.quiz || [];

  // Load feedbacks from course object (both Instructor + AI)
  const moduleFeedbacks = course.feedbacks?.[module.id] || [];

  const handleQuizSubmit = (answer) => {
    if (!quiz.length) return;
    const correct = answer.trim().toLowerCase() === quiz[0].answer.toLowerCase();
    setScore(correct ? 1 : 0);
  };

  const handleAddFeedback = () => {
    if (!feedbackInput.trim()) return;

    const instructorFeedback = {
      sender: "Instructor",
      message: feedbackInput.trim(),
      timestamp: new Date().toLocaleTimeString(),
    };

    // Update course feedback
    const updatedCourse = { ...course };
    if (!updatedCourse.feedbacks) updatedCourse.feedbacks = {};
    updatedCourse.feedbacks[module.id] = [...(updatedCourse.feedbacks[module.id] || []), instructorFeedback];

    setCourse(updatedCourse);
    setFeedbackInput("");

    // Animate feedback box
    const box = document.getElementById(`feedback-${module.id}`);
    if (box) {
      box.style.transition = "0.4s";
      box.style.backgroundColor = "#c9ffd8";
      setTimeout(() => (box.style.backgroundColor = "white"), 500);
    }

    // Update localStorage
    const allCourses = JSON.parse(localStorage.getItem("mock_courses") || "[]");
    const idx = allCourses.findIndex(c => c.id === course.id);
    if (idx !== -1) {
      allCourses[idx] = updatedCourse;
      localStorage.setItem("mock_courses", JSON.stringify(allCourses));
    }

    // Simulate AI feedback after 1 second
    setTimeout(() => {
      const aiFeedback = {
        sender: "AI",
        message: `AI Suggestion: Consider improving the clarity or structure of "${module.title}" module.`,
        timestamp: new Date().toLocaleTimeString(),
      };

      updatedCourse.feedbacks[module.id] = [...(updatedCourse.feedbacks[module.id] || []), aiFeedback];
      setCourse({ ...updatedCourse });

      // Update localStorage with AI feedback
      const allCourses2 = JSON.parse(localStorage.getItem("mock_courses") || "[]");
      const idx2 = allCourses2.findIndex(c => c.id === course.id);
      if (idx2 !== -1) {
        allCourses2[idx2] = updatedCourse;
        localStorage.setItem("mock_courses", JSON.stringify(allCourses2));
      }
    }, 1000);
  };

  return (
    <div style={{ maxWidth: "750px", margin: "50px auto", fontFamily: "sans-serif" }}>
      <h1>{course.title}</h1>
      <h2>Module {currentModuleIndex + 1}: {module.title}</h2>

      {/* --- SLIDES --- */}
      {!showQuiz && !showFlashcards && (
        <div>
          {slides.length > 0 ? (
            <p style={{ padding: "20px", border: "1px solid #ccc", minHeight: "120px" }}>
              {slides[currentSlide]}
            </p>
          ) : (
            <p>No slides available for this module.</p>
          )}

          {slides.length > 1 && (
            <div style={{ marginTop: "10px" }}>
              <button disabled={currentSlide === 0} onClick={() => setCurrentSlide(currentSlide - 1)}>Previous Slide</button>
              <button disabled={currentSlide === slides.length - 1} onClick={() => setCurrentSlide(currentSlide + 1)}>Next Slide</button>
            </div>
          )}

          <div style={{ marginTop: "20px" }}>
            {quiz.length > 0 && <button onClick={() => setShowQuiz(true)}>Take Quiz</button>}
            {flashcards.length > 0 && <button onClick={() => setShowFlashcards(true)} style={{ marginLeft: "10px" }}>Review Flashcards</button>}
          </div>

          {/* --- Feedback Display --- */}
          <div id={`feedback-${module.id}`} style={{ marginTop: "20px", borderTop: "1px solid #ddd", paddingTop: "16px" }}>
            <h3>Instructor + AI Feedback</h3>
            {moduleFeedbacks.map((fb, i) => (
              <p key={i} style={{ 
                background: fb.sender === "AI" ? "#eef" : "#f5f5f5", 
                padding: "8px", 
                borderRadius: "4px", 
                marginBottom: "6px" 
              }}>
                💬 {fb.sender}: {fb.message} <small>({fb.timestamp})</small>
              </p>
            ))}
            <textarea
              value={feedbackInput}
              onChange={(e) => setFeedbackInput(e.target.value)}
              placeholder="Write feedback..."
              style={{ width: "100%", marginBottom: "8px", padding: "8px" }}
            />
            <button onClick={handleAddFeedback} style={{ padding: "6px 12px" }}>Send Feedback</button>
          </div>
        </div>
      )}

      {/* --- QUIZ --- */}
      {showQuiz && (
        <div style={{ marginTop: "20px" }}>
          <h3>Quiz</h3>
          {quiz.length > 0 ? (
            <>
              <p>{quiz[0].question}</p>
              <input
                id="quizInput"
                placeholder="Type your answer"
                style={{ padding: "8px", width: "100%" }}
              />
              <button
                style={{ marginTop: "10px" }}
                onClick={() => handleQuizSubmit(document.getElementById("quizInput").value)}
              >
                Submit
              </button>
              {score !== null && <p>Score: {score} / 1</p>}
              <button
                style={{ marginTop: "10px" }}
                onClick={() => { setShowQuiz(false); setScore(null); }}
              >
                Back to Slides
              </button>
            </>
          ) : (
            <p>No quiz available.</p>
          )}
        </div>
      )}

      {/* --- FLASHCARDS --- */}
      {showFlashcards && (
        <div style={{ marginTop: "20px" }}>
          <h3>Flashcards</h3>
          {flashcards.length > 0 ? (
            <div style={{ border: "1px solid #ccc", padding: "20px", marginBottom: "10px" }}>
              <p><strong>Front:</strong> {flashcards[flashcardIndex].front}</p>
              <p><strong>Back:</strong> {flashcards[flashcardIndex].back}</p>
            </div>
          ) : (
            <p>No flashcards available.</p>
          )}
          <button
            disabled={flashcardIndex === 0}
            onClick={() => setFlashcardIndex(flashcardIndex - 1)}
          >
            Previous
          </button>
          <button
            disabled={flashcardIndex === flashcards.length - 1}
            onClick={() => setFlashcardIndex(flashcardIndex + 1)}
            style={{ marginLeft: "10px" }}
          >
            Next
          </button>
          <button
            onClick={() => setShowFlashcards(false)}
            style={{ marginLeft: "10px" }}
          >
            Back to Slides
          </button>
        </div>
      )}

      {/* --- MODULE NAVIGATION --- */}
      <div style={{ marginTop: "40px" }}>
        <button
          disabled={currentModuleIndex === 0}
          onClick={() => { setCurrentModuleIndex(currentModuleIndex - 1); setCurrentSlide(0); }}
        >
          Previous Module
        </button>
        <button
          disabled={currentModuleIndex === course.modules.length - 1}
          onClick={() => { setCurrentModuleIndex(currentModuleIndex + 1); setCurrentSlide(0); }}
          style={{ marginLeft: "10px" }}
        >
          Next Module
        </button>
      </div>
    </div>
  );
}
