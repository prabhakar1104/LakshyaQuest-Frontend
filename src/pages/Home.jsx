import { Link } from "react-router-dom";

const Home = () => {
  const exams = [
    "SSC CGL",
    "UPSC CSE",
    "TCS NQT",
    "GATE",
    "CAT",
    "JEE MAIN",
    "NEET",
    "IBPS PO",
    "RRB NTPC",
    "AFCAT",
  ];

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <style>
        {`
          @keyframes marquee {
            0% { transform: translateX(0%); }
            100% { transform: translateX(-100%); }
          }
          .animate-marquee {
            animation: marquee 25s linear infinite;
          }
        `}
      </style>

      {/* Moving Ribbon / Marquee Section */}
      <div className="bg-[#0F172A] py-4 overflow-hidden flex whitespace-nowrap border-b border-slate-700 relative shadow-inner">
        <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-[#0F172A] to-transparent z-10 pointer-events-none"></div>
        <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-[#0F172A] to-transparent z-10 pointer-events-none"></div>

        <div className="animate-marquee inline-block whitespace-nowrap text-white font-bold text-lg tracking-wider">
          {exams.map((exam, i) => (
            <span
              key={i}
              className="mx-10 inline-flex items-center text-blue-200"
            >
              <span className="w-2 h-2 rounded-full bg-blue-400 mr-3"></span>
              {exam}
            </span>
          ))}
        </div>
        <div
          className="animate-marquee inline-block whitespace-nowrap text-white font-bold text-lg tracking-wider"
          aria-hidden="true"
        >
          {exams.map((exam, i) => (
            <span
              key={`dup-${i}`}
              className="mx-10 inline-flex items-center text-blue-200"
            >
              <span className="w-2 h-2 rounded-full bg-blue-400 mr-3"></span>
              {exam}
            </span>
          ))}
        </div>
      </div>

      {/* Hero Section (Left Text, Right Image) */}
      <div className="max-w-7xl mx-auto px-6 py-24 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        {/* Left: Introduction Text */}
        <div className="text-left">
          <div className="inline-block bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-medium mb-6">
            Your Intelligent Study Companion
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6 leading-tight">
            Master Any Exam with <br />
            <span className="text-blue-600">AI-Powered Learning</span>
          </h1>
          <p className="text-lg text-slate-600 mb-8 max-w-lg">
            Personalized tests that adapt to your level, smart study plans, and real-time feedback to accelerate your learning journey.
          </p>
          <div className="flex gap-4">
            <Link
              to="/dashboard"
              className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
            >
              Start Learning Now
            </Link>
            <a
              href="#features"
              className="border-2 border-blue-200 text-blue-700 px-8 py-3 rounded-lg font-semibold hover:bg-blue-50 transition"
            >
              Learn More
            </a>
          </div>
        </div>

        {/* Right: Image */}
        <div className="w-full">
          <img
            src="/logo.png"
            alt="ExamMastery AI Dashboard"
            // className="w-full h-auto rounded-2xl shadow-2xl object-cover"
          />
        </div>
      </div>

      {/* Streamlined Stats */}
      <div className="bg-white border-y border-slate-200 py-10">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { value: "50K+", label: "Questions" },
            { value: "10K+", label: "Active Learners" },
            { value: "92%", label: "Success Rate" },
            { value: "99.9%", label: "Uptime" },
          ].map((stat, i) => (
            <div key={i}>
              <div className="text-3xl font-bold text-blue-600 mb-1">
                {stat.value}
              </div>
              <div className="text-sm font-medium text-slate-500">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Minimal Footer */}
      <footer className="bg-slate-900 text-slate-400 py-8 text-center">
        <p>&copy; {new Date().getFullYear()} MockAI. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default Home;