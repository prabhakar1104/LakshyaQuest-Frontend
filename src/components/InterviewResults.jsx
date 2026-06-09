import React, { useState, useEffect } from "react";
import { completeInterview, getInterviewResults } from "../api/interview";

const InterviewResults = ({ interviewId, onBack }) => {
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    fetchResults();
  }, [interviewId]);

  const fetchResults = async () => {
    try {
      setLoading(true);
      const response = await getInterviewResults(interviewId);
      if (response.success) {
        setResults(response.data);
      } else {
        setError(response.message || "Failed to fetch results");
      }
    } catch (err) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-6">
        <div className="bg-white rounded-lg shadow-xl p-8 text-center">
          <div className="inline-block">
            <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
          </div>
          <p className="mt-4 text-gray-600">
            Loading your interview results...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-6">
        <div className="bg-white rounded-lg shadow-xl p-8 text-center max-w-md">
          <p className="text-red-600 mb-6">{error}</p>
          <button
            onClick={onBack}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const getScoreColor = (score) => {
    if (score >= 8) return "text-green-600";
    if (score >= 6) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreBgColor = (score) => {
    if (score >= 8) return "bg-green-50 border-green-200";
    if (score >= 6) return "bg-yellow-50 border-yellow-200";
    return "bg-red-50 border-red-200";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={onBack}
            className="text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-2 mb-6"
          >
            ← Back to Dashboard
          </button>
          <h1 className="text-4xl font-bold text-gray-800">
            Interview Results
          </h1>
        </div>

        {/* Overall Score Card */}
        <div
          className={`bg-white rounded-lg shadow-xl p-8 mb-8 border-2 ${getScoreBgColor(results.overallScore)}`}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="text-center">
              <p className="text-gray-600 text-sm font-semibold mb-2">
                OVERALL SCORE
              </p>
              <div
                className={`text-6xl font-bold ${getScoreColor(results.overallScore)}`}
              >
                {results.overallScore.toFixed(1)}
                <span className="text-3xl text-gray-600">/10</span>
              </div>
              <p className="text-gray-600 text-sm mt-4">
                {results.totalQuestions} questions answered
              </p>
            </div>

            <div className="flex flex-col justify-center">
              <h2 className="text-xl font-bold text-gray-800 mb-4">
                Interview Summary
              </h2>
              <div className="space-y-3 text-sm text-gray-700">
                <div className="flex justify-between">
                  <span className="font-semibold">Position:</span>
                  <span>{results.jobSpeciality}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-semibold">Tech Stack:</span>
                  <span>{results.techStacks.join(", ")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-semibold">Total Questions:</span>
                  <span>{results.totalQuestions}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-semibold">Completed:</span>
                  <span>
                    {new Date(results.completedAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-xl overflow-hidden mb-8">
          <div className="flex border-b">
            {["overview", "feedback", "answers"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-4 px-6 font-semibold text-center transition-colors ${
                  activeTab === tab
                    ? "border-b-4 border-blue-600 text-blue-600 bg-blue-50"
                    : "text-gray-600 hover:text-gray-800"
                }`}
              >
                {tab === "overview" && "Overview"}
                {tab === "feedback" && "Feedback & Notes"}
                {tab === "answers" && "Detailed Answers"}
              </button>
            ))}
          </div>

          <div className="p-8">
            {/* Overview Tab */}
            {activeTab === "overview" && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-gray-800 mb-4">
                    Overall Feedback
                  </h3>
                  <p className="text-gray-700 leading-relaxed">
                    {results.overallFeedback}
                  </p>
                </div>

                {/* Score Distribution */}
                <div>
                  <h3 className="text-lg font-bold text-gray-800 mb-4">
                    Score Breakdown
                  </h3>
                  <div className="space-y-3">
                    {results.answers.map((answer, idx) => (
                      <div key={idx} className="flex items-center gap-4">
                        <span className="text-sm font-semibold text-gray-600 w-32">
                          Q{idx + 1}
                        </span>
                        <div className="flex-1 bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full transition-all ${
                              answer.score >= 7
                                ? "bg-green-500"
                                : answer.score >= 5
                                  ? "bg-yellow-500"
                                  : "bg-red-500"
                            }`}
                            style={{ width: `${(answer.score / 10) * 100}%` }}
                          ></div>
                        </div>
                        <span className="font-bold text-gray-800 w-12 text-right">
                          {answer.score}/10
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Feedback & Notes Tab */}
            {activeTab === "feedback" && (
              <div className="space-y-6">
                {results.notes && results.notes.length > 0 ? (
                  results.notes.map((note, idx) => {
                    const categoryColors = {
                      Strength: "bg-green-50 border-green-200",
                      Weakness: "bg-red-50 border-red-200",
                      Improvement: "bg-yellow-50 border-yellow-200",
                      Resources: "bg-blue-50 border-blue-200",
                      Recommendation: "bg-purple-50 border-purple-200",
                    };

                    const categoryIcons = {
                      Strength: "✓",
                      Weakness: "⚠",
                      Improvement: "📈",
                      Resources: "📚",
                      Recommendation: "⭐",
                    };

                    return (
                      <div
                        key={idx}
                        className={`border-2 rounded-lg p-6 ${
                          categoryColors[note.category] ||
                          "bg-gray-50 border-gray-200"
                        }`}
                      >
                        <h4 className="font-bold text-gray-800 mb-2">
                          {categoryIcons[note.category]} {note.title}
                        </h4>
                        <p className="text-gray-700 text-sm">{note.content}</p>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-gray-600">No notes available</p>
                )}
              </div>
            )}

            {/* Detailed Answers Tab */}
            {activeTab === "answers" && (
              <div className="space-y-8">
                {results.answers.map((answer, idx) => (
                  <div
                    key={idx}
                    className={`border-l-4 pl-6 pb-8 ${
                      answer.score >= 7
                        ? "border-green-600"
                        : answer.score >= 5
                          ? "border-yellow-600"
                          : "border-red-600"
                    }`}
                  >
                    <div className="mb-4">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="text-lg font-bold text-gray-800">
                          Q{idx + 1}: {answer.questionText}
                        </h4>
                        <span
                          className={`font-bold ${getScoreColor(answer.score)}`}
                        >
                          {answer.score}/10
                        </span>
                      </div>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-4 mb-4">
                      <p className="text-sm text-gray-600 font-semibold mb-2">
                        Your Answer:
                      </p>
                      <p className="text-gray-800">{answer.userAnswer}</p>
                    </div>

                    <div className="bg-blue-50 rounded-lg p-4 mb-4">
                      <p className="text-sm text-gray-600 font-semibold mb-2">
                        Feedback:
                      </p>
                      <p className="text-gray-800 text-sm">{answer.feedback}</p>
                    </div>

                    {answer.strengths && answer.strengths.length > 0 && (
                      <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                        <p className="text-sm font-semibold text-green-800 mb-2">
                          ✓ Strengths:
                        </p>
                        <ul className="text-sm text-green-800">
                          {answer.strengths.map((strength, i) => (
                            <li key={i}>• {strength}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {answer.areasForImprovement &&
                      answer.areasForImprovement.length > 0 && (
                        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-4">
                          <p className="text-sm font-semibold text-orange-800 mb-2">
                            📈 Areas for Improvement:
                          </p>
                          <ul className="text-sm text-orange-800">
                            {answer.areasForImprovement.map((area, i) => (
                              <li key={i}>• {area}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                    {answer.suggestions && (
                      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                        <p className="text-sm font-semibold text-purple-800 mb-2">
                          💡 Suggestions:
                        </p>
                        <p className="text-sm text-purple-800">
                          {answer.suggestions}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 justify-center mb-8">
          <button
            onClick={onBack}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg transition-colors"
          >
            Back to Dashboard
          </button>
          <button
            onClick={() => window.print()}
            className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-8 rounded-lg transition-colors"
          >
            📄 Print Results
          </button>
        </div>
      </div>
    </div>
  );
};

export default InterviewResults;
