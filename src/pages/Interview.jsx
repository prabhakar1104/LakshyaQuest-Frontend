import React, { useState, useEffect } from "react";
import InterviewForm from "../components/InterviewForm";
import InterviewInterface from "../components/InterviewInterface";
import InterviewResults from "../components/InterviewResults";
import {
  completeInterview,
  getUserInterviews,
  retakeInterview,
  deleteInterview,
} from "../api/interview";
import toast from "react-hot-toast";

const Interview = () => {
  const [state, setState] = useState("selector");
  const [currentInterview, setCurrentInterview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [previousInterviews, setPreviousInterviews] = useState([]);
  const [loadingPrevious, setLoadingPrevious] = useState(false);

  useEffect(() => {
    if (state === "selector" || state === "previous-list") {
      fetchPreviousInterviews();
    }
  }, [state]);

  const fetchPreviousInterviews = async () => {
    try {
      setLoadingPrevious(true);
      const response = await getUserInterviews();
      if (response.success) {
        setPreviousInterviews(response.data || []);
      }
    } catch (err) {
      console.error("Failed to fetch previous interviews:", err);
    } finally {
      setLoadingPrevious(false);
    }
  };

  const handleInterviewStart = (interviewData) => {
    setCurrentInterview(interviewData);
    setState("interview");
  };

  const handleInterviewComplete = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await completeInterview(currentInterview.interviewId);

      if (response.success) {
        setState("results");
      } else {
        setError(response.message || "Failed to complete interview");
      }
    } catch (err) {
      setError(
        err.message || "An error occurred while completing the interview",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRetakeInterview = async (interviewId) => {
    try {
      setLoading(true);
      setError("");

      const response = await retakeInterview(interviewId);

      if (response.success) {
        setCurrentInterview({
          interviewId: response.data.interviewId,
          jobSpeciality: response.data.jobSpeciality,
          techStacks: response.data.techStacks,
          questions: response.data.questions,
          numberOfQuestions: response.data.numberOfQuestions,
        });
        setState("interview");
        toast.success("Interview reset for retake!");
      } else {
        toast.error(response.message || "Failed to retake interview");
      }
    } catch (err) {
      toast.error(err.message || "An error occurred while retaking interview");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteInterview = async (interviewId) => {
    if (!window.confirm("Are you sure you want to delete this interview?"))
      return;

    try {
      const response = await deleteInterview(interviewId);

      if (response.success) {
        setPreviousInterviews(
          previousInterviews.filter(
            (interview) => interview._id !== interviewId,
          ),
        );
        toast.success("Interview deleted successfully");
      } else {
        toast.error(response.message || "Failed to delete interview");
      }
    } catch (err) {
      toast.error(err.message || "An error occurred while deleting interview");
    }
  };

  const handleBackToSelector = () => {
    setState("selector");
    setCurrentInterview(null);
    setError("");
    fetchPreviousInterviews();
  };

  if (state === "selector") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl font-bold text-gray-800 mb-12 text-center">
            Technical Interview
          </h1>

          <div className="grid md:grid-cols-2 gap-8 mb-12">
            <div
              onClick={() => setState("form")}
              className="bg-white rounded-lg shadow-lg p-8 cursor-pointer hover:shadow-xl hover:scale-105 transition-all"
            >
              <div className="text-5xl mb-4">🆕</div>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                Take New Interview
              </h2>
              <p className="text-gray-600 mb-6">
                Start a fresh technical interview with custom job role and
                technology stack selection.
              </p>
              <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition-colors">
                Begin New Interview
              </button>
            </div>

            <div className="bg-white rounded-lg shadow-lg p-8">
              <div className="text-5xl mb-4">📋</div>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                Previous Interviews
              </h2>
              <p className="text-gray-600 mb-6">
                Retake previous interviews or review your past performance.
              </p>
              <button
                onClick={() => setState("previous-list")}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg transition-colors"
              >
                View Previous Interviews ({previousInterviews.length})
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (state === "previous-list") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={handleBackToSelector}
            className="mb-6 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-semibold transition-colors"
          >
            ← Back to Selection
          </button>

          <h1 className="text-3xl font-bold text-gray-800 mb-8">
            Previous Interviews
          </h1>

          {loadingPrevious ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              <p className="text-gray-600 mt-4">Loading interviews...</p>
            </div>
          ) : previousInterviews.length === 0 ? (
            <div className="bg-white rounded-lg shadow-lg p-12 text-center">
              <p className="text-gray-600 text-lg">
                No previous interviews yet
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {previousInterviews.map((interview) => (
                <div
                  key={interview._id}
                  className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition-shadow"
                >
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-gray-800 mb-2">
                        {interview.jobSpeciality}
                      </h3>
                      <p className="text-gray-600 mb-2">
                        {interview.techStacks.join(", ")}
                      </p>
                      <div className="flex gap-6 text-sm text-gray-500">
                        <span>Questions: {interview.numberOfQuestions}</span>
                        <span>Status: {interview.status}</span>
                        {interview.overallScore > 0 && (
                          <span>
                            Score:{" "}
                            <span className="font-bold text-blue-600">
                              {interview.overallScore.toFixed(1)}/10
                            </span>
                          </span>
                        )}
                        <span>
                          {new Date(interview.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      {interview.status === "Completed" && (
                        <button
                          onClick={() => handleRetakeInterview(interview._id)}
                          disabled={loading}
                          className="px-6 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white rounded-lg font-semibold transition-colors"
                        >
                          Retake
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteInterview(interview._id)}
                        className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      {state === "form" && (
        <>
          <button
            onClick={handleBackToSelector}
            className="fixed top-20 left-6 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-semibold transition-colors z-10"
          >
            ← Back
          </button>
          <InterviewForm
            onInterviewStart={handleInterviewStart}
            loading={loading}
          />
        </>
      )}

      {state === "interview" && currentInterview && (
        <InterviewInterface
          interview={currentInterview}
          onComplete={handleInterviewComplete}
        />
      )}

      {state === "results" && currentInterview && (
        <InterviewResults
          interviewId={currentInterview.interviewId}
          onBack={handleBackToSelector}
        />
      )}

      {error && state !== "form" && (
        <div className="fixed top-4 right-4 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg">
          {error}
        </div>
      )}
    </div>
  );
};

export default Interview;
