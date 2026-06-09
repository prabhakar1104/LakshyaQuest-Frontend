import React, { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import api from "../api/axios";
import toast from "react-hot-toast";

export default function SyllabusUploader({ onUploadComplete }) {
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState("upload"); // 'upload' or 'manual'
  const [manualTopics, setManualTopics] = useState("");
  const [topicName, setTopicName] = useState("");

  const onDrop = useCallback(
    async (acceptedFiles) => {
      if (acceptedFiles.length === 0) {
        toast.error("Only PDF files are allowed");
        return;
      }

      const file = acceptedFiles[0];
      if (file.size > 50 * 1024 * 1024) {
        toast.error("File must be under 50MB");
        return;
      }

      setLoading(true);
      const toastId = toast.loading("Uploading and analyzing PDF...");

      try {
        const formData = new FormData();
        formData.append("pdf", file);

        const response = await api.post("/syllabus/upload", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        toast.success("PDF uploaded successfully!", { id: toastId });
        onUploadComplete(response.data);
      } catch (error) {
        toast.error(error.response?.data?.message || "Upload failed", {
          id: toastId,
        });
      } finally {
        setLoading(false);
      }
    },
    [onUploadComplete],
  );

  const handleManualTopicSubmit = () => {
    if (!topicName.trim()) {
      toast.error("Please enter a topic name");
      return;
    }

    if (!manualTopics.trim()) {
      toast.error("Please enter at least one topic");
      return;
    }

    // Parse topics from text input (comma or newline separated)
    const topicList = manualTopics
      .split(/[,\n]/)
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    if (topicList.length === 0) {
      toast.error("Please enter valid topics");
      return;
    }

    // Create mock data structure matching PDF upload response
    const mockData = {
      syllabusId: `manual_${Date.now()}`,
      syllabusName: topicName,
      examType: null, // Will be selected in next step
      topics: topicList.map((topic) => ({
        name: topic,
        subtopics: [],
      })),
      sourceType: "manual",
    };

    toast.success("Topics added successfully!");
    onUploadComplete(mockData);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop });

  return (
    <div className="space-y-6">
      {/* Tab Switcher */}
      <div className="flex gap-4 border-b-2 border-gray-200">
        <button
          onClick={() => setMode("upload")}
          className={`px-6 py-3 font-semibold transition-all ${
            mode === "upload"
              ? "border-b-2 border-blue-600 text-blue-600"
              : "text-gray-600 hover:text-gray-800"
          }`}
        >
           Upload PDF
        </button>
        <button
          onClick={() => setMode("manual")}
          className={`px-6 py-3 font-semibold transition-all ${
            mode === "manual"
              ? "border-b-2 border-blue-600 text-blue-600"
              : "text-gray-600 hover:text-gray-800"
          }`}
        >
           Enter Topics Manually
        </button>
      </div>

      {/* Upload PDF Mode */}
      {mode === "upload" && (
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition ${
            isDragActive ? "border-blue-500 bg-blue-50" : "border-gray-300"
          } ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          <input {...getInputProps()} disabled={loading} />
          {loading ? (
            <div className="text-gray-600">
              <p className="text-lg font-semibold">Processing PDF...</p>
              <p className="text-sm mt-2">This may take a moment</p>
            </div>
          ) : (
            <div className="text-gray-600">
              <p className="text-lg font-semibold">
                📄 Drag and drop your syllabus PDF
              </p>
              <p className="text-sm mt-2">
                or click to select a file (Max 50MB)
              </p>
            </div>
          )}
        </div>
      )}

      {/* Manual Topic Entry Mode */}
      {mode === "manual" && (
        <div className="space-y-4 bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-lg border border-blue-200">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Topic Name
            </label>
            <input
              type="text"
              value={topicName}
              onChange={(e) => setTopicName(e.target.value)}
              placeholder="e.g., Mathematics, Physics, Programming Basics"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Enter Topics (comma or line separated)
            </label>
            <textarea
              value={manualTopics}
              onChange={(e) => setManualTopics(e.target.value)}
              placeholder="Example:&#10;Algebra, Geometry, Trigonometry&#10;or&#10;Algebra&#10;Geometry&#10;Trigonometry"
              className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              rows={8}
            />
            <p className="text-xs text-gray-600 mt-2">
              💡 Tip: Enter topics separated by commas or on new lines
            </p>
          </div>

          <div className="bg-blue-100 border border-blue-300 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              <span className="font-semibold">📋 Topics Preview:</span>
              {manualTopics.trim() ? (
                <div className="mt-2 flex flex-wrap gap-2">
                  {manualTopics
                    .split(/[,\n]/)
                    .map((t) => t.trim())
                    .filter((t) => t.length > 0)
                    .map((topic, idx) => (
                      <span
                        key={idx}
                        className="bg-blue-500 text-white px-3 py-1 rounded-full text-xs"
                      >
                        {topic}
                      </span>
                    ))}
                </div>
              ) : (
                <p className="text-sm text-gray-600 mt-2">
                  No topics entered yet
                </p>
              )}
            </p>
          </div>

          <button
            onClick={handleManualTopicSubmit}
            className="w-full p-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg font-bold hover:from-blue-700 hover:to-indigo-700 transition"
          >
            ✅ Add Topics & Continue
          </button>
        </div>
      )}
    </div>
  );
}
