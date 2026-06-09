import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import toast from "react-hot-toast";

const educationalColors = {
  primary: {
    teal: '#14b8a6',
    blue: '#2563eb',
    indigo: '#4f46e5',
  },
  light: {
    teal: '#f0fdfa',
    blue: '#eff6ff',
    indigo: '#f5f3ff',
  },
  text: {
    primary: '#0f172a',
    secondary: '#475569',
    accent: '#14b8a6',
  },
  background: {
    main: 'linear-gradient(to bottom, white, rgb(240, 249, 255), rgb(240, 245, 255))',
    light: '#f8fafc',
    card: '#ffffff',
  },
  borders: {
    light: '#dbeafe',
    medium: '#99f6e4',
  },
};

const History = () => {
  const [history, setHistory] = useState([]);
  const [selectedTest, setSelectedTest] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await api.get("/test/history");
      const sortedData = res.data.data.sort(
        (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
      );
      setHistory(sortedData);
    } catch (error) {
      console.error("Failed to fetch history");
      toast.error("Failed to load history");
    }
  };

  const fetchTestDetail = async (testId) => {
    try {
      setLoading(true);
      const res = await api.get(`/test/${testId}`);
      setSelectedTest(res.data.data);
    } catch (error) {
      console.error("Failed to fetch test details:", error);
      toast.error("Failed to load test details");
    } finally {
      setLoading(false);
    }
  };

  const handleRetakeTest = async (test) => {
    let testData = test;

    if (!test.questionsWithAnswers || test.questionsWithAnswers.length === 0) {
      const loadingToast = toast.loading("Loading test questions...");
      try {
        const res = await api.get(`/test/${test._id}`);
        testData = res.data.data;
        toast.dismiss(loadingToast);
      } catch (error) {
        console.error("Failed to fetch test details:", error);
        toast.error("Failed to load test for retake", { id: loadingToast });
        return;
      }
    }

    const questions = testData.questionsWithAnswers.map((qa) => ({
      questionText: qa.questionText,
      options: qa.options,
      correctAnswer: qa.correctAnswer,
      topic: qa.topic,
      difficulty: qa.difficulty,
    }));

    navigate("/test-interface", {
      state: {
        questions: questions,
        topic: `${testData.topic} (Retake)`,
        syllabusId: testData.syllabusId,
        examType: testData.examTypeUsed,
        topicsSelected: testData.topicsSelected,
        originalTestId: testData._id,
        isRetake: true,
      },
    });

    toast.success("Test restarted! Good luck.");
  };

  const handleDeleteTest = async (testId) => {
    if (window.confirm("Are you sure you want to delete this test? This action cannot be undone.")) {
      try {
        await api.delete(`/test/${testId}`);
        setHistory(history.filter((test) => test._id !== testId));
        if (selectedTest && selectedTest._id === testId) {
          setSelectedTest(null);
        }
        toast.success("Test deleted successfully");
      } catch (error) {
        console.error("Failed to delete test:", error);
        toast.error("Failed to delete test");
      }
    }
  };

  const chartData = history.map((test, index) => ({
    name: `Test ${index + 1}`,
    topic: test.topic,
    scorePercentage: Math.round((test.correctAnswers / test.totalQuestions) * 100),
    date: new Date(test.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
  }));

  return (
    <div style={{
      minHeight: '100vh',
      background: educationalColors.background.main,
      padding: '2.5rem 1rem'
    }}>
      <div style={{ maxWidth: '72rem', margin: '0 auto' }}>
        
        {/* Page Header */}
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{
            fontSize: '1.875rem',
            fontWeight: '700',
            color: educationalColors.text.primary,
            letterSpacing: '-0.025em',
            marginBottom: '0.5rem'
          }}>
            Test History
          </h1>
          <p style={{
            fontSize: '0.875rem',
            color: educationalColors.text.secondary
          }}>
            Review your past performance and track improvement over time
          </p>
        </div>

        {/* Analytics Chart Section */}
        {history.length > 1 && !selectedTest && (
          <div style={{
            backgroundColor: educationalColors.background.card,
            borderRadius: '0.75rem',
            border: `1px solid ${educationalColors.borders.light}`,
            padding: '1.5rem',
            marginBottom: '2rem'
          }}>
            <h2 style={{
              fontSize: '1rem',
              fontWeight: '600',
              color: educationalColors.text.primary,
              marginBottom: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <span style={{
                display: 'inline-block',
                width: '0.25rem',
                height: '1rem',
                backgroundColor: educationalColors.primary.teal,
                borderRadius: '0.125rem'
              }}></span>
              Performance Trend
            </h2>
            <div style={{ height: '300px', width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis 
                    dataKey="date" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: educationalColors.text.secondary, fontSize: 12 }} 
                    dy={10}
                  />
                  <YAxis 
                    domain={[0, 100]} 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: educationalColors.text.secondary, fontSize: 12 }} 
                    dx={-10}
                  />
                  <Tooltip
                    cursor={{ stroke: '#cbd5e1', strokeWidth: 1, strokeDasharray: '4 4' }}
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div style={{
                            backgroundColor: educationalColors.text.primary,
                            color: 'white',
                            padding: '0.75rem',
                            borderRadius: '0.5rem',
                            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                            border: `1px solid ${educationalColors.borders.medium}`
                          }}>
                            <p style={{ fontWeight: '600', fontSize: '0.75rem', marginBottom: '0.25rem' }}>{data.topic}</p>
                            <p style={{ color: educationalColors.primary.teal, fontWeight: 'bold', fontSize: '1rem' }}>{data.scorePercentage}% Score</p>
                            <p style={{ fontSize: '0.625rem', opacity: 0.7, marginTop: '0.25rem' }}>{data.date}</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="scorePercentage"
                    stroke={educationalColors.primary.teal}
                    strokeWidth={3}
                    dot={{ r: 4, fill: educationalColors.primary.teal, strokeWidth: 2, stroke: "#fff" }}
                    activeDot={{ r: 6, strokeWidth: 0 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Dynamic Content Area */}
        <div>
          {selectedTest ? (
            
            // Detailed Test View
            <div style={{
              backgroundColor: educationalColors.background.card,
              borderRadius: '0.75rem',
              border: `1px solid ${educationalColors.borders.light}`,
              overflow: 'hidden'
            }}>
              
              {/* Detail Header */}
              <div style={{
                backgroundColor: educationalColors.text.primary,
                padding: '2rem 1.5rem',
                borderBottom: `1px solid ${educationalColors.borders.light}`
              }}>
                <button
                  onClick={() => setSelectedTest(null)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    fontSize: '0.813rem',
                    color: educationalColors.text.secondary,
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    marginBottom: '1rem',
                    transition: 'color 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = educationalColors.primary.teal}
                  onMouseLeave={(e) => e.currentTarget.style.color = educationalColors.text.secondary}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M19 12H5M12 19l-7-7 7-7"/>
                  </svg>
                  Back to History
                </button>
                
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  flexWrap: 'wrap',
                  gap: '1rem'
                }}>
                  <div>
                    <h2 style={{
                      fontSize: '1.5rem',
                      fontWeight: '700',
                      color: 'white',
                      marginBottom: '0.25rem'
                    }}>
                      {selectedTest.topic}
                    </h2>
                    <p style={{
                      fontSize: '0.75rem',
                      color: educationalColors.text.secondary
                    }}>
                      Taken on {new Date(selectedTest.createdAt).toLocaleDateString("en-US", { 
                        weekday: 'long', 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                    </p>
                  </div>
                  
                  <div style={{
                    backgroundColor: 'rgba(255,255,255,0.05)',
                    padding: '1rem',
                    borderRadius: '0.5rem',
                    textAlign: 'right',
                    minWidth: '120px'
                  }}>
                    <p style={{
                      fontSize: '2rem',
                      fontWeight: '800',
                      color: 'white',
                      marginBottom: '0.25rem'
                    }}>
                      {selectedTest.score}
                    </p>
                    <div style={{
                      display: 'inline-block',
                      padding: '0.25rem 0.75rem',
                      backgroundColor: selectedTest.accuracy >= 70 ? 'rgba(20, 184, 166, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                      color: selectedTest.accuracy >= 70 ? educationalColors.primary.teal : '#ef4444',
                      borderRadius: '9999px',
                      fontSize: '0.688rem',
                      fontWeight: '600',
                      letterSpacing: '0.025em'
                    }}>
                      {selectedTest.accuracy}% Accuracy
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ padding: '1.5rem' }}>
                {/* Stats Summary Grid */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '1rem',
                  marginBottom: '2rem'
                }}>
                  <div style={{
                    backgroundColor: educationalColors.light.teal,
                    padding: '1.25rem',
                    borderRadius: '0.75rem',
                    border: `1px solid ${educationalColors.borders.medium}`,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <div>
                      <p style={{ fontSize: '0.75rem', fontWeight: '600', color: educationalColors.primary.teal, marginBottom: '0.25rem' }}>Correct</p>
                      <p style={{ fontSize: '1.875rem', fontWeight: '700', color: educationalColors.text.primary }}>{selectedTest.correctAnswers}</p>
                    </div>
                    <div style={{
                      width: '2.5rem',
                      height: '2.5rem',
                      backgroundColor: 'white',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={educationalColors.primary.teal} strokeWidth="2">
                        <path d="M20 6L9 17l-5-5"/>
                      </svg>
                    </div>
                  </div>
                  
                  <div style={{
                    backgroundColor: '#fef2f2',
                    padding: '1.25rem',
                    borderRadius: '0.75rem',
                    border: '1px solid #fecaca',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <div>
                      <p style={{ fontSize: '0.75rem', fontWeight: '600', color: '#dc2626', marginBottom: '0.25rem' }}>Incorrect</p>
                      <p style={{ fontSize: '1.875rem', fontWeight: '700', color: educationalColors.text.primary }}>{selectedTest.totalQuestions - selectedTest.correctAnswers}</p>
                    </div>
                    <div style={{
                      width: '2.5rem',
                      height: '2.5rem',
                      backgroundColor: 'white',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2">
                        <path d="M18 6L6 18M6 6l12 12"/>
                      </svg>
                    </div>
                  </div>
                  
                  <div style={{
                    backgroundColor: educationalColors.light.blue,
                    padding: '1.25rem',
                    borderRadius: '0.75rem',
                    border: `1px solid ${educationalColors.borders.light}`,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <div>
                      <p style={{ fontSize: '0.75rem', fontWeight: '600', color: educationalColors.primary.blue, marginBottom: '0.25rem' }}>Total</p>
                      <p style={{ fontSize: '1.875rem', fontWeight: '700', color: educationalColors.text.primary }}>{selectedTest.totalQuestions}</p>
                    </div>
                    <div style={{
                      width: '2.5rem',
                      height: '2.5rem',
                      backgroundColor: 'white',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={educationalColors.primary.blue} strokeWidth="2">
                        <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Question Review */}
                {selectedTest.questionsWithAnswers?.length > 0 && (
                  <div>
                    <h3 style={{
                      fontSize: '1rem',
                      fontWeight: '600',
                      color: educationalColors.text.primary,
                      marginBottom: '1rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem'
                    }}>
                      <span style={{
                        display: 'inline-block',
                        width: '0.25rem',
                        height: '1rem',
                        backgroundColor: educationalColors.primary.teal,
                        borderRadius: '0.125rem'
                      }}></span>
                      Detailed Review
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      {selectedTest.questionsWithAnswers.map((qa, index) => (
                        <div key={index} style={{
                          backgroundColor: 'white',
                          border: `1px solid ${educationalColors.borders.light}`,
                          borderRadius: '0.75rem',
                          overflow: 'hidden'
                        }}>
                          {/* Question Header */}
                          <div style={{
                            padding: '1rem 1.25rem',
                            borderBottom: `1px solid ${educationalColors.borders.light}`,
                            backgroundColor: qa.isCorrect ? educationalColors.light.teal : '#fef2f2',
                            display: 'flex',
                            gap: '0.75rem'
                          }}>
                            <div style={{ flexShrink: 0 }}>
                              {qa.isCorrect ? (
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={educationalColors.primary.teal} strokeWidth="2">
                                  <path d="M20 6L9 17l-5-5"/>
                                </svg>
                              ) : (
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2">
                                  <path d="M18 6L6 18M6 6l12 12"/>
                                </svg>
                              )}
                            </div>
                            <div style={{ flex: 1 }}>
                              <p style={{ fontWeight: '600', color: educationalColors.text.primary, lineHeight: '1.5' }}>
                                <span style={{ color: educationalColors.text.secondary, marginRight: '0.5rem' }}>Q{index + 1}.</span>
                                {qa.questionText}
                              </p>
                              {(qa.topic || qa.difficulty) && (
                                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                                  {qa.topic && (
                                    <span style={{
                                      padding: '0.25rem 0.5rem',
                                      backgroundColor: educationalColors.background.light,
                                      color: educationalColors.text.secondary,
                                      borderRadius: '0.375rem',
                                      fontSize: '0.688rem',
                                      fontWeight: '500'
                                    }}>
                                      {qa.topic}
                                    </span>
                                  )}
                                  {qa.difficulty && (
                                    <span style={{
                                      padding: '0.25rem 0.5rem',
                                      backgroundColor: educationalColors.background.light,
                                      color: educationalColors.text.secondary,
                                      borderRadius: '0.375rem',
                                      fontSize: '0.688rem',
                                      fontWeight: '500'
                                    }}>
                                      {qa.difficulty}
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Answer Comparison */}
                          <div style={{
                            padding: '1rem 1.25rem',
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr',
                            gap: '1rem',
                            backgroundColor: educationalColors.background.light
                          }}>
                            <div>
                              <p style={{ fontSize: '0.688rem', fontWeight: '600', color: educationalColors.text.secondary, marginBottom: '0.25rem' }}>Your Answer</p>
                              <div style={{
                                padding: '0.625rem 0.875rem',
                                backgroundColor: qa.isCorrect ? educationalColors.light.teal : '#fef2f2',
                                border: `1px solid ${qa.isCorrect ? educationalColors.borders.medium : '#fecaca'}`,
                                borderRadius: '0.5rem',
                                fontSize: '0.813rem',
                                fontWeight: '500',
                                color: qa.isCorrect ? educationalColors.primary.teal : '#dc2626'
                              }}>
                                {qa.userAnswer || 'Not answered'}
                              </div>
                            </div>
                            <div>
                              <p style={{ fontSize: '0.688rem', fontWeight: '600', color: educationalColors.text.secondary, marginBottom: '0.25rem' }}>Correct Answer</p>
                              <div style={{
                                padding: '0.625rem 0.875rem',
                                backgroundColor: educationalColors.light.teal,
                                border: `1px solid ${educationalColors.borders.medium}`,
                                borderRadius: '0.5rem',
                                fontSize: '0.813rem',
                                fontWeight: '500',
                                color: educationalColors.primary.teal
                              }}>
                                {qa.correctAnswer}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Bottom Actions */}
                <div style={{
                  marginTop: '2rem',
                  paddingTop: '1.5rem',
                  borderTop: `1px solid ${educationalColors.borders.light}`,
                  display: 'flex',
                  gap: '1rem',
                  justifyContent: 'flex-end'
                }}>
                  <button
                    onClick={() => handleDeleteTest(selectedTest._id)}
                    style={{
                      padding: '0.625rem 1.25rem',
                      backgroundColor: 'transparent',
                      border: `1px solid #fecaca`,
                      color: '#dc2626',
                      borderRadius: '0.5rem',
                      fontWeight: '600',
                      fontSize: '0.813rem',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#fef2f2';
                      e.currentTarget.style.transform = 'translateY(-1px)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                      e.currentTarget.style.transform = 'translateY(0)';
                    }}
                  >
                    Delete Record
                  </button>
                  <button
                    onClick={() => handleRetakeTest(selectedTest)}
                    style={{
                      padding: '0.625rem 1.25rem',
                      backgroundColor: educationalColors.primary.teal,
                      color: 'white',
                      border: 'none',
                      borderRadius: '0.5rem',
                      fontWeight: '600',
                      fontSize: '0.813rem',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#0d9488';
                      e.currentTarget.style.transform = 'translateY(-1px)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = educationalColors.primary.teal;
                      e.currentTarget.style.transform = 'translateY(0)';
                    }}
                  >
                    Retake Assessment
                  </button>
                </div>
              </div>
            </div>
          ) : (
            
            // History List View
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {history.length === 0 ? (
                <div style={{
                  backgroundColor: educationalColors.background.card,
                  borderRadius: '0.75rem',
                  border: `1px dashed ${educationalColors.borders.medium}`,
                  padding: '3rem',
                  textAlign: 'center'
                }}>
                  <div style={{
                    width: '4rem',
                    height: '4rem',
                    backgroundColor: educationalColors.background.light,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 1rem'
                  }}>
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke={educationalColors.text.secondary} strokeWidth="1.5">
                      <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
                    </svg>
                  </div>
                  <h3 style={{ fontSize: '1rem', fontWeight: '600', color: educationalColors.text.primary, marginBottom: '0.25rem' }}>
                    No tests taken yet
                  </h3>
                  <p style={{ fontSize: '0.813rem', color: educationalColors.text.secondary }}>
                    Generate and take your first test from the dashboard
                  </p>
                </div>
              ) : (
                [...history].reverse().map((test) => (
                  <div
                    key={test._id}
                    style={{
                      backgroundColor: educationalColors.background.card,
                      borderRadius: '0.75rem',
                      border: `1px solid ${educationalColors.borders.light}`,
                      padding: '1.25rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '1rem',
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = educationalColors.primary.teal;
                      e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.05)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = educationalColors.borders.light;
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  >
                    {/* Left: Info */}
                    <div style={{ flex: 1 }}>
                      <h2 style={{
                        fontSize: '1rem',
                        fontWeight: '700',
                        color: educationalColors.text.primary,
                        marginBottom: '0.25rem'
                      }}>
                        {test.topic}
                      </h2>
                      <div style={{ display: 'flex', gap: '1rem', fontSize: '0.688rem', color: educationalColors.text.secondary }}>
                        <span>{new Date(test.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                        <span>{new Date(test.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                      </div>
                    </div>

                    {/* Middle: Score */}
                    <div style={{ textAlign: 'center', minWidth: '100px' }}>
                      <p style={{ fontSize: '1.5rem', fontWeight: '800', color: educationalColors.text.primary }}>
                        {test.score}
                      </p>
                      <p style={{
                        fontSize: '0.688rem',
                        fontWeight: '700',
                        color: test.accuracy >= 70 ? educationalColors.primary.teal : '#dc2626'
                      }}>
                        {test.accuracy}% Accuracy
                      </p>
                    </div>

                    {/* Right: Actions */}
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        onClick={() => fetchTestDetail(test._id)}
                        disabled={loading}
                        style={{
                          padding: '0.5rem',
                          backgroundColor: educationalColors.light.blue,
                          border: 'none',
                          borderRadius: '0.5rem',
                          color: educationalColors.primary.blue,
                          cursor: 'pointer',
                          transition: 'all 0.2s',
                          opacity: loading ? 0.5 : 1
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = educationalColors.borders.light}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = educationalColors.light.blue}
                      >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                          <path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                        </svg>
                      </button>
                      <button
                        onClick={() => handleRetakeTest(test)}
                        style={{
                          padding: '0.5rem',
                          backgroundColor: educationalColors.light.teal,
                          border: 'none',
                          borderRadius: '0.5rem',
                          color: educationalColors.primary.teal,
                          cursor: 'pointer',
                          transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = educationalColors.borders.medium}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = educationalColors.light.teal}
                      >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDeleteTest(test._id)}
                        style={{
                          padding: '0.5rem',
                          backgroundColor: '#fef2f2',
                          border: 'none',
                          borderRadius: '0.5rem',
                          color: '#dc2626',
                          cursor: 'pointer',
                          transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#fecaca'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#fef2f2'}
                      >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                        </svg>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default History;