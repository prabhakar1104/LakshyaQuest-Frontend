import { useState } from "react";
import toast from "react-hot-toast";

const extractOptionLetter = (option) => {
  if (!option) return "";
  const match = option.match(/^\s*([A-Za-z])(?=\s|[\)\.\-:]|$)/);
  return match ? match[1].toUpperCase() : "";
};

const normalizeOptionText = (option) => {
  if (!option) return "";
  const match = option.match(/^\s*[A-Za-z]\s*[\)\.\-:\s]\s*(.*)$/);
  return match ? match[1].trim() : option.trim();
};

const getOptionLabel = (option, index) => {
  const explicit = extractOptionLetter(option);
  return explicit || String.fromCharCode(65 + index);
};

const getOptionByLetter = (letter, options = []) => {
  const explicitMatch = options.find(
    (opt) => extractOptionLetter(opt) === letter,
  );
  if (explicitMatch) return explicitMatch;
  const index = letter.charCodeAt(0) - 65;
  return options[index];
};

const getCanonicalAnswer = (answer, options = []) => {
  if (answer === undefined || answer === null) return { letter: "", text: "" };
  const trimmed = answer.toString().trim();
  const lower = trimmed.toLowerCase();
  const letter = extractOptionLetter(trimmed);

  if (letter) {
    const matchingOption = getOptionByLetter(letter, options);
    if (matchingOption) {
      return {
        letter,
        text: normalizeOptionText(matchingOption).toLowerCase(),
      };
    }
    const index = letter.charCodeAt(0) - 65;
    if (index >= 0 && index < options.length) {
      return {
        letter,
        text: normalizeOptionText(options[index]).toLowerCase(),
      };
    }
  }

  for (let idx = 0; idx < options.length; idx++) {
    const opt = options[idx];
    if (!opt) continue;
    const optionText = normalizeOptionText(opt).toLowerCase();
    if (opt.trim().toLowerCase() === lower || optionText === lower) {
      return {
        letter: getOptionLabel(opt, idx),
        text: optionText,
      };
    }
  }

  return {
    letter: letter || "",
    text: trimmed.toLowerCase(),
  };
};

const isAnswerCorrect = (user, correct, options = []) => {
  if (!user || !correct) return false;
  if (user.letter && correct.letter && user.letter === correct.letter)
    return true;
  if (user.text && correct.text && user.text === correct.text) return true;

  const getTextFromLetter = (letter) => {
    const match = getOptionByLetter(letter, options);
    return match ? normalizeOptionText(match).toLowerCase() : "";
  };

  if (user.letter && correct.text) {
    return getTextFromLetter(user.letter) === correct.text;
  }
  if (correct.letter && user.text) {
    return getTextFromLetter(correct.letter) === user.text;
  }

  return false;
};

const getAnswerDisplayText = (canonical, options = []) => {
  if (!canonical) return "";
  if (canonical.letter) {
    const match = getOptionByLetter(canonical.letter, options);
    if (match) {
      const letter = extractOptionLetter(match) || canonical.letter;
      return `${letter}. ${normalizeOptionText(match)}`;
    }
    return `${canonical.letter}. ${canonical.text}`;
  }
  return canonical.text || "";
};

