import { useState, useEffect } from "react";
import api from "../api/axios";
import TestInterface from "../components/TestInterface";
import AIChatTutor from "../components/AIChatTutor";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
  const [topic, setTopic] = useState("");
  const [questionCount, setQuestionCount] = useState(5);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [recentTests, setRecentTests] = useState([]);
  const [showChatTutor, setShowChatTutor] = useState(false);
  const [timePerQuestion, setTimePerQuestion] = useState(1);
  const [stats, setStats] = useState({
    totalTests: 0,
    averageAccuracy: 0,
    averageScore: 0,
    strongTopics: [],
    weakTopics: [],
  });
  const navigate = useNavigate();

  useEffect(() => {
    fetchRecentTests();
    fetchUserStats();
  }, []);

  const fetchRecentTests = async () => {
    try {
      const res = await api.get("/test/recent");
      setRecentTests(res.data.data || []);
    } catch (error) {
      console.error("Failed to fetch recent tests:", error);
    }
  };

  const fetchUserStats = async () => {
    try {
      const res = await api.get("/user/stats");
      if (res.data.data) {
        setStats(res.data.data);
      }
    } catch (error) {
      console.error("Failed to fetch user stats:", error);
    }
  };

  const handleGenerateTest = async () => {
    if (!topic.trim()) {
      toast.error("Please enter a topic to continue.");
      return;
    }

    setLoading(true);
    const loadingToast = toast.loading("Generating your personalized test...");

    try {
      const res = await api.post("/questions/generate", {
        topic,
        difficulty: "Moderate",
        count: Number(questionCount) || 5,
      });
      setQuestions(res.data.data);
      setTimePerQuestion(1);
      toast.success("Test generated successfully.", { id: loadingToast });
    } catch (error) {
      console.error("Error generating test:", error);
      toast.error("Failed to generate test. Please try again.", {
        id: loadingToast,
      });
    }
    setLoading(false);
  };

  const handleRetakeTest = async (test) => {
    let testData = test;

    if (!test.questionsWithAnswers || test.questionsWithAnswers.length === 0) {
      const loadingToast = toast.loading("Loading test environment...");
      try {
        const res = await api.get(`/test/${test._id}`);
        testData = res.data.data;
        toast.dismiss(loadingToast);
      } catch (error) {
        console.error("Failed to fetch test details:", error);
        toast.error("Failed to load test. Please try again later.", {
          id: loadingToast,
        });
        return;
      }
    }

    const questions = testData.questionsWithAnswers.map((qa) => ({
      questionText: qa.questionText,
      options: qa.options,
      correctAnswer: qa.correctAnswer,
      topic: qa.topic,
      difficulty: qa.difficulty,
    }));

    navigate("/test-interface", {
      state: {
        questions: questions,
        topic: `${testData.topic} (Retake)`,
        syllabusId: testData.syllabusId,
        examType: testData.examTypeUsed,
        topicsSelected: testData.topicsSelected,
        originalTestId: testData._id,
        timePerQuestion: testData.timePerQuestion || 1,
        isRetake: true,
      },
    });
  };

  const getAccuracyBadge = (accuracy) => {
    if (accuracy >= 80) return "text-teal-700 bg-teal-50 border-teal-200";
    if (accuracy >= 60) return "text-blue-700 bg-blue-50 border-blue-200";
    if (accuracy >= 40) return "text-indigo-700 bg-indigo-50 border-indigo-200";
    return "text-slate-700 bg-slate-50 border-slate-200";
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-blue-50/50 to-indigo-50/50 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {questions.length > 0 ? (
          <TestInterface
            questions={questions}
            topic={topic}
            timePerQuestion={timePerQuestion}
          />
        ) : (
          <>
            {/* Header Section */}
            <div className="mb-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
                  Dashboard
                </h1>
                <p className="text-slate-600 mt-1 text-base">
                  Track your progress and generate new practice sessions.
                </p>
              </div>
              <button
                onClick={() => navigate("/history")}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-white border border-blue-100 text-slate-700 rounded-lg text-sm font-semibold hover:bg-blue-50 hover:text-blue-700 transition-colors shadow-sm"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                View History
              </button>
            </div>

            {/* Key Metrics */}
            {/* <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
              <div className="bg-white rounded-xl p-6 border border-blue-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-teal-50 text-teal-600 rounded-lg border border-teal-100">
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">
                      Total Tests
                    </p>
                    <h3 className="text-2xl font-bold text-slate-900 mt-0.5">
                      {stats.totalTests}
                    </h3>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl p-6 border border-blue-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-blue-50 text-blue-600 rounded-lg border border-blue-100">
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">
                      Avg. Accuracy
                    </p>
                    <h3 className="text-2xl font-bold text-slate-900 mt-0.5">
                      {stats.averageAccuracy}%
                    </h3>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl p-6 border border-blue-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg border border-indigo-100">
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                      />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">
                      Avg. Score
                    </p>
                    <h3 className="text-2xl font-bold text-slate-900 mt-0.5">
                      {stats.averageScore}%
                    </h3>
                  </div>
                </div>
              </div>
            </div> */}

            {/* Main Action Area */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
              
              {/* Syllabus Manager Card (Primary) */}
              <div className="bg-white rounded-xl border border-blue-200 shadow-sm p-8 flex flex-col justify-between group hover:border-blue-400 transition-colors">
                <div>
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl flex items-center justify-center text-blue-600 mb-5 border border-blue-100">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Syllabus Manager
                  </h2>
                  <p className="text-slate-600 text-sm mt-2 leading-relaxed">
                    Upload your institution's syllabus PDFs to map out your curriculum automatically. Generate comprehensive tests aligned exactly with your academic requirements.
                  </p>
                </div>
                <button
                  onClick={() => navigate("/syllabus-manager")}
                  className="mt-8 w-full bg-slate-900 text-white py-3.5 rounded-lg font-semibold text-sm hover:bg-slate-800 transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2"
                >
                  Manage Syllabus Documents
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </button>
              </div>

              {/* Tools Grid (Secondary) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                
                {/* Generate Custom Test */}
                <div className="bg-white rounded-xl border border-teal-100 shadow-sm p-6 flex flex-col justify-between group hover:border-teal-300 transition-colors relative overflow-hidden">
                  <div className="relative z-10">
                    <div className="w-10 h-10 bg-teal-50 text-teal-600 rounded-lg flex items-center justify-center mb-4 border border-teal-100">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                      </svg>
                    </div>
                    <h2 className="text-lg font-bold text-slate-900">Custom Mock Test</h2>
                    <p className="text-slate-600 text-sm mt-1.5 leading-relaxed">
                      Generate an AI test instantly for any specific subject or topic.
                    </p>
                  </div>
                  <button
                    onClick={() => setShowGenerateModal(true)}
                    className="mt-6 w-full bg-teal-50 text-teal-700 py-2.5 px-4 rounded-lg font-semibold text-sm hover:bg-teal-100 transition-colors border border-teal-200"
                  >
                    Quick Generate
                  </button>
                </div>

                {/* AI Chat Tutor */}
                <div className="bg-white rounded-xl border border-indigo-100 shadow-sm p-6 flex flex-col justify-between group hover:border-indigo-300 transition-colors">
                  <div>
                    <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center mb-4 border border-indigo-100">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                      </svg>
                    </div>
                    <h2 className="text-lg font-bold text-slate-900">Learning Tutor</h2>
                    <p className="text-slate-600 text-sm mt-1.5 leading-relaxed">
                      Instant conceptual help and problem-solving guidance.
                    </p>
                  </div>
                  <button
                    onClick={() => setShowChatTutor(true)}
                    className="mt-6 w-full bg-indigo-50 text-indigo-700 py-2.5 px-4 rounded-lg font-semibold text-sm hover:bg-indigo-100 transition-colors border border-indigo-200"
                  >
                    Start Chat
                  </button>
                </div>

                {/* Technical Interview */}
                <div className="bg-white rounded-xl border border-indigo-100 shadow-sm p-6 flex flex-col justify-between group hover:border-indigo-300 transition-colors sm:col-span-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center mb-4 border border-indigo-100">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4" />
                        </svg>
                      </div>
                      <h2 className="text-lg font-bold text-slate-900">Technical Interview</h2>
                      <p className="text-slate-600 text-sm mt-1.5 leading-relaxed max-w-md">
                        Simulate real-world technical interviews specific to your stack. Receive comprehensive feedback.
                      </p>
                    </div>
                    <button
                      onClick={() => navigate("/interview")}
                      className="bg-gradient-to-r from-indigo-600 to-blue-600 text-white py-2.5 px-6 rounded-lg font-semibold text-sm hover:shadow-lg hover:shadow-indigo-500/30 transition-all"
                    >
                      Practice Now
                    </button>
                  </div>
                </div>

              </div>
            </div>

            {/* Generate Modal */}
            {showGenerateModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
                <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl border border-slate-200 p-8">
                  <div className="flex items-start justify-between gap-4 mb-6">
                    <div>
                      <h3 className="text-xl font-bold text-slate-900">
                        Configure Assessment
                      </h3>
                      <p className="text-sm text-slate-500 mt-1">
                        Define parameters for your AI-generated test.
                      </p>
                    </div>
                    <button
                      onClick={() => setShowGenerateModal(false)}
                      className="text-slate-400 hover:text-slate-600 p-1 rounded-md hover:bg-slate-100 transition-colors"
                      aria-label="Close generator"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>

                  <div className="space-y-5">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                        Topic Focus
                      </label>
                      <input
                        type="text"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        placeholder="e.g. Next.js Routing, MERN Architecture"
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                        Question Quantity
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="50"
                        value={questionCount}
                        onChange={(e) => setQuestionCount(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
                      />
                    </div>

                    <div className="pt-2">
                      <button
                        onClick={() => {
                          setShowGenerateModal(false);
                          handleGenerateTest();
                        }}
                        disabled={loading || !topic.trim()}
                        className="w-full bg-gradient-to-r from-teal-600 to-blue-600 text-white py-3.5 rounded-lg font-semibold text-sm hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {loading ? "Processing Engine..." : "Initialize Test"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Recent Tests Section */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-slate-900">
                  Recent Activity
                </h2>
              </div>

              {recentTests.length > 0 ? (
                <div className="bg-white rounded-xl border border-blue-100 shadow-sm overflow-hidden">
                  <div className="divide-y divide-slate-100">
                    {recentTests.map((test) => (
                      <div
                        key={test._id}
                        className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 transition-colors"
                      >
                        <div className="flex flex-col">
                          <h3 className="font-semibold text-slate-900">
                            {test.topic}
                          </h3>
                          <span className="text-sm text-slate-500 mt-1 font-medium">
                            {new Date(test.createdAt).toLocaleDateString(
                              "en-US",
                              {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              },
                            )}{" "}
                            • Score: {test.score}
                          </span>
                        </div>

                        <div className="flex items-center gap-4">
                          <span
                            className={`px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider border ${getAccuracyBadge(test.accuracy)}`}
                          >
                            {test.accuracy}% Accuracy
                          </span>

                          <div className="flex gap-2">
                            <button
                              onClick={() => handleRetakeTest(test)}
                              className="px-4 py-2 text-sm font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors border border-blue-100"
                            >
                              Retake
                            </button>
                            <button
                              onClick={() =>
                                navigate("/history", {
                                  state: { selectedTestId: test._id },
                                })
                              }
                              className="px-4 py-2 text-sm font-semibold text-slate-700 bg-white hover:bg-slate-100 rounded-lg transition-colors border border-slate-200 shadow-sm"
                            >
                              Review
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-xl border border-blue-100 shadow-sm p-12 text-center">
                  <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-slate-50 border border-slate-100 text-slate-400 mb-5">
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-1.5">
                    No assessments recorded
                  </h3>
                  <p className="text-slate-500 text-sm max-w-sm mx-auto">
                    Your test history and performance analytics will populate here once you complete your first practice session.
                  </p>
                </div>
              )}
            </div>
          </>
        )}

        {/* AI Chat Tutor Modal */}
        {showChatTutor && (
          <AIChatTutor onClose={() => setShowChatTutor(false)} />
        )}
      </div>
    </div>
  );
};

export default Dashboard;