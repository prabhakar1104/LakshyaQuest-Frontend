import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";

const EXAM_TYPES = [
  "AFCAT",
  "SSC",
  "UPSC",
  "Banking",
  "Railway",
  "JEE",
  "NEET",
  "Custom",
];

export default function ExamTypeSelector({ detected, onSelect }) {
  const [selected, setSelected] = useState("");
  const [customValue, setCustomValue] = useState("");

  useEffect(() => {
    const cleanDetected = (detected || "").trim();
    
    if (!cleanDetected) {
      setSelected("AFCAT");
      setCustomValue("");
      return;
    }

    if (EXAM_TYPES.includes(cleanDetected)) {
      setSelected(cleanDetected);
      setCustomValue("");
    } else {
      setSelected("Custom");
      setCustomValue(cleanDetected);
    }
  }, [detected]);

  const handleSelect = (type) => {
    setSelected(type);
    if (type !== "Custom") {
      onSelect(type);
    } else if (customValue.trim()) {
      onSelect(customValue.trim());
    }
  };

  const handleCustomSubmit = (e) => {
    if (e) e.preventDefault();
    const val = customValue.trim();
    if (!val) {
      toast.error("Please enter a valid exam name");
      return;
    }
    onSelect(val);
    toast.success("Exam type applied");
  };

  return (
    <div className="bg-[#ffffff] border border-[#dbeafe] rounded-2xl p-6 shadow-sm font-sans">
      
      {/* Header Area */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-5 gap-3">
        <h3 className="text-[16px] font-bold text-[#0f172a]">
          Select Exam Category
        </h3>
        {detected && detected.trim() !== "" && (
          <span className="text-[12px] font-semibold px-3 py-1.5 bg-[#f0fdfa] text-[#14b8a6] rounded-full border border-[#99f6e4] flex items-center gap-1.5 shadow-sm">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            AI Detected: {detected}
          </span>
        )}
      </div>

      {/* Grid Selection */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {EXAM_TYPES.map((exam) => {
          const isSelected = selected === exam;
          return (
            <button
              key={exam}
              onClick={() => handleSelect(exam)}
              className={`py-2.5 px-4 rounded-xl text-[14px] font-semibold transition-all duration-200 border ${
                isSelected
                  ? "bg-[#2563eb] text-[#ffffff] border-[#2563eb] shadow-md shadow-[#eff6ff]"
                  : "bg-[#f8fafc] text-[#475569] border-[#dbeafe] hover:border-[#14b8a6] hover:text-[#14b8a6] hover:bg-[#f0fdfa]"
              }`}
            >
              {exam}
            </button>
          );
        })}
      </div>

      {/* Custom Input Area */}
      {selected === "Custom" && (
        <form 
          onSubmit={handleCustomSubmit} 
          className="mt-4 flex flex-col sm:flex-row gap-3 pt-4 border-t border-[#dbeafe] transition-all"
        >
          <input
            type="text"
            value={customValue}
            onChange={(e) => setCustomValue(e.target.value)}
            placeholder="Enter exact exam name (e.g. TCS NQT, NDA)"
            className="flex-1 bg-[#f8fafc] border border-[#dbeafe] text-[#0f172a] text-[14px] font-medium rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#14b8a6] focus:border-transparent transition-all placeholder:text-[#475569]/60"
            autoFocus
          />
          <button
            type="submit"
            className="px-6 py-2.5 bg-[#0f172a] text-[#ffffff] text-[14px] font-bold rounded-xl hover:bg-[#2563eb] transition-colors shrink-0 shadow-sm"
          >
            Apply
          </button>
        </form>
      )}
    </div>
  );
}