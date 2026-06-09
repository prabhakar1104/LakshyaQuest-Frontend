// Frontend Integration Guide for Enhanced MCQ Generator
// Update your TestGenerator.jsx and related components with these patterns

// ============================================================
// 1. Update ExamTypeSelector.jsx
// ============================================================

// Add this to fetch real exam types from backend:
/*
import React, { useState, useEffect } from 'react';
import axios from '../api/axios';

export default function ExamTypeSelector({ onSelect, selectedExam }) {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchExams = async () => {
      try {
        const response = await axios.get('/api/questions/exams');
        setExams(response.data.data);
      } catch (error) {
        console.error('Failed to fetch exams:', error);
        // Fallback to default exams
        setExams([
          { code: 'SSC_CGL', name: 'SSC CGL', sections: ['Quantitative Aptitude', 'Verbal Ability', 'General Knowledge', 'Reasoning'] },
          { code: 'AFCAT', name: 'Air Force (AFCAT)', sections: ['English', 'Reasoning', 'Quantitative Aptitude', 'GK'] },
          { code: 'UPSC_PRELIMS', name: 'UPSC Prelims', sections: ['General Studies', 'CSAT'] },
          { code: 'RAILWAYS_NTPC', name: 'Railways NTPC', sections: ['General Awareness', 'Arithmetic', 'Reasoning'] },
          { code: 'NEET', name: 'NEET', sections: ['Physics', 'Chemistry', 'Biology'] },
          { code: 'BANKING_IBPS', name: 'Banking (IBPS)', sections: ['Reasoning', 'Quantitative', 'English', 'GK'] }
        ]);
      } finally {
        setLoading(false);
      }
    };
    
    fetchExams();
  }, []);

  if (loading) return <div>Loading exam types...</div>;

  return (
    <div className="exam-selector p-4 bg-white rounded-lg shadow">
      <h3 className="text-lg font-semibold mb-4">Select Exam Type</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {exams.map(exam => (
          <button
            key={exam.code}
            onClick={() => onSelect(exam.code)}
            className={`p-3 text-left rounded border-2 transition ${
              selectedExam === exam.code
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-blue-300'
            }`}
          >
            <div className="font-semibold text-sm">{exam.name}</div>
            <div className="text-xs text-gray-600 mt-1">
              {exam.sections?.slice(0, 2).join(', ')}
              {exam.sections?.length > 2 ? '...' : ''}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
*/

// ============================================================
// 2. Update TestGenerator.jsx Main Component
// ============================================================

