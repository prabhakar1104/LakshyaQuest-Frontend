import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import toast from "react-hot-toast";
import SyllabusUploader from "../components/SyllabusUploader";
import ExamTypeSelector from "../components/ExamTypeSelector";
import TopicSelector from "../components/TopicSelector";
import TestConfigPanel from "../components/TestConfigPanel";

export default function SyllabusManager() {
  const navigate = useNavigate();
  const [step, setStep] = useState("upload"); // upload, exam, topics, config, test
  const [uploadedSyllabus, setUploadedSyllabus] = useState(null);
  const [selectedTopics, setSelectedTopics] = useState([]);
  const [selectedExam, setSelectedExam] = useState(null);
  const [generatingQuestions, setGeneratingQuestions] = useState(false);
  const [questions, setQuestions] = useState([]);

  const handleUploadComplete = (data) => {
    setUploadedSyllabus(data);
    setSelectedExam(data.examType);
    setSelectedTopics(data.topics.map((t) => t.name));
    setStep("exam");
  };

  const handleGenerateTest = async (config) => {
    setGeneratingQuestions(true);
    const toastId = toast.loading("Generating realistic MCQs...");

    try {
      const response = await api.post("/questions/generate-from-syllabus", {
        syllabusId: uploadedSyllabus.syllabusId,
        selectedTopics,
        difficulty: config.difficulty,
        count: config.count,
        includeExplanations: config.includeExplanations,
        examTypeOverride: selectedExam,
      });

      setQuestions(response.data.data);
      toast.success("Questions generated!", { id: toastId });

      // Navigate with proper data
      navigate("/test-interface", {
        state: {
          questions: response.data.data,
          topic: `${selectedExam} - ${selectedTopics.join(", ")}`,
          examType: selectedExam,
          topicsSelected: selectedTopics,
          syllabusId: uploadedSyllabus.syllabusId,
          timePerQuestion: config.timePerQuestion,
          fromSyllabus: true,
        },
      });
    } catch (error) {
      toast.error(error.response?.data?.message || "Generation failed", {
        id: toastId,
      });
    } finally {
      setGeneratingQuestions(false);
    }
  };

  if (step === "test" && questions.length > 0) {
    return navigate("/test-interface", {
      state: { questions, fromSyllabus: true },
    });
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-8">
         Syllabus-based Test Generator
      </h1>

      {step === "upload" && (
        <div>
          <SyllabusUploader onUploadComplete={handleUploadComplete} />
        </div>
      )}

      {step === "exam" && uploadedSyllabus && (
        <div className="space-y-6">
          <ExamTypeSelector
            detected={uploadedSyllabus.examType}
            onSelect={setSelectedExam}
          />
          <button
            onClick={() => setStep("topics")}
            className="w-full p-3 bg-blue-600 text-white rounded font-semibold hover:bg-blue-700"
          >
            Next: Select Topics
          </button>
        </div>
      )}

      {step === "topics" && uploadedSyllabus && (
        <div className="space-y-6">
          <TopicSelector
            topics={uploadedSyllabus.topics}
            onSelect={setSelectedTopics}
          />
          <div className="flex gap-4">
            <button
              onClick={() => setStep("exam")}
              className="flex-1 p-3 border-2 border-gray-300 rounded font-semibold hover:bg-gray-50"
            >
              Back
            </button>
            <button
              onClick={() => setStep("config")}
              className="flex-1 p-3 bg-blue-600 text-white rounded font-semibold hover:bg-blue-700"
            >
              Next: Configure Test
            </button>
          </div>
        </div>
      )}

      {step === "config" && (
        <div className="space-y-6">
          <TestConfigPanel
            examType={selectedExam}
            onGenerate={handleGenerateTest}
            loading={generatingQuestions}
          />
          <button
            onClick={() => setStep("topics")}
            className="w-full p-3 border-2 border-gray-300 rounded font-semibold hover:bg-gray-50"
          >
            Back
          </button>
        </div>
      )}
    </div>
  );
}