const TestResults = ({
  score,
  questions,
  answers,
  weakAreas,
  onGeneratePlan,
  loadingPlan,
  planDays,
  onPlanDaysChange,
  studyPlan,
  topic,
}) => {
  const [expandedQuestion, setExpandedQuestion] = useState(null);

  const totalQuestions = questions.length;
  const correctAnswers = parseInt(score.split("/")[0]);
  const accuracy = Math.round((correctAnswers / totalQuestions) * 100);
  const wrongAnswers = totalQuestions - correctAnswers;

  const toggleQuestion = (index) => {
    setExpandedQuestion(expandedQuestion === index ? null : index);
  };

  // Calculate performance metrics
  const getPerformanceLevel = () => {
    if (accuracy >= 90) return { label: "Excellent", color: "emerald", icon: "🏆" };
    if (accuracy >= 75) return { label: "Good", color: "blue", icon: "👍" };
    if (accuracy >= 60) return { label: "Satisfactory", color: "yellow", icon: "📈" };
    if (accuracy >= 40) return { label: "Needs Improvement", color: "orange", icon: "⚠️" };
    return { label: "Requires Attention", color: "red", icon: "🎯" };
  };

  const performance = getPerformanceLevel();

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header Section */}
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-8">
        <div className={`bg-gradient-to-r from-${performance.color}-500 to-${performance.color}-600 px-8 py-6`}>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold text-white mb-2">Test Results</h2>
              <p className="text-white/90 text-sm">{topic}</p>
            </div>
            <div className="text-right">
              <div className="text-white/90 text-sm mb-1">Performance</div>
              <div className="text-white text-2xl font-bold">{performance.label}</div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 p-8 bg-gray-50">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-gray-500 text-sm font-medium">Total Score</span>
              <span className="text-2xl"></span>
            </div>
            <div className="text-3xl font-bold text-gray-800">{score}</div>
            <div className="text-sm text-gray-500 mt-2">out of {totalQuestions} questions</div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-gray-500 text-sm font-medium">Accuracy</span>
              <span className="text-2xl"></span>
            </div>
            <div className="text-3xl font-bold text-green-600">{accuracy}%</div>
            <div className="text-sm text-gray-500 mt-2">correct answers</div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-gray-500 text-sm font-medium">Correct</span>
              <span className="text-2xl"></span>
            </div>
            <div className="text-3xl font-bold text-emerald-600">{correctAnswers}</div>
            <div className="text-sm text-gray-500 mt-2">questions</div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-gray-500 text-sm font-medium">Incorrect</span>
              <span className="text-2xl"></span>
            </div>
            <div className="text-3xl font-bold text-red-600">{wrongAnswers}</div>
            <div className="text-sm text-gray-500 mt-2">need review</div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="px-8 pb-8">
          <div className="flex justify-between items-center mb-3">
            <span className="font-semibold text-gray-700">Overall Performance</span>
            <span className="text-sm font-bold text-gray-600">{accuracy}%</span>
          </div>
          <div className="relative w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div
              className={`absolute top-0 left-0 h-full rounded-full transition-all duration-1000 bg-gradient-to-r ${
                accuracy >= 80
                  ? "from-emerald-500 to-green-500"
                  : accuracy >= 60
                  ? "from-blue-500 to-cyan-500"
                  : accuracy >= 40
                  ? "from-yellow-500 to-orange-500"
                  : "from-red-500 to-pink-500"
              }`}
              style={{ width: `${accuracy}%` }}
            />
          </div>
        </div>
      </div>

      {/* Detailed Review Section */}
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-8">
        <div className="border-b border-gray-200 px-8 py-6 bg-gray-50">
          <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
            <span>📋</span> Question Analysis
            <span className="text-sm font-normal text-gray-500 ml-2">
              ({totalQuestions} questions)
            </span>
          </h3>
        </div>

        <div className="divide-y divide-gray-100">
          {questions.map((q, index) => {
            const userAnswer = answers[index];
            const normalizedUserAnswer = getCanonicalAnswer(
              userAnswer,
              q.options,
            );
            const normalizedCorrectAnswer = getCanonicalAnswer(
              q.correctAnswer,
              q.options,
            );
            const isCorrect = isAnswerCorrect(
              normalizedUserAnswer,
              normalizedCorrectAnswer,
              q.options,
            );

            return (
              <div key={index} className="transition-all duration-200">
                {/* Question Header */}
                <button
                  onClick={() => toggleQuestion(index)}
                  className="w-full px-8 py-5 text-left hover:bg-gray-50 transition-colors flex items-start gap-4"
                >
                  <div className="flex-shrink-0 mt-1">
                    {isCorrect ? (
                      <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
                        <span className="text-emerald-600 text-sm font-bold">✓</span>
                      </div>
                    ) : (
                      <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                        <span className="text-red-600 text-sm font-bold">✗</span>
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-semibold text-gray-800">
                        Question {index + 1}
                      </span>
                      {q.topic && (
                        <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                          {q.topic}
                        </span>
                      )}
                      {q.difficulty && (
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          q.difficulty === "Easy" ? "bg-green-100 text-green-700" :
                          q.difficulty === "Hard" ? "bg-red-100 text-red-700" :
                          "bg-yellow-100 text-yellow-700"
                        }`}>
                          {q.difficulty}
                        </span>
                      )}
                    </div>
                    <p className="text-gray-800 leading-relaxed">
                      {q.questionText}
                    </p>
                  </div>
                  <div className="flex-shrink-0 text-gray-400">
                    {expandedQuestion === index ? "▲" : "▼"}
                  </div>
                </button>

                {/* Question Details (Expanded) */}
                {expandedQuestion === index && (
                  <div className="bg-gray-50 px-8 py-6 border-t border-gray-100">
                    <div className="space-y-6">
                      {/* Options */}
                      <div>
                        <h4 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                          <span className="w-1 h-4 bg-blue-500 rounded-full"></span>
                          Answer Options
                        </h4>
                        <div className="grid gap-3">
                          {q.options.map((opt, i) => {
                            const optionLetter = getOptionLabel(opt, i);
                            const optionText = normalizeOptionText(opt);
                            const optionCanonical = getCanonicalAnswer(
                              opt,
                              q.options,
                            );
                            const isUserOption = isAnswerCorrect(
                              optionCanonical,
                              normalizedUserAnswer,
                              q.options,
                            );
                            const isCorrectOption = isAnswerCorrect(
                              optionCanonical,
                              normalizedCorrectAnswer,
                              q.options,
                            );

                            let bgColor = "bg-white";
                            let borderColor = "border-gray-200";
                            let badge = null;

                            if (isCorrectOption) {
                              bgColor = "bg-emerald-50";
                              borderColor = "border-emerald-300";
                              badge = <span className="ml-auto text-emerald-600 text-sm font-semibold">✓ Correct Answer</span>;
                            } else if (isUserOption && !isCorrectOption) {
                              bgColor = "bg-red-50";
                              borderColor = "border-red-300";
                              badge = <span className="ml-auto text-red-600 text-sm font-semibold">✗ Your Selection</span>;
                            }

                            return (
                              <div
                                key={i}
                                className={`${bgColor} border-2 ${borderColor} rounded-lg p-4 transition-all`}
                              >
                                <div className="flex items-center gap-3">
                                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                                    isCorrectOption ? "bg-emerald-500 text-white" :
                                    isUserOption && !isCorrectOption ? "bg-red-500 text-white" :
                                    "bg-gray-100 text-gray-600"
                                  }`}>
                                    {optionLetter}
                                  </div>
                                  <div className="flex-1 text-gray-700">
                                    {optionText}
                                  </div>
                                  {badge}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Answer Comparison */}
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="bg-white rounded-lg p-4 border border-gray-200">
                          <p className="text-sm font-semibold text-gray-500 mb-2">Your Answer</p>
                          <p className="text-lg font-bold text-gray-800">
                            {getAnswerDisplayText(normalizedUserAnswer, q.options) || "Not answered"}
                          </p>
                        </div>
                        <div className="bg-white rounded-lg p-4 border border-gray-200">
                          <p className="text-sm font-semibold text-gray-500 mb-2">Correct Answer</p>
                          <p className="text-lg font-bold text-emerald-600">
                            {getAnswerDisplayText(normalizedCorrectAnswer, q.options)}
                          </p>
                        </div>
                      </div>

                      {/* Tip for wrong answers */}
                      {!isCorrect && (
                        <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                          <div className="flex gap-3">
                            <span className="text-blue-600 text-xl">💡</span>
                            <div>
                              <p className="font-semibold text-blue-800 mb-1">Study Tip</p>
                              <p className="text-sm text-blue-700">
                                Review this concept carefully. The correct answer is{" "}
                                <strong>
                                  {getAnswerDisplayText(normalizedCorrectAnswer, q.options)}
                                </strong>
                                . Focus on understanding why this is the right choice.
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Weak Areas Section */}
      {weakAreas.length > 0 && (
        <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-2xl p-6 mb-8 border border-orange-200">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-2xl"></span>
            </div>
            <div className="flex-1">
              <h4 className="font-bold text-orange-800 text-lg mb-3">Areas Needing Improvement</h4>
              <div className="flex flex-wrap gap-2">
                {weakAreas.map((area, idx) => (
                  <span key={idx} className="px-3 py-1.5 bg-white rounded-full text-sm text-orange-700 border border-orange-200">
                    {area}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Study Plan Section */}
      {!studyPlan ? (
        <div className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-2xl p-8 border border-purple-200">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-100 rounded-full mb-4">
              <span className="text-3xl"></span>
            </div>
            <h4 className="text-2xl font-bold text-purple-800 mb-3">
              Personalized Recovery Plan
            </h4>
            {weakAreas.length > 0 ? (
              <>
                <p className="text-gray-600 mb-6 max-w-md mx-auto">
                  Create an AI-powered study strategy to master your weak topics
                </p>
                <div className="flex items-center justify-center gap-4 mb-6">
                  <div className="bg-white rounded-lg p-3 shadow-sm">
                    <label className="text-sm text-gray-600 block mb-1">Duration</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="1"
                        max="30"
                        value={planDays}
                        onChange={(e) => onPlanDaysChange(e.target.value)}
                        className="w-20 px-3 py-2 border border-gray-300 rounded-lg text-center text-lg font-bold focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                      <span className="font-semibold text-gray-700">days</span>
                    </div>
                  </div>
                </div>
              </>
            ) : null}

            <button
              onClick={onGeneratePlan}
              disabled={loadingPlan || weakAreas.length === 0}
              className={`px-8 py-3 rounded-xl font-semibold transition-all shadow-lg ${
                weakAreas.length === 0
                  ? "bg-gray-300 cursor-not-allowed text-gray-500"
                  : "bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white transform hover:scale-105"
              }`}
            >
              {loadingPlan ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Generating Strategy...
                </span>
              ) : weakAreas.length === 0
                ? "🎉 Perfect Score!"
                : `Generate ${planDays}-Day Recovery Plan`}
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-2xl p-8 border border-purple-200">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center">
              <span className="text-2xl"></span>
            </div>
            <div>
              <h3 className="text-2xl font-bold text-purple-800">Your AI Study Strategy</h3>
              <p className="text-purple-600 text-sm">Personalized learning path generated just for you</p>
            </div>
          </div>
          <div className="grid gap-4">
            {Object.keys(studyPlan).map((day, index) => (
              <div
                key={index}
                className="bg-white rounded-xl p-5 shadow-sm border-l-4 border-purple-500 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center text-purple-600 font-bold">
                    {index + 1}
                  </div>
                  <h4 className="font-bold text-lg text-gray-800">{day}</h4>
                </div>
                <p className="text-gray-700 leading-relaxed ml-11">
                  {studyPlan[day]}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default TestResults;