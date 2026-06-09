import { useEffect, useState } from "react";
import api from "../api/axios";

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

const StudyPlans = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedPlan, setExpandedPlan] = useState(null);

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        setLoading(true);
        const res = await api.get("/study-plan/history");
        if (Array.isArray(res.data.data)) {
          setPlans(res.data.data);
        } else {
          setPlans([]);
        }
      } catch (err) {
        setError("Failed to fetch study plans");
      } finally {
        setLoading(false);
      }
    };
    fetchPlans();
  }, []);

  const togglePlanExpand = (index) => {
    setExpandedPlan(expandedPlan === index ? null : index);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        background: educationalColors.background.main,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            display: 'inline-block',
            width: '2rem',
            height: '2rem',
            border: `3px solid ${educationalColors.light.teal}`,
            borderTopColor: educationalColors.primary.teal,
            borderRadius: '50%',
            animation: 'spin 0.8s linear infinite'
          }}></div>
          <p style={{ marginTop: '1rem', color: educationalColors.text.secondary, fontSize: '0.875rem' }}>
            Loading study plans...
          </p>
        </div>
        <style>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        minHeight: '100vh',
        background: educationalColors.background.main,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem'
      }}>
        <div style={{
          backgroundColor: '#fef2f2',
          border: '1px solid #fecaca',
          borderRadius: '0.75rem',
          padding: '1rem 1.5rem',
          maxWidth: '28rem',
          textAlign: 'center'
        }}>
          <div style={{
            width: '2.5rem',
            height: '2.5rem',
            backgroundColor: '#fee2e2',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 0.75rem'
          }}>
            <span style={{ color: '#dc2626', fontSize: '1.25rem', fontWeight: 'bold' }}>!</span>
          </div>
          <p style={{ color: '#991b1b', fontWeight: '500', fontSize: '0.875rem' }}>{error}</p>
          <button
            onClick={() => window.location.reload()}
            style={{
              marginTop: '1rem',
              padding: '0.5rem 1rem',
              backgroundColor: educationalColors.primary.teal,
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              fontSize: '0.813rem',
              fontWeight: '500',
              cursor: 'pointer',
              transition: 'background-color 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0d9488'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = educationalColors.primary.teal}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: educationalColors.background.main,
      padding: '2rem 1rem'
    }}>
      <div style={{
        maxWidth: '64rem',
        margin: '0 auto'
      }}>
        {/* Header */}
        <div style={{
          marginBottom: '2rem',
          borderBottom: `2px solid ${educationalColors.borders.light}`,
          paddingBottom: '1rem'
        }}>
          <h1 style={{
            fontSize: '1.875rem',
            fontWeight: '700',
            color: educationalColors.text.primary,
            marginBottom: '0.5rem',
            letterSpacing: '-0.025em'
          }}>
            Study Plans
          </h1>
          <p style={{
            fontSize: '0.875rem',
            color: educationalColors.text.secondary
          }}>
            Your personalized learning strategies for exam preparation
          </p>
        </div>

        {/* Plans Grid */}
        {!Array.isArray(plans) || plans.length === 0 ? (
          <div style={{
            backgroundColor: educationalColors.background.card,
            borderRadius: '0.75rem',
            border: `1px solid ${educationalColors.borders.light}`,
            padding: '3rem 2rem',
            textAlign: 'center'
          }}>
            <div style={{
              width: '4rem',
              height: '4rem',
              backgroundColor: educationalColors.light.teal,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1rem'
            }}>
              <span style={{ fontSize: '2rem', color: educationalColors.primary.teal }}>📋</span>
            </div>
            <p style={{
              color: educationalColors.text.secondary,
              fontSize: '0.875rem',
              marginBottom: '1rem'
            }}>
              No study plans generated yet
            </p>
            <button
              onClick={() => window.location.href = '/test'}
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: educationalColors.primary.teal,
                color: 'white',
                border: 'none',
                borderRadius: '0.5rem',
                fontSize: '0.813rem',
                fontWeight: '500',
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
              Take a Test First
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {plans.map((p, index) => {
              let planData = {};
              let planTitle = p.title || "Personalized Study Plan";
              let createdAt = p.createdAt || p.date;
              
              if (typeof p.plan === "string") {
                try { planData = JSON.parse(p.plan); } catch(e) {}
              } else if (typeof p.plan === "object" && p.plan !== null) {
                planData = p.plan;
              }

              const planEntries = Object.entries(planData);
              const isExpanded = expandedPlan === index;
              const displayEntries = isExpanded ? planEntries : planEntries.slice(0, 3);

              return (
                <div
                  key={p._id || index}
                  style={{
                    backgroundColor: educationalColors.background.card,
                    borderRadius: '0.75rem',
                    border: `1px solid ${educationalColors.borders.light}`,
                    overflow: 'hidden',
                    transition: 'all 0.2s ease',
                    boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
                  }}
                >
                  {/* Plan Header */}
                  <div style={{
                    padding: '1.25rem 1.5rem',
                    borderBottom: `1px solid ${educationalColors.borders.light}`,
                    backgroundColor: educationalColors.light.teal,
                    background: `linear-gradient(to right, ${educationalColors.light.teal}, white)`
                  }}>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      flexWrap: 'wrap',
                      gap: '1rem'
                    }}>
                      <div>
                        <h2 style={{
                          fontSize: '1.125rem',
                          fontWeight: '700',
                          color: educationalColors.text.primary,
                          marginBottom: '0.25rem'
                        }}>
                          {planTitle}
                        </h2>
                        {createdAt && (
                          <p style={{
                            fontSize: '0.688rem',
                            color: educationalColors.text.secondary,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.375rem'
                          }}>
                            <span style={{
                              display: 'inline-block',
                              width: '0.25rem',
                              height: '0.25rem',
                              borderRadius: '50%',
                              backgroundColor: educationalColors.primary.teal
                            }}></span>
                            Generated on {formatDate(createdAt)}
                          </p>
                        )}
                      </div>
                      <div style={{
                        display: 'flex',
                        gap: '0.5rem'
                      }}>
                        <span style={{
                          padding: '0.25rem 0.625rem',
                          backgroundColor: educationalColors.light.blue,
                          color: educationalColors.primary.blue,
                          borderRadius: '0.375rem',
                          fontSize: '0.688rem',
                          fontWeight: '600',
                          textTransform: 'uppercase',
                          letterSpacing: '0.025em'
                        }}>
                          {planEntries.length} Days
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Plan Content */}
                  <div style={{ padding: '1.25rem 1.5rem' }}>
                    {planEntries.length > 0 ? (
                      <>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                          {displayEntries.map(([day, task], idx) => (
                            <div
                              key={idx}
                              style={{
                                display: 'flex',
                                alignItems: 'flex-start',
                                gap: '0.75rem',
                                padding: '0.75rem',
                                backgroundColor: idx % 2 === 0 ? educationalColors.background.light : 'white',
                                borderRadius: '0.5rem',
                                transition: 'background-color 0.2s'
                              }}
                            >
                              <div style={{
                                minWidth: '5rem',
                                padding: '0.25rem 0.5rem',
                                backgroundColor: educationalColors.light.teal,
                                color: educationalColors.primary.teal,
                                borderRadius: '0.375rem',
                                fontSize: '0.75rem',
                                fontWeight: '600',
                                textAlign: 'center'
                              }}>
                                {day}
                              </div>
                              <div style={{
                                flex: 1,
                                fontSize: '0.813rem',
                                color: educationalColors.text.primary,
                                lineHeight: '1.5'
                              }}>
                                {String(task)}
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Expand/Collapse Button */}
                        {planEntries.length > 3 && (
                          <button
                            onClick={() => togglePlanExpand(index)}
                            style={{
                              marginTop: '1rem',
                              width: '100%',
                              padding: '0.5rem',
                              backgroundColor: 'transparent',
                              border: `1px solid ${educationalColors.borders.light}`,
                              borderRadius: '0.5rem',
                              fontSize: '0.75rem',
                              fontWeight: '500',
                              color: educationalColors.primary.teal,
                              cursor: 'pointer',
                              transition: 'all 0.2s'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = educationalColors.light.teal;
                              e.currentTarget.style.borderColor = educationalColors.primary.teal;
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = 'transparent';
                              e.currentTarget.style.borderColor = educationalColors.borders.light;
                            }}
                          >
                            {isExpanded ? 'Show Less' : `Show All ${planEntries.length} Days`}
                          </button>
                        )}
                      </>
                    ) : (
                      <div style={{
                        padding: '2rem',
                        textAlign: 'center',
                        backgroundColor: '#fef2f2',
                        borderRadius: '0.5rem',
                        color: '#dc2626',
                        fontSize: '0.813rem'
                      }}>
                        Plan format invalid
                      </div>
                    )}
                  </div>

                  {/* Plan Footer */}
                  <div style={{
                    padding: '0.75rem 1.5rem',
                    borderTop: `1px solid ${educationalColors.borders.light}`,
                    backgroundColor: educationalColors.background.light,
                    display: 'flex',
                    justifyContent: 'flex-end'
                  }}>
                    <button
                      onClick={() => {
                        // Download as text
                        const content = Object.entries(planData)
                          .map(([day, task]) => `${day}: ${task}`)
                          .join('\n\n');
                        const blob = new Blob([content], { type: 'text/plain' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `study-plan-${Date.now()}.txt`;
                        a.click();
                        URL.revokeObjectURL(url);
                      }}
                      style={{
                        padding: '0.375rem 0.875rem',
                        backgroundColor: 'transparent',
                        border: `1px solid ${educationalColors.borders.medium}`,
                        borderRadius: '0.375rem',
                        fontSize: '0.688rem',
                        fontWeight: '500',
                        color: educationalColors.primary.teal,
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = educationalColors.light.teal;
                        e.currentTarget.style.borderColor = educationalColors.primary.teal;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                        e.currentTarget.style.borderColor = educationalColors.borders.medium;
                      }}
                    >
                      Export Plan
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudyPlans;