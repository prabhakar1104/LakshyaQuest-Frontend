import axios from "axios";
import api from "./axios";

const API_BASE = "/interview";

// Helper function to handle errors
const handleError = (error) => {
  if (error.response?.data) {
    const err = new Error(error.response.data.message || "API Error");
    err.status = error.response.status;
    throw err;
  }
  if (error.message) {
    throw error;
  }
  throw new Error("An unexpected error occurred");
};

// Start an interview
export const startInterview = async (
  jobSpeciality,
  techStacks,
  numberOfQuestions,
) => {
  try {
    const response = await api.post(`${API_BASE}/start`, {
      jobSpeciality,
      techStacks,
      numberOfQuestions,
    });
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

// Get interview details
export const getInterview = async (interviewId) => {
  try {
    const response = await api.get(`${API_BASE}/${interviewId}`);
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

// Submit an answer
export const submitAnswer = async (
  interviewId,
  questionId,
  questionText,
  userAnswer,
) => {
  try {
    const response = await api.post(
      `${API_BASE}/${interviewId}/submit-answer`,
      {
        questionId,
        questionText,
        userAnswer,
      },
    );
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

// Complete interview
export const completeInterview = async (interviewId) => {
  try {
    const response = await api.post(`${API_BASE}/${interviewId}/complete`);
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

// Get all user interviews
export const getUserInterviews = async () => {
  try {
    const response = await api.get(`${API_BASE}`);
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

// Get interview results
export const getInterviewResults = async (interviewId) => {
  try {
    const response = await api.get(`${API_BASE}/${interviewId}/results`);
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

// Retake interview
export const retakeInterview = async (interviewId) => {
  try {
    const response = await api.post(`${API_BASE}/${interviewId}/retake`);
    return response.data;
  } catch (error) {
    handleError(error);
  }
};

// Delete interview
export const deleteInterview = async (interviewId) => {
  try {
    const response = await api.delete(`${API_BASE}/${interviewId}`);
    return response.data;
  } catch (error) {
    handleError(error);
  }
};
