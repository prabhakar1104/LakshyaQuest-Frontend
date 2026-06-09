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
      setTopic(propsTopic || "Assessment");
    } else if (
      location.state?.questions &&
      location.state.questions.length > 0
    ) {
      setQuestions(location.state.questions);
      setTopic(location.state.topic || "Assessment");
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
        topic: topic || "Assessment",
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
        topic: topic || "Assessment",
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

    if (isReviewed && isAnswered) return "bg-[#5c2e91] text-white border-transparent"; 
    if (isReviewed) return "bg-[#e28743] text-white border-transparent"; 
    if (isAnswered) return "bg-[#5cb85c] text-white border-transparent"; 
    if (isVisited) return "bg-[#d9534f] text-white border-transparent"; 
    return "bg-white text-gray-700 border border-gray-300"; 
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
    return <div className="fixed inset-0 flex items-center justify-center bg-gray-100">Loading...</div>;
  }

  const counts = getCounts();

  return (
    // 'fixed inset-0' is the magic class here. It pins the container to the 4 corners of the browser.
    <div className="fixed inset-0 overflow-hidden bg-white flex flex-col font-sans select-none text-gray-800 text-sm">
      {!submitted ? (
        <>
          {/* Top Navbar */}
          <header className="h-10 bg-[#333333] px-4 flex items-center shrink-0 text-white min-w-0">
            <h1 className="font-semibold tracking-wide truncate w-full" title={topic}>{topic}</h1>
          </header>

          {/* Section Bar */}
          <div className="h-10 bg-[#1483c6] px-4 flex items-center justify-between shrink-0 text-white shadow-sm">
            <div className="flex gap-2">
              <span className="bg-[#0b5c8c] px-3 py-1 rounded-sm font-medium">Business 4.0</span>
            </div>
            <div className="font-semibold shrink-0">
              Time Left : <span className="font-bold ml-1">{formatTime(remainingSeconds)}</span>
            </div>
          </div>

          {/* MAIN CONTENT ROW */}
          <main className="flex-1 flex overflow-hidden min-h-0 w-full">
            
            {/* LEFT PANEL: Questions & Actions */}
            <div className="flex-1 flex flex-col border-r border-gray-300 bg-white min-w-0 overflow-hidden">
              
              {/* Question Info Bar */}
              <div className="h-8 border-b border-gray-200 px-4 flex items-center justify-between shrink-0 text-xs text-gray-600 bg-gray-50">
                <span className="font-bold text-gray-800 text-sm shrink-0">Question No. {currentQuestionIndex + 1}</span>
                <span className="shrink-0 hidden sm:inline">Marks for correct answer: <span className="text-green-600">1</span> | Negative Marks: <span className="text-red-500">0</span></span>
              </div>

              {/* Scrollable Question Content */}
              <div className="flex-1 overflow-y-auto overflow-x-hidden p-6 min-h-0">
                <div className="text-base text-gray-900 mb-6 font-medium whitespace-pre-wrap">
                  {questions[currentQuestionIndex].questionText}
                </div>

                <div className="flex flex-col gap-3 pl-2">
                  {questions[currentQuestionIndex].options.map((opt, i) => {
                    const optionLetter = getOptionLabel(opt, i);
                    const isSelected = answers[currentQuestionIndex] === optionLetter;
                    return (
                      <label key={i} className="flex items-start cursor-pointer group">
                        <input
                          type="radio"
                          name={`q-${currentQuestionIndex}`}
                          value={optionLetter}
                          checked={isSelected}
                          onChange={() => handleOptionChange(currentQuestionIndex, optionLetter)}
                          className="mt-1 w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 focus:ring-blue-500 cursor-pointer shrink-0"
                        />
                        <span className="ml-3 text-sm text-gray-700 group-hover:text-black">
                          {normalizeOptionText(opt)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Footer Actions */}
              <div className="h-14 border-t border-gray-300 bg-gray-50 px-4 flex items-center justify-between shrink-0 overflow-x-auto">
                <div className="flex gap-2 shrink-0">
                  <button onClick={handleMarkForReviewAndNext} className="px-4 py-1.5 bg-white border border-gray-300 text-gray-700 hover:bg-gray-100 rounded-sm shadow-sm transition-colors whitespace-nowrap">
                    Mark for Review & Next
                  </button>
                  <button onClick={handleClearResponse} className="px-4 py-1.5 bg-white border border-gray-300 text-gray-700 hover:bg-gray-100 rounded-sm shadow-sm transition-colors whitespace-nowrap">
                    Clear Response
                  </button>
                </div>
                <div className="flex gap-2 shrink-0 ml-4">
                  <button onClick={handlePreviousQuestion} disabled={currentQuestionIndex === 0} className="px-6 py-1.5 bg-white border border-gray-300 text-gray-700 hover:bg-gray-100 rounded-sm shadow-sm transition-colors disabled:opacity-50 whitespace-nowrap">
                    Previous
                  </button>
                  <button onClick={handleSaveAndNext} className="px-6 py-1.5 bg-[#1483c6] text-white hover:bg-[#0f6a9e] rounded-sm shadow-sm transition-colors font-medium whitespace-nowrap">
                    Save & Next
                  </button>
                </div>
              </div>
            </div>

            {/* RIGHT PANEL: Palette & Submit */}
            <div className="w-[300px] flex flex-col bg-[#e9ecef] shrink-0 overflow-hidden hidden md:flex">
              
              {/* Profile Box */}
              <div className="p-3 border-b border-gray-300 bg-white shrink-0 flex items-center gap-3">
                <div className="w-10 h-10 bg-gray-200 rounded-sm shrink-0 border border-gray-300"></div>
                <span className="font-semibold text-gray-800 truncate">Candidate Info</span>
              </div>

              {/* Legend Box */}
              <div className="p-3 border-b border-gray-300 bg-[#f8f9fa] shrink-0 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex items-center gap-2"><span className="w-6 h-6 rounded-t-full bg-[#5cb85c] text-white flex items-center justify-center font-bold shrink-0">{counts.answered}</span> Answered</div>
                  <div className="flex items-center gap-2"><span className="w-6 h-6 rounded-b-full bg-[#d9534f] text-white flex items-center justify-center font-bold shrink-0">{counts.notAnswered}</span> Not Answered</div>
                  <div className="flex items-center gap-2"><span className="w-6 h-6 bg-white border border-gray-300 text-gray-700 flex items-center justify-center font-bold shrink-0">{counts.notVisited}</span> Not Visited</div>
                  <div className="flex items-center gap-2"><span className="w-6 h-6 rounded-full bg-[#e28743] text-white flex items-center justify-center font-bold shrink-0">{counts.review}</span> Marked for Review</div>
                </div>
              </div>

              {/* Palette Label */}
              <div className="h-8 bg-[#1483c6] text-white flex items-center px-3 font-semibold shrink-0">
                Business 4.0
              </div>
              <div className="px-3 py-2 text-xs font-semibold text-gray-700 shrink-0">
                Choose a Question
              </div>

              {/* Scrollable Palette Grid */}
              <div className="flex-1 overflow-y-auto px-3 pb-3 min-h-0">
                <div className="grid grid-cols-4 gap-2">
                  {questions.map((_, index) => {
                    const isCurrent = currentQuestionIndex === index;
                    return (
                      <button
                        key={index}
                        onClick={() => setCurrentQuestionIndex(index)}
                        className={`w-10 h-10 flex items-center justify-center font-bold shadow-sm transition-all
                          ${getPaletteStatus(index)}
                          ${isCurrent ? "ring-2 ring-black border-transparent" : ""}
                        `}
                        style={{ clipPath: "polygon(10% 0, 90% 0, 100% 10%, 100% 90%, 90% 100%, 10% 100%, 0 90%, 0 10%)" }}
                      >
                        {index + 1}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Submit Footer */}
              <div className="p-3 border-t border-gray-300 bg-[#dae0e5] shrink-0 flex justify-center">
                <button
                  onClick={handleSubmit}
                  className="px-8 py-1.5 bg-[#1483c6] text-white hover:bg-[#0f6a9e] rounded-sm font-medium transition-colors w-full"
                >
                  Submit
                </button>
              </div>
            </div>

          </main>
        </>
      ) : (
        <div className="h-full w-full overflow-y-auto">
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