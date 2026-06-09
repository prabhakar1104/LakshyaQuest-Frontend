import React, { useState } from "react";

export const educationalColors = {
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

export default function TestConfigPanel({ examType, onGenerate, loading }) {
  const [difficulty, setDifficulty] = useState("medium");
  const [count, setCount] = useState(20);
  const [customCount, setCustomCount] = useState("");
  const [includeExplanations, setIncludeExplanations] = useState(true);
  const [timePerQuestion, setTimePerQuestion] = useState(1);

  const handleGenerate = () => {
    const finalCount = count === "custom" ? parseInt(customCount) : count;
    if (count === "custom" && (!customCount || parseInt(customCount) < 1)) {
      alert("Please enter a valid number");
      return;
    }
    onGenerate({
      difficulty,
      count: finalCount,
      includeExplanations,
      timePerQuestion: parseInt(timePerQuestion),
    });
  };

  const getActiveStyle = (isActive) => ({
    padding: '0.625rem 1rem',
    borderRadius: '0.5rem',
    border: `1.5px solid ${isActive ? educationalColors.primary.teal : '#e2e8f0'}`,
    background: isActive ? educationalColors.light.teal : '#ffffff',
    color: isActive ? educationalColors.primary.teal : educationalColors.text.secondary,
    fontWeight: isActive ? '600' : '500',
    fontSize: '0.875rem',
    transition: 'all 0.2s ease',
    cursor: 'pointer',
    fontFamily: 'inherit'
  });

  return (
    <div style={{
      backgroundColor: educationalColors.background.card,
      borderRadius: '0.75rem',
      boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px -1px rgba(0, 0, 0, 0.05)',
      border: `1px solid ${educationalColors.borders.light}`,
    }}>
      <div style={{ padding: '1.5rem' }}>
        {/* Header */}
        <div style={{ marginBottom: '1.75rem', borderBottom: `1px solid ${educationalColors.borders.light}`, paddingBottom: '1rem' }}>
          <h3 style={{
            fontSize: '1.125rem',
            fontWeight: '600',
            color: educationalColors.text.primary,
            marginBottom: '0.25rem',
            letterSpacing: '-0.025em'
          }}>
            Test Configuration
          </h3>
          <p style={{
            fontSize: '0.75rem',
            color: educationalColors.text.secondary,
            lineHeight: '1.5'
          }}>
            Customize parameters for question generation
          </p>
        </div>

        {/* Difficulty Selection */}
        <div style={{ marginBottom: '1.75rem' }}>
          <label style={{
            display: 'block',
            fontSize: '0.813rem',
            fontWeight: '600',
            color: educationalColors.text.primary,
            marginBottom: '0.625rem',
            textTransform: 'uppercase',
            letterSpacing: '0.025em'
          }}>
            Difficulty
          </label>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '0.5rem'
          }}>
            {[
              { value: "easy", label: "Easy" },
              { value: "medium", label: "Medium" },
              { value: "hard", label: "Hard" },
              { value: "real_exam", label: "Real Exam" }
            ].map((level) => (
              <button
                key={level.value}
                onClick={() => setDifficulty(level.value)}
                style={getActiveStyle(difficulty === level.value)}
                onMouseEnter={(e) => {
                  if (difficulty !== level.value) {
                    e.currentTarget.style.borderColor = educationalColors.primary.teal;
                    e.currentTarget.style.backgroundColor = educationalColors.light.teal;
                  }
                }}
                onMouseLeave={(e) => {
                  if (difficulty !== level.value) {
                    e.currentTarget.style.borderColor = '#e2e8f0';
                    e.currentTarget.style.backgroundColor = '#ffffff';
                  }
                }}
              >
                {level.label}
              </button>
            ))}
          </div>
        </div>

        {/* Question Count */}
        <div style={{ marginBottom: '1.75rem' }}>
          <label style={{
            display: 'block',
            fontSize: '0.813rem',
            fontWeight: '600',
            color: educationalColors.text.primary,
            marginBottom: '0.625rem',
            textTransform: 'uppercase',
            letterSpacing: '0.025em'
          }}>
            Questions
          </label>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '0.5rem',
            marginBottom: '0.75rem'
          }}>
            {[10, 20, 50].map((num) => (
              <button
                key={num}
                onClick={() => setCount(num)}
                style={getActiveStyle(count === num)}
              >
                {num}
              </button>
            ))}
            <button
              onClick={() => setCount("custom")}
              style={getActiveStyle(count === "custom")}
            >
              Custom
            </button>
          </div>
          {count === "custom" && (
            <div style={{ marginTop: '0.75rem' }}>
              <input
                type="number"
                min="1"
                max="200"
                value={customCount}
                onChange={(e) => setCustomCount(e.target.value)}
                placeholder="Enter quantity"
                style={{
                  width: '100%',
                  padding: '0.5rem 0.75rem',
                  border: `1.5px solid ${educationalColors.borders.light}`,
                  borderRadius: '0.5rem',
                  fontSize: '0.875rem',
                  color: educationalColors.text.primary,
                  backgroundColor: '#ffffff',
                  outline: 'none',
                  transition: 'all 0.2s ease',
                  fontFamily: 'inherit'
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = educationalColors.primary.teal;
                  e.currentTarget.style.boxShadow = `0 0 0 3px ${educationalColors.light.teal}`;
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = educationalColors.borders.light;
                  e.currentTarget.style.boxShadow = 'none';
                }}
              />
            </div>
          )}
        </div>

        {/* Explanations Toggle */}
        <div style={{ marginBottom: '1.75rem' }}>
          <label style={{
            display: 'flex',
            alignItems: 'center',
            cursor: 'pointer',
            userSelect: 'none'
          }}>
            <input
              type="checkbox"
              checked={includeExplanations}
              onChange={(e) => setIncludeExplanations(e.target.checked)}
              style={{
                width: '1rem',
                height: '1rem',
                marginRight: '0.625rem',
                cursor: 'pointer',
                accentColor: educationalColors.primary.teal
              }}
            />
            <span style={{
              fontSize: '0.875rem',
              fontWeight: '500',
              color: educationalColors.text.primary
            }}>
              Include answer explanations
            </span>
          </label>
        </div>

        {/* Time Per Question */}
        <div style={{ marginBottom: '1.75rem' }}>
          <label style={{
            display: 'block',
            fontSize: '0.813rem',
            fontWeight: '600',
            color: educationalColors.text.primary,
            marginBottom: '0.625rem',
            textTransform: 'uppercase',
            letterSpacing: '0.025em'
          }}>
            Time per question
          </label>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            flexWrap: 'wrap'
          }}>
            <input
              type="number"
              min="1"
              max="10"
              step="0.5"
              value={timePerQuestion}
              onChange={(e) => setTimePerQuestion(parseFloat(e.target.value) || 1)}
              style={{
                width: '5rem',
                padding: '0.5rem 0.75rem',
                border: `1.5px solid ${educationalColors.borders.light}`,
                borderRadius: '0.5rem',
                fontSize: '0.875rem',
                color: educationalColors.text.primary,
                backgroundColor: '#ffffff',
                outline: 'none',
                fontFamily: 'inherit'
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = educationalColors.primary.teal;
                e.currentTarget.style.boxShadow = `0 0 0 3px ${educationalColors.light.teal}`;
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = educationalColors.borders.light;
                e.currentTarget.style.boxShadow = 'none';
              }}
            />
            <span style={{
              fontSize: '0.813rem',
              color: educationalColors.text.secondary
            }}>
              minutes per question
            </span>
            <div style={{
              marginLeft: 'auto',
              padding: '0.375rem 0.75rem',
              backgroundColor: educationalColors.light.teal,
              borderRadius: '0.375rem',
              fontSize: '0.75rem',
              fontWeight: '500',
              color: educationalColors.primary.teal
            }}>
              Total: {count === "custom" 
                ? (customCount ? parseInt(customCount) * timePerQuestion : 0)
                : count * timePerQuestion} min
            </div>
          </div>
        </div>

        {/* Generate Button */}
        <button
          onClick={handleGenerate}
          disabled={loading}
          style={{
            width: '100%',
            padding: '0.75rem',
            borderRadius: '0.5rem',
            fontWeight: '600',
            fontSize: '0.875rem',
            color: '#ffffff',
            backgroundColor: loading ? '#94a3b8' : educationalColors.primary.teal,
            border: 'none',
            cursor: loading ? 'not-allowed' : 'pointer',
            transition: 'all 0.2s ease',
            marginTop: '0.5rem',
            fontFamily: 'inherit'
          }}
          onMouseEnter={(e) => {
            if (!loading) {
              e.currentTarget.style.backgroundColor = '#0d9488';
              e.currentTarget.style.transform = 'translateY(-1px)';
            }
          }}
          onMouseLeave={(e) => {
            if (!loading) {
              e.currentTarget.style.backgroundColor = educationalColors.primary.teal;
              e.currentTarget.style.transform = 'translateY(0)';
            }
          }}
        >
          {loading ? (
            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
              <svg style={{ 
                width: '1rem', 
                height: '1rem', 
                animation: 'spin 1s linear infinite'
              }} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle style={{ opacity: 0.25 }} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path style={{ opacity: 0.75 }} fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Generating...
            </span>
          ) : (
            "Generate Questions"
          )}
        </button>

        {/* Key Features */}
        <div style={{
          marginTop: '1.5rem',
          paddingTop: '1rem',
          borderTop: `1px solid ${educationalColors.borders.light}`,
          display: 'flex',
          justifyContent: 'center',
          gap: '1rem',
          fontSize: '0.688rem',
          color: educationalColors.text.secondary
        }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
            <span style={{
              display: 'inline-block',
              width: '0.25rem',
              height: '0.25rem',
              borderRadius: '50%',
              backgroundColor: educationalColors.primary.teal
            }}></span>
            AI Generated
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
            <span style={{
              display: 'inline-block',
              width: '0.25rem',
              height: '0.25rem',
              borderRadius: '50%',
              backgroundColor: educationalColors.primary.teal
            }}></span>
            Adaptive Difficulty
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
            <span style={{
              display: 'inline-block',
              width: '0.25rem',
              height: '0.25rem',
              borderRadius: '50%',
              backgroundColor: educationalColors.primary.teal
            }}></span>
            Detailed Analytics
          </span>
        </div>
      </div>

      {/* Animation Keyframes */}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}