/*
import React, { useState } from 'react';
import axios from '../api/axios';
import ExamTypeSelector from './ExamTypeSelector';
import DifficultySelector from './DifficultySelector';
import TopicSelector from './TopicSelector';

export default function TestGenerator({ syllabusId, topics }) {
  const [selectedExam, setSelectedExam] = useState('SSC_CGL');
  const [selectedDifficulty, setSelectedDifficulty] = useState('Moderate');
  const [selectedTopics, setSelectedTopics] = useState([]);
  const [questionCount, setQuestionCount] = useState(5);
  const [includeExplanations, setIncludeExplanations] = useState(false);
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [error, setError] = useState('');

  const difficulties = ['Easy', 'Moderate', 'Hard'];

  const handleGenerateQuestions = async () => {
    try {
      setLoading(true);
      setError('');
      
      if (selectedTopics.length === 0) {
        setError('Please select at least one topic');
        return;
      }

      const response = await axios.post(
        '/api/questions/generate-from-syllabus',
        {
          syllabusId,
          selectedTopics,
          difficulty: selectedDifficulty,
          count: questionCount,
          includeExplanations,
          examTypeOverride: selectedExam
        }
      );

      setQuestions(response.data.data);
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to generate questions');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="test-generator p-6 bg-gray-50 rounded-lg">
      <h2 className="text-2xl font-bold mb-6">Generate Mock Test</h2>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Exam Type Selection */}
        <ExamTypeSelector 
          onSelect={setSelectedExam} 
          selectedExam={selectedExam}
        />

        {/* Difficulty Selection */}
        <div className="difficulty-selector p-4 bg-white rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Difficulty Level</h3>
          <div className="space-y-2">
            {difficulties.map(diff => (
              <label key={diff} className="flex items-center">
                <input
                  type="radio"
                  value={diff}
                  checked={selectedDifficulty === diff}
                  onChange={(e) => setSelectedDifficulty(e.target.value)}
                  className="mr-2"
                />
                <span className={`text-sm font-medium ${
                  diff === 'Easy' ? 'text-green-600' :
                  diff === 'Moderate' ? 'text-yellow-600' :
                  'text-red-600'
                }`}>
                  {diff}
                </span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Topic Selection */}
      <TopicSelector
        topics={topics}
        selectedTopics={selectedTopics}
        onSelect={setSelectedTopics}
      />

      {/* Settings */}
      <div className="settings-section p-4 bg-white rounded-lg shadow mt-6">
        <h3 className="text-lg font-semibold mb-4">Settings</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Number of Questions: {questionCount}
            </label>
            <input
              type="range"
              min="1"
              max="50"
              value={questionCount}
              onChange={(e) => setQuestionCount(Number(e.target.value))}
              className="w-full"
            />
          </div>
          <div className="flex items-center">
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={includeExplanations}
                onChange={(e) => setIncludeExplanations(e.target.checked)}
                className="mr-2"
              />
              <span className="text-sm font-medium">Include Explanations</span>
            </label>
          </div>
        </div>
      </div>

      {/* Generate Button */}
      <button
        onClick={handleGenerateQuestions}
        disabled={loading || selectedTopics.length === 0}
        className={`mt-6 px-6 py-3 rounded-lg font-semibold transition ${
          loading || selectedTopics.length === 0
            ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
            : 'bg-blue-600 text-white hover:bg-blue-700'
        }`}
      >
        {loading ? 'Generating Questions...' : 'Generate Questions'}
      </button>

      {/* Display Questions */}
      {questions.length > 0 && (
        <div className="mt-8 space-y-6">
          <h3 className="text-xl font-bold">Generated Questions</h3>
          {questions.map((q, idx) => (
            <div key={idx} className="bg-white p-4 rounded-lg shadow">
              <div className="mb-3">
                <p className="font-semibold text-sm">Q{idx + 1}. {q.questionText}</p>
                <div className="text-xs text-gray-600 mt-1">
                  <span className={`inline-block mr-3 px-2 py-1 rounded ${
                    q.difficulty === 'Easy' ? 'bg-green-100 text-green-700' :
                    q.difficulty === 'Moderate' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {q.difficulty}
                  </span>
                  <span className="inline-block px-2 py-1 bg-blue-100 text-blue-700 rounded">
                    {q.examType}
                  </span>
                </div>
              </div>
              <div className="space-y-1">
                {q.options.map((option, optIdx) => (
                  <div
                    key={optIdx}
                    className={`p-2 rounded text-sm ${
                      option.startsWith(q.correctAnswer)
                        ? 'bg-green-100 text-green-800 font-semibold'
                        : 'bg-gray-100'
                    }`}
                  >
                    {option}
                  </div>
                ))}
              </div>
              {q.explanation && (
                <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded text-sm">
                  <p className="font-semibold text-blue-900">Explanation:</p>
                  <p className="text-blue-800">{q.explanation}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
*/

// ============================================================
// 3. Update DifficultySelector.jsx
// ============================================================

/*
export default function DifficultySelector({ onChange, selected }) {
  const difficulties = [
    {
      level: 'Easy',
      description: 'Basic concepts, straightforward questions',
      color: 'green'
    },
    {
      level: 'Moderate',
      description: 'Concept application, some tricks',
      color: 'yellow'
    },
    {
      level: 'Hard',
      description: 'Multi-step, complex analysis required',
      color: 'red'
    }
  ];

  return (
    <div className="difficulty-selector">
      <h3 className="text-lg font-semibold mb-3">Select Difficulty</h3>
      <div className="space-y-2">
        {difficulties.map(diff => (
          <label key={diff.level} className="flex items-center p-3 border rounded cursor-pointer hover:bg-gray-50">
            <input
              type="radio"
              value={diff.level}
              checked={selected === diff.level}
              onChange={(e) => onChange(e.target.value)}
              className="mr-3"
            />
            <div>
              <p className={`font-semibold text-${diff.color}-600`}>{diff.level}</p>
              <p className="text-xs text-gray-600">{diff.description}</p>
            </div>
          </label>
        ))}
      </div>
    </div>
  );
}
*/

// ============================================================
// 4. API Response Structure
// ============================================================

/*
Example Response from /api/questions/generate-from-syllabus:

{
  "success": true,
  "data": [
    {
      "questionText": "A train covers a distance of 480 km in 8 hours. What is its speed?",
      "options": [
        "A. 50 km/h",
        "B. 55 km/h", 
        "C. 60 km/h",
        "D. 65 km/h"
      ],
      "correctAnswer": "C",
      "explanation": "Distance = 480 km, Time = 8 hours. Speed = Distance/Time = 480/8 = 60 km/h",
      "difficulty": "Moderate",
      "topic": "Chapter 3: Arithmetic",
      "examType": "SSC_CGL"
    },
    // ... more questions
  ],
  "meta": {
    "source": "syllabus",
    "syllabusId": "65a1234567890abcdef12345",
    "examType": "SSC_CGL",
    "difficulty": "Moderate",
    "topicsSelected": ["Chapter 3: Arithmetic", "Chapter 5: Geometry"],
    "totalGenerated": 5
  }
}
*/

// ============================================================
// 5. Error Handling Patterns
// ============================================================

/*
const handleGenerateQuestions = async () => {
  try {
    setLoading(true);
    setError('');
    
    // Validation
    if (!syllabusId) {
      throw new Error('Please upload a syllabus first');
    }
    if (selectedTopics.length === 0) {
      throw new Error('Please select at least one topic');
    }
    if (questionCount < 1 || questionCount > 50) {
      throw new Error('Question count must be between 1 and 50');
    }
    
    // API Call
    const response = await axios.post(
      '/api/questions/generate-from-syllabus',
      {
        syllabusId,
        selectedTopics,
        difficulty: selectedDifficulty,
        count: questionCount,
        includeExplanations,
        examTypeOverride: selectedExam
      },
      {
        timeout: 60000 // 1 minute timeout for generation
      }
    );

    if (!response.data.success) {
      throw new Error(response.data.message);
    }

    setQuestions(response.data.data);
  } catch (error) {
    const message = error.response?.data?.message || 
                   error.message || 
                   'An error occurred while generating questions';
    setError(message);
    console.error('Generation error:', error);
  } finally {
    setLoading(false);
  }
};
*/

// ============================================================
// 6. Testing Checklist
// ============================================================

/*
Frontend Integration Testing Checklist:

[ ] Exam type selector displays all 6 exam types
[ ] Difficulty selector shows Easy, Moderate, Hard
[ ] Topic selector loads topics from PDF
[ ] Generate button disables when no topics selected
[ ] Questions display with correct structure
[ ] Explanations appear when enabled
[ ] Difficulty badges show correct colors
[ ] Exam type badges display correctly
[ ] Loading indicator shows during generation
[ ] Error messages display properly
[ ] Multiple question generation works (5, 10, 20 questions)
[ ] Question counts match requested count
[ ] Questions are exam-specific (verify patterns)
[ ] Correct answers are marked properly
[ ] Responsive design works on mobile
[ ] Long explanations wrap correctly
*/

export default {
  message: "See commented JSX code examples above for integration patterns"
};
