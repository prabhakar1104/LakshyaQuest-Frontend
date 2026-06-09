import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../api/axios";
import toast from "react-hot-toast";
import TestResults from "./TestResults";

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

const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
};

const TestInterface = ({ questions: propsQuestions, topic: propsTopic, timePerQuestion: propsTimePerQuestion }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [topic, setTopic] = useState("");
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState("");
  const [weakAreas, setWeakAreas] = useState([]);
  const [syllabusId, setSyllabusId] = useState(null);
  const [originalTestId, setOriginalTestId] = useState(null);
  
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [reviewMarked, setReviewMarked] = useState({});
  const [visited, setVisited] = useState({ 0: true });

  const [totalTimeInSeconds, setTotalTimeInSeconds] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [timePerQuestion, setTimePerQuestion] = useState(1);
  const [timerStarted, setTimerStarted] = useState(false);

  const [loadingPlan, setLoadingPlan] = useState(false);
  const [studyPlan, setStudyPlan] = useState(null);
  const [planDays, setPlanDays] = useState(3);

  useEffect(() => {
    setSubmitted(false);
    setScore("");
    setWeakAreas([]);
    setAnswers({});
    setStudyPlan(null);
    setCurrentQuestionIndex(0);
    setReviewMarked({});
    setVisited({ 0: true });

    if (location.state?.originalTestId) {
      setOriginalTestId(location.state.originalTestId);
    } else {
      setOriginalTestId(null);
    }

    if (propsQuestions && propsQuestions.length > 0) {
      setQuestions(propsQuestions);
      setTopic(propsTopic || "AI Generated Test");
    } else if (
      location.state?.questions &&
      location.state.questions.length > 0
    ) {
      setQuestions(location.state.questions);
      setTopic(location.state.topic || "Syllabus-based Test");
      setSyllabusId(location.state.syllabusId || null);
    } else {
      toast.error("No questions found. Please generate a test first.");
    }

    const timeQ = location.state?.timePerQuestion || propsTimePerQuestion || 1;
    const qCount = location.state?.questions?.length || propsQuestions?.length || 0;
    const totalSecs = parseInt(timeQ) * qCount * 60;
    
    setTimePerQuestion(parseInt(timeQ));
    setTotalTimeInSeconds(totalSecs);
    setRemainingSeconds(totalSecs);
    setTimerStarted(true);
  }, [propsQuestions, propsTopic, location.state, propsTimePerQuestion]);

  useEffect(() => {
    setVisited((prev) => ({ ...prev, [currentQuestionIndex]: true }));
  }, [currentQuestionIndex]);

  useEffect(() => {
    if (!timerStarted || submitted || remainingSeconds <= 0) return;
    const timer = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          toast.error("Time's up! Test auto-submitted.");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [timerStarted, submitted, remainingSeconds]);

  useEffect(() => {
    if (remainingSeconds === 0 && timerStarted && !submitted && questions.length > 0) {
      submitTestAutomatically();
    }
  }, [remainingSeconds]);

  const handleOptionChange = (qIndex, optionLetter) => {
    setAnswers({ ...answers, [qIndex]: optionLetter });
  };

  const handleClearResponse = () => {
    const newAnswers = { ...answers };
    delete newAnswers[currentQuestionIndex];
    setAnswers(newAnswers);
  };

  const handleSaveAndNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handleMarkForReviewAndNext = () => {
    setReviewMarked({ ...reviewMarked, [currentQuestionIndex]: true });
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const getAuthToken = async () => {
    if (!window.Clerk) return null;
    try {
      if (typeof window.Clerk.session?.getToken === "function") {
        return await window.Clerk.session.getToken();
      }
      if (typeof window.Clerk?.getToken === "function") {
        return await window.Clerk.getToken();
      }
    } catch (error) {
      console.error("Failed to get Clerk token for submit:", error);
    }
    return null;
  };

  const buildPayloadAndEvaluate = () => {
    let correct = 0;
    let tempWeakAreas = [];
    let topicWiseScore = {};
    let questionsWithAnswers = [];

    questions.forEach((q, index) => {
      const userAnswer = answers[index];
      const normalizedUserAnswer = getCanonicalAnswer(userAnswer, q.options);
      const normalizedCorrectAnswer = getCanonicalAnswer(q.correctAnswer, q.options);
      const isCorrect = isAnswerCorrect(normalizedUserAnswer, normalizedCorrectAnswer, q.options);
      const qTopic = q.topic || "General";

      if (!topicWiseScore[qTopic]) {
        topicWiseScore[qTopic] = { attempted: 0, correct: 0 };
      }
      topicWiseScore[qTopic].attempted++;

      if (isCorrect) {
        correct++;
        topicWiseScore[qTopic].correct++;
      } else {
        tempWeakAreas.push(q.questionText.substring(0, 50) + "...");
      }

      questionsWithAnswers.push({
        questionText: q.questionText,
        options: q.options,
        correctAnswer: q.correctAnswer,
        userAnswer: userAnswer,
        isCorrect: isCorrect,
        topic: qTopic,
        difficulty: q.difficulty || "Medium",
      });
    });

    setScore(`${correct}/${questions.length}`);
    setWeakAreas(tempWeakAreas);
    
    return { correct, tempWeakAreas, topicWiseScore, questionsWithAnswers };
  };

  const submitTestAutomatically = async () => {
    const { correct, tempWeakAreas, topicWiseScore, questionsWithAnswers } = buildPayloadAndEvaluate();
    setSubmitted(true);

    try {
      const payload = {
        topic: topic || "AI Generated Test",
        totalQuestions: questions.length,
        correctAnswers: correct,
        weakTopics: tempWeakAreas,
        questionsWithAnswers: questionsWithAnswers,
        syllabusId: syllabusId || null,
        generatedFrom: syllabusId ? "syllabus-pdf" : "text-input",
        examTypeUsed: location.state?.examType || null,
        topicsSelected: location.state?.topicsSelected || [],
        topicWiseScore: topicWiseScore,
        timePerQuestion: timePerQuestion,
        totalTimeAllocated: totalTimeInSeconds,
        actualTimeTaken: totalTimeInSeconds,
      };

      const token = await getAuthToken();
      const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};

      let response;
      if (originalTestId) {
        response = await api.put(`/test/${originalTestId}`, payload, config);
      } else {
        response = await api.post("/test/submit", payload, config);
      }
      localStorage.setItem("lastTestId", response.data.data._id);
    } catch (error) {
      console.error("Test auto-submit failed:", error);
    }
  };

  const handleSubmit = async () => {
    if (!window.confirm("Are you sure you want to submit the test?")) return;
    
    const { correct, tempWeakAreas, topicWiseScore, questionsWithAnswers } = buildPayloadAndEvaluate();
    setSubmitted(true);
    const loadingToast = toast.loading("Saving your score...");

    try {
      const payload = {
        topic: topic || "AI Generated Test",
        totalQuestions: questions.length,
        correctAnswers: correct,
        weakTopics: tempWeakAreas,
        questionsWithAnswers: questionsWithAnswers,
        syllabusId: syllabusId || null,
        generatedFrom: syllabusId ? "syllabus-pdf" : "text-input",
        examTypeUsed: location.state?.examType || null,
        topicsSelected: location.state?.topicsSelected || [],
        topicWiseScore: topicWiseScore,
        timePerQuestion: timePerQuestion,
        totalTimeAllocated: totalTimeInSeconds,
        actualTimeTaken: totalTimeInSeconds - remainingSeconds,
      };

      const token = await getAuthToken();
      const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};

      let response;
      if (originalTestId) {
        response = await api.put(`/test/${originalTestId}`, payload, config);
        toast.success("Test Updated Successfully!", { id: loadingToast });
      } else {
        response = await api.post("/test/submit", payload, config);
        toast.success("Score Saved Successfully!", { id: loadingToast });
      }
      localStorage.setItem("lastTestId", response.data.data._id);
    } catch (error) {
      toast.error(`Failed to save test history`, { id: loadingToast });
    }
  };

  const handleGeneratePlan = async () => {
    if (weakAreas.length === 0) {
      toast.success("Perfect score! No weak areas to recover.");
      return;
    }
    setLoadingPlan(true);
    const loadingToast = toast.loading(`Generating your ${planDays}-Day AI Strategy...`);
    try {
      const res = await api.post("/study-plan/generate", {
        topic: topic || "Mixed Topic",
        weakAreas: weakAreas,
        days: Number(planDays),
      });
      setStudyPlan(res.data.data.plan);
      toast.success("Study Plan Generated!", { id: loadingToast });
    } catch (error) {
      toast.error("Plan generation failed.", { id: loadingToast });
    }
    setLoadingPlan(false);
  };

  const getPaletteStatus = (index) => {
    const isAnswered = !!answers[index];
    const isReviewed = reviewMarked[index];
    const isVisited = visited[index];

    if (isReviewed && isAnswered) return "bg-[#9333EA] text-white";
    if (isReviewed) return "bg-[#9333EA] text-white";
    if (isAnswered) return "bg-[#16A34A] text-white";
    if (isVisited) return "bg-[#DC2626] text-white";
    return "bg-[#F8FAFC] text-slate-700 border border-[#E2E8F0]";
  };

  const getCounts = () => {
    let answered = 0, notAnswered = 0, review = 0, reviewAns = 0, notVisited = 0;
    questions.forEach((_, i) => {
      const ans = !!answers[i];
      const rev = reviewMarked[i];
      const vis = visited[i];
      if (rev && ans) reviewAns++;
      else if (rev) review++;
      else if (ans) answered++;
      else if (vis) notAnswered++;
      else notVisited++;
    });
    return { answered, notAnswered, review, reviewAns, notVisited };
  };

  if (questions.length === 0) {
    return <div className="h-screen w-screen flex items-center justify-center bg-[#F8FAFC]">Loading...</div>;
  }

  const counts = getCounts();

  return (
    <div className="h-screen w-screen overflow-hidden bg-[#F8FAFC] flex flex-col font-sans select-none text-slate-800">
      {!submitted ? (
        <>
          {/* HEADER */}
          <header className="h-[60px] bg-white border-b border-[#E2E8F0] px-6 flex items-center justify-between shrink-0 box-border">
            <div className="flex flex-col">
              <h1 className="text-[18px] font-bold text-slate-900 leading-tight uppercase tracking-wide">
                {topic}
              </h1>
            </div>
            <div className="flex items-center gap-6">
              <div className="text-right">
                <span className="text-sm font-semibold text-slate-500 block">Time Left</span>
                <span className={`text-[20px] font-mono font-bold leading-none ${remainingSeconds <= 300 ? "text-[#DC2626]" : "text-slate-900"}`}>
                  {formatTime(remainingSeconds)}
                </span>
              </div>
            </div>
          </header>

          {/* MAIN CONTENT AREA */}
          <main className="flex-1 flex overflow-hidden">
            
            {/* LEFT PANEL (75%) */}
            <div className="w-3/4 flex flex-col border-r border-[#E2E8F0] bg-white">
              
              {/* Question Header */}
              <div className="h-[40px] bg-[#F8FAFC] border-b border-[#E2E8F0] px-6 flex items-center justify-between shrink-0">
                <span className="font-bold text-[16px] text-slate-800">
                  Question No. {currentQuestionIndex + 1}
                </span>
                <span className="text-sm text-slate-500 font-medium">
                  Marks: +1, -0
                </span>
              </div>

              {/* Question Area */}
              <div className="flex-1 overflow-y-auto px-8 py-6">
                <div className="text-[18px] font-medium leading-relaxed text-slate-900 mb-8 whitespace-pre-wrap">
                  {questions[currentQuestionIndex].questionText}
                </div>

                <div className="flex flex-col gap-0">
                  {questions[currentQuestionIndex].options.map((opt, i) => {
                    const optionLetter = getOptionLabel(opt, i);
                    const isSelected = answers[currentQuestionIndex] === optionLetter;
                    return (
                      <label
                        key={i}
                        className={`flex items-start cursor-pointer py-3 px-2 border border-transparent hover:bg-slate-50 transition-colors ${isSelected ? 'bg-blue-50/50' : ''}`}
                      >
                        <input
                          type="radio"
                          name={`q-${currentQuestionIndex}`}
                          value={optionLetter}
                          checked={isSelected}
                          onChange={() => handleOptionChange(currentQuestionIndex, optionLetter)}
                          className="mt-1 w-4 h-4 text-[#2563EB] border-slate-400 focus:ring-[#2563EB] cursor-pointer"
                        />
                        <span className="ml-3 text-[16px] text-slate-800 leading-snug pt-[1px]">
                          {normalizeOptionText(opt)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Action Buttons Footer */}
              <div className="h-[64px] border-t border-[#E2E8F0] bg-white px-6 flex justify-between items-center shrink-0">
                <div className="flex gap-3">
                  <button
                    onClick={handleMarkForReviewAndNext}
                    className="px-4 py-2 bg-white border border-[#E2E8F0] text-slate-700 text-sm font-semibold rounded hover:bg-slate-50"
                  >
                    Mark for Review & Next
                  </button>
                  <button
                    onClick={handleClearResponse}
                    className="px-4 py-2 bg-white border border-[#E2E8F0] text-slate-700 text-sm font-semibold rounded hover:bg-slate-50"
                  >
                    Clear Response
                  </button>
                  <button
                    onClick={handlePreviousQuestion}
                    disabled={currentQuestionIndex === 0}
                    className="px-4 py-2 bg-white border border-[#E2E8F0] text-slate-700 text-sm font-semibold rounded hover:bg-slate-50 disabled:opacity-50"
                  >
                    Previous
                  </button>
                </div>
                <button
                  onClick={handleSaveAndNext}
                  className="px-8 py-2 bg-[#2563EB] text-white text-sm font-semibold rounded hover:bg-blue-700 transition-colors"
                >
                  Save & Next
                </button>
              </div>
            </div>

            {/* RIGHT PANEL (25%) - FIXED VERSION */}
            <div className="w-1/4 flex flex-col bg-[#F8FAFC]">
              
              {/* Palette Header - Topic Name */}
              <div className="h-[40px] bg-[#2563EB] px-4 flex items-center shrink-0">
                <span className="font-bold text-[14px] text-white uppercase truncate">
                  {topic}
                </span>
              </div>

              {/* Palette Legend - Status Indicators */}
              <div className="p-4 border-b border-[#E2E8F0] bg-white shrink-0">
                <span className="text-sm font-bold text-slate-800 block mb-3">Question Status</span>
                <div className="grid grid-cols-2 gap-y-3 gap-x-2 text-[12px] font-medium text-slate-700">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 flex items-center justify-center bg-[#16A34A] text-white rounded-sm text-[11px] font-bold">
                      {counts.answered}
                    </div>
                    <span>Answered</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 flex items-center justify-center bg-[#DC2626] text-white rounded-sm text-[11px] font-bold">
                      {counts.notAnswered}
                    </div>
                    <span>Not Answered</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 flex items-center justify-center bg-[#F8FAFC] border border-[#E2E8F0] text-slate-700 rounded-sm text-[11px] font-bold">
                      {counts.notVisited}
                    </div>
                    <span>Not Visited</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 flex items-center justify-center bg-[#9333EA] text-white rounded-sm text-[11px] font-bold">
                      {counts.review}
                    </div>
                    <span>Marked for Review</span>
                  </div>
                </div>
              </div>

              {/* Palette Grid Header */}
              <div className="px-4 pt-3 pb-1 shrink-0">
                <span className="text-sm font-bold text-slate-800">Question Palette</span>
              </div>

              {/* Palette Grid */}
              <div className="flex-1 overflow-y-auto px-4 pb-4 custom-scrollbar">
                <div className="grid grid-cols-4 gap-2 lg:grid-cols-5">
                  {questions.map((_, index) => {
                    const isCurrent = currentQuestionIndex === index;
                    return (
                      <button
                        key={index}
                        onClick={() => setCurrentQuestionIndex(index)}
                        className={`w-[40px] h-[36px] flex items-center justify-center text-[13px] font-semibold rounded-sm transition-all
                          ${getPaletteStatus(index)}
                          ${isCurrent ? "ring-2 ring-offset-1 ring-[#2563EB]" : ""}
                        `}
                      >
                        {index + 1}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Submit Button Section */}
              <div className="p-4 border-t border-[#E2E8F0] bg-white shrink-0">
                <button
                  onClick={handleSubmit}
                  className="w-full py-3 bg-[#16A34A] text-white text-[16px] font-bold rounded hover:bg-green-700 transition-colors uppercase tracking-wide"
                >
                  Submit Exam
                </button>
              </div>
            </div>

          </main>
        </>
      ) : (
        <div className="h-screen overflow-y-auto">
          <TestResults
            score={score}
            questions={questions}
            answers={answers}
            weakAreas={weakAreas}
            onGeneratePlan={handleGeneratePlan}
            loadingPlan={loadingPlan}
            planDays={planDays}
            onPlanDaysChange={setPlanDays}
            studyPlan={studyPlan}
            topic={topic}
          />
        </div>
      )}
    </div>
  );
};

export default TestInterface;