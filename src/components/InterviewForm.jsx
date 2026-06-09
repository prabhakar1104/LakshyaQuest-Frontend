import React, { useState } from "react";
import { startInterview } from "../api/interview";

const InterviewForm = ({ onInterviewStart, loading }) => {
  const [formData, setFormData] = useState({
    jobSpeciality: "",
    techStacks: "",
    numberOfQuestions: 5,
  });
  const [error, setError] = useState("");
  const [errors, setErrors] = useState({});

  const jobOptions = [
    "Frontend Developer",
    "Backend Developer",
    "Full Stack Developer",
    "Data Scientist",
    "DevOps Engineer",
    "Mobile Developer",
    "UI/UX Designer",
    "QA Engineer",
    "System Architect",
    "Other",
  ];

  const techStackSuggestions = {
    "Frontend Developer": [
      "React",
      "Vue",
      "Angular",
      "JavaScript",
      "TypeScript",
      "CSS",
      "HTML",
    ],
    "Backend Developer": [
      "Node.js",
      "Python",
      "Java",
      "C#",
      "Go",
      "Ruby",
      "PHP",
    ],
    "Full Stack Developer": [
      "React",
      "Node.js",
      "MongoDB",
      "PostgreSQL",
      "JavaScript",
      "TypeScript",
    ],
    "Data Scientist": [
      "Python",
      "Machine Learning",
      "TensorFlow",
      "PyTorch",
      "SQL",
      "Pandas",
    ],
    "DevOps Engineer": [
      "Docker",
      "Kubernetes",
      "AWS",
      "CI/CD",
      "Linux",
      "Jenkins",
    ],
    "Mobile Developer": [
      "React Native",
      "Flutter",
      "Swift",
      "Kotlin",
      "JavaScript",
    ],
    "QA Engineer": ["Selenium", "Jest", "Cypress", "Testing", "Automation"],
    "System Architect": [
      "System Design",
      "Scalability",
      "Microservices",
      "Cloud Architecture",
    ],
    "UI/UX Designer": ["Figma", "Adobe XD", "Prototyping", "User Research"],
    Other: [],
  };

  const handleJobSpecialityChange = (e) => {
    const speciality = e.target.value;
    setFormData({
      ...formData,
      jobSpeciality: speciality,
      techStacks: "", // Reset tech stacks when job changes
    });
  };

  const handleTechStackToggle = (tech) => {
    const stacks = formData.techStacks
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s);

    if (stacks.includes(tech)) {
      stacks.splice(stacks.indexOf(tech), 1);
    } else {
      stacks.push(tech);
    }

    setFormData({
      ...formData,
      techStacks: stacks.join(", "),
    });
  };

  const handleNumberChange = (e) => {
    const value = parseInt(e.target.value);
    if (value >= 1 && value <= 20) {
      setFormData({
        ...formData,
        numberOfQuestions: value,
      });
      setErrors({ ...errors, numberOfQuestions: "" });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.jobSpeciality) {
      newErrors.jobSpeciality = "Please enter a job speciality";
    }
    if (!formData.techStacks) {
      newErrors.techStacks = "Please select at least one technology";
    }
    if (formData.numberOfQuestions < 1 || formData.numberOfQuestions > 20) {
      newErrors.numberOfQuestions =
        "Number of questions must be between 1 and 20";
    }
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validateForm();

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      setError("");
      const techStacksArray = formData.techStacks
        .split(",")
        .map((s) => s.trim())
        .filter((s) => s);

      const response = await startInterview(
        formData.jobSpeciality,
        techStacksArray,
        formData.numberOfQuestions,
      );

      if (response.success) {
        onInterviewStart(response.data);
      } else {
        setError(response.message || "Failed to start interview");
      }
    } catch (err) {
      console.error("Interview start error:", err);
      setError(err.message || "An error occurred while starting the interview");
    }
  };

  const selectedTechStacks = formData.techStacks
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s);

  const suggestedTechs = techStackSuggestions[formData.jobSpeciality] || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-xl p-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Technical Interview
          </h1>
          <p className="text-gray-600 mb-8">
            Prepare for your interview by answering AI-generated questions based
            on your job role and tech stack.
          </p>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Job Speciality */}
            <div className="mb-8">
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Job Speciality *
              </label>
              <input
                list="job-speciality-options"
                value={formData.jobSpeciality}
                onChange={handleJobSpecialityChange}
                placeholder="Type a job speciality (e.g. UPSC, SSC, Full Stack Developer)"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <datalist id="job-speciality-options">
                {jobOptions.map((job) => (
                  <option key={job} value={job} />
                ))}
              </datalist>
              {errors.jobSpeciality && (
                <p className="text-red-500 text-sm mt-2">
                  {errors.jobSpeciality}
                </p>
              )}
            </div>

            {/* Tech Stacks */}
            {formData.jobSpeciality && (
              <div className="mb-8">
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Technologies / Tech Stack *
                </label>
                <div className="space-y-3">
                  {suggestedTechs.length > 0 && (
                    <div>
                      <p className="text-xs text-gray-600 mb-2">
                        Suggested technologies:
                      </p>
                      <div className="flex flex-wrap gap-2 mb-4">
                        {suggestedTechs.map((tech) => (
                          <button
                            key={tech}
                            type="button"
                            onClick={() => handleTechStackToggle(tech)}
                            className={`px-3 py-2 rounded-lg font-medium transition-colors ${
                              selectedTechStacks.includes(tech)
                                ? "bg-blue-500 text-white"
                                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                            }`}
                          >
                            {tech}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <p className="text-xs text-gray-600 mb-2">
                      Or add custom technologies:
                    </p>
                    <input
                      type="text"
                      placeholder="Enter technologies separated by comma (e.g., React, GraphQL, AWS)"
                      value={formData.techStacks}
                      onChange={(e) =>
                        setFormData({ ...formData, techStacks: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  {selectedTechStacks.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {selectedTechStacks.map((tech) => (
                        <span
                          key={tech}
                          className="inline-flex items-center gap-2 bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm"
                        >
                          {tech}
                          <button
                            type="button"
                            onClick={() => handleTechStackToggle(tech)}
                            className="hover:text-blue-600"
                          >
                            ✕
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                {errors.techStacks && (
                  <p className="text-red-500 text-sm mt-2">
                    {errors.techStacks}
                  </p>
                )}
              </div>
            )}

            {/* Number of Questions */}
            <div className="mb-8">
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                Number of Questions *
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="1"
                  max="20"
                  value={formData.numberOfQuestions}
                  onChange={handleNumberChange}
                  className="flex-1"
                />
                <div className="text-center">
                  <span className="text-2xl font-bold text-blue-600">
                    {formData.numberOfQuestions}
                  </span>
                  <p className="text-xs text-gray-500">questions</p>
                </div>
              </div>
              <p className="text-xs text-gray-600 mt-2">
                Tip: Start with 5-10 questions for a practice session
              </p>
              {errors.numberOfQuestions && (
                <p className="text-red-500 text-sm mt-2">
                  {errors.numberOfQuestions}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-3 rounded-lg transition-colors duration-200"
            >
              {loading ? "Generating Interview..." : "Start Interview"}
            </button>
          </form>

          <p className="text-xs text-gray-500 text-center mt-6">
            Note: This interview will be saved and you can review the results
            anytime.
          </p>
        </div>
      </div>
    </div>
  );
};

export default InterviewForm;
