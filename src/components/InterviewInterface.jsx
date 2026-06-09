import React, { useState, useRef, useEffect } from "react";
import { submitAnswer } from "../api/interview";
import cameraIcon from "/camera.png";

const InterviewInterface = ({ interview, onAnswerSubmitted, onComplete }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const mediaRecorderRef = useRef(null);
  const recognitionRef = useRef(null);
  const videoRef = useRef(null);
  const cameraStreamRef = useRef(null);

  useEffect(() => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, [currentQuestionIndex]);

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;

      recognitionRef.current.onstart = () => {
        setIsRecording(true);
        setTranscript("");
        setInterimTranscript("");
      };

      recognitionRef.current.onresult = (event) => {
        let interim = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcriptPart = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            setTranscript((prev) => prev + transcriptPart + " ");
          } else {
            interim += transcriptPart;
          }
        }
        setInterimTranscript(interim);
      };

      recognitionRef.current.onerror = (event) => {
        setError(`Speech recognition error: ${event.error}`);
        setIsRecording(false);
      };

      recognitionRef.current.onend = () => {
        setIsRecording(false);
      };
    }
  }, []);

  if (!interview || !interview.questions || interview.questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600 animate-pulse">Loading interview...</p>
      </div>
    );
  }

  const currentQuestion = interview.questions[currentQuestionIndex];
  const isLastQuestion =
    currentQuestionIndex === interview.questions.length - 1;

  const readAloud = () => {
    if (!window.speechSynthesis) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(
      currentQuestion.questionText,
    );
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const toggleRecording = () => {
    if (isRecording) {
      if (recognitionRef.current) recognitionRef.current.stop();
    } else {
      if (recognitionRef.current) {
        setTranscript("");
        setInterimTranscript("");
        recognitionRef.current.start();
      }
    }
  };

  const stopCameraTracks = () => {
    if (cameraStreamRef.current) {
      cameraStreamRef.current.getTracks().forEach((track) => track.stop());
      cameraStreamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  const handleToggleCamera = async () => {
    if (isCameraOn) {
      stopCameraTracks();
      setIsCameraOn(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
        cameraStreamRef.current = stream;
        setIsCameraOn(true);
        setError("");
      } catch (err) {
        setError("Unable to access camera.");
      }
    }
  };

  const handleSubmitAnswer = async () => {
    if (!transcript.trim()) return setError("Please provide an answer.");
    setLoading(true);
    try {
      await submitAnswer(
        interview.interviewId,
        currentQuestion.questionId,
        currentQuestion.questionText,
        transcript,
      );
      setError("");
      handleNextQuestion();
    } catch (err) {
      setError("Failed to submit answer");
    } finally {
      setLoading(false);
    }
  };

  const handleNextQuestion = () => {
    if (isLastQuestion) {
      onComplete();
    } else {
      setCurrentQuestionIndex((prev) => prev + 1);
      setTranscript("");
      setInterimTranscript("");
      setError("");
    }
  };

  useEffect(() => {
    if (isCameraOn && cameraStreamRef.current && videoRef.current) {
      videoRef.current.srcObject = cameraStreamRef.current;
    }
  }, [isCameraOn]);

  useEffect(() => {
    return () => {
      stopCameraTracks();
      window.speechSynthesis.cancel();
      if (recognitionRef.current) recognitionRef.current.stop();
    };
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 py-6 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            AI Mock Interview
          </h1>
          <p className="text-sm text-gray-500">
            {interview.jobPosition || "Full Stack Developer"} •{" "}
            {interview.jobExperience || "0"} years experience
          </p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm">
          {error}
        </div>
      )}

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column: Questions */}
        <div className="flex flex-col gap-6">
          {/* Question Indicators */}
          <div className="flex gap-2 flex-wrap">
            {interview.questions.map((_, idx) => (
              <span
                key={idx}
                className={`text-sm px-4 py-1.5 rounded-full cursor-pointer transition-colors ${
                  idx === currentQuestionIndex
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
                onClick={() => setCurrentQuestionIndex(idx)}
              >
                Q{idx + 1}
              </span>
            ))}
          </div>

          {/* Question Card */}
          <div className="bg-[#f3f8ff] border border-blue-100 rounded-xl p-6">
            <div className="flex justify-between items-start gap-4">
              <p className="text-lg text-gray-800 font-medium leading-relaxed">
                {currentQuestion.questionText}
              </p>
              <button
                onClick={readAloud}
                className="text-blue-600 hover:text-blue-800 p-1"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5 10v4a2 2 0 002 2h2l4 4V4L9 8H7a2 2 0 00-2 2z"
                  />
                </svg>
              </button>
            </div>
          </div>

          {/* Tip Card */}
          <div className="bg-[#fffdf0] border border-yellow-200 rounded-xl p-5">
            <div className="flex items-center gap-2 mb-2">
              <svg
                className="w-5 h-5 text-yellow-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
              <h3 className="text-yellow-800 font-semibold text-sm">
                AI Interview Tip
              </h3>
            </div>
            <p className="text-sm text-yellow-700">
              Take a moment to structure your answer before responding.
            </p>
          </div>

          {/* Transcript Preview (Visible only when text exists) */}
          {(transcript || interimTranscript) && (
            <div className="p-4 bg-gray-50 border rounded-xl mt-4">
              <p className="text-sm font-semibold text-gray-700 mb-2">
                Your Answer:
              </p>
              <p className="text-sm text-gray-600">
                {transcript}{" "}
                <span className="text-gray-400">{interimTranscript}</span>
              </p>
            </div>
          )}
        </div>

        {/* Right Column: Video & Controls */}
        <div className="flex flex-col gap-4">
          <div className="bg-[#0f172a] rounded-xl overflow-hidden aspect-video relative flex items-center justify-center shadow-md">
            {isCameraOn ? (
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className="w-full h-full object-cover transform scale-x-[-1]"
              />
            ) : (
              <img
                src={cameraIcon}
                alt="Camera"
                className="w-32 h-32 object-contain opacity-75"
              />
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleToggleCamera}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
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
                  strokeWidth="2"
                  d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
              {isCameraOn ? "Disable Camera" : "Enable Camera"}
            </button>

            <button
              onClick={toggleRecording}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white transition ${
                isRecording
                  ? "bg-red-600 hover:bg-red-700"
                  : "bg-[#0f172a] hover:bg-gray-800"
              }`}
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
                  strokeWidth="2"
                  d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                />
              </svg>
              {isRecording ? "Stop Recording" : "Record Answer"}
            </button>

            {(transcript.trim() || interimTranscript.trim()) &&
              !isRecording && (
                <button
                  onClick={handleSubmitAnswer}
                  disabled={loading}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition ml-auto"
                >
                  {loading ? "Saving..." : "Save & Continue"}
                </button>
              )}
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex justify-between items-center pt-6 mt-6 border-t border-gray-200">
        <div>
          {currentQuestionIndex > 0 && (
            <button
              onClick={() => setCurrentQuestionIndex((prev) => prev - 1)}
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
            >
              Previous
            </button>
          )}
        </div>

        <button
          onClick={handleNextQuestion}
          className="flex items-center gap-2 px-6 py-2 bg-[#0f172a] text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition"
        >
          {isLastQuestion ? "End Interview" : "Next"}
          {!isLastQuestion && (
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M9 5l7 7-7 7"
              />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
};

export default InterviewInterface;
