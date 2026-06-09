import React, { useState } from 'react';

export default function TopicSelector({ topics, onSelect }) {
  const [selected, setSelected] = useState(topics.map(t => t.name));
  const [expanded, setExpanded] = useState({});

  const handleToggleTopic = (topicName) => {
    setSelected(prev =>
      prev.includes(topicName)
        ? prev.filter(t => t !== topicName)
        : [...prev, topicName]
    );
  };

  const handleSelectAll = () => {
    if (selected.length === topics.length) {
      setSelected([]);
    } else {
      setSelected(topics.map(t => t.name));
    }
  };

  React.useEffect(() => {
    onSelect(selected);
  }, [selected]);

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold">Select Topics</h3>
        <button
          onClick={handleSelectAll}
          className="text-sm text-blue-600 hover:underline font-medium"
        >
          {selected.length === topics.length ? 'Deselect All' : 'Select All'}
        </button>
      </div>

      <div className="space-y-2">
        {topics.map(topic => (
          <div key={topic.name} className="border rounded p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center flex-1">
                <input
                  type="checkbox"
                  checked={selected.includes(topic.name)}
                  onChange={() => handleToggleTopic(topic.name)}
                  className="mr-3 w-4 h-4"
                />
                <div>
                  <p className="font-medium">{topic.name}</p>
                  <p className="text-xs text-gray-600">Weightage: {topic.estimatedWeightage}%</p>
                </div>
              </div>
              {topic.subtopics.length > 0 && (
                <button
                  onClick={() => setExpanded(prev => ({ ...prev, [topic.name]: !prev[topic.name] }))}
                  className="text-gray-600 ml-2"
                >
                  {expanded[topic.name] ? '▼' : '▶'}
                </button>
              )}
            </div>

            {expanded[topic.name] && topic.subtopics.length > 0 && (
              <div className="mt-3 ml-7 space-y-1">
                {topic.subtopics.map(sub => (
                  <p key={sub} className="text-sm text-gray-700">• {sub}</p>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <p className="mt-4 text-sm text-gray-600">
        Selected: {selected.length} of {topics.length} topics
      </p>
    </div>
  );
}