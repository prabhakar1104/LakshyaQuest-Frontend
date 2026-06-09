import { useState } from "react";
import api from "../api/axios";

const TestGenerator = ({ setQuestions }) => {
  const [topic, setTopic] = useState("");
  const [loading, setLoading] = useState(false);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post("/questions/generate", { topic, difficulty: "medium", count: 5 });
      setQuestions(res.data.data);
    } catch (error) {
      alert("Failed to generate questions");
    }
    setLoading(false);
  };

  return (
    <div className="bg-white p-6 rounded shadow-md mt-6 max-w-4xl mx-auto">
      <h2 className="text-xl font-bold mb-4">Generate AI Mock Test</h2>
      <form onSubmit={handleGenerate} className="flex gap-4">
        <input type="text" placeholder="Enter Topic (e.g., Data Structures)" className="border p-2 rounded w-full" onChange={(e) => setTopic(e.target.value)} required />
        <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded" disabled={loading}>
          {loading ? "Generating..." : "Generate"}
        </button>
      </form>
    </div>
  );
};

export default TestGenerator;