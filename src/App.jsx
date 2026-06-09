import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { useUser } from "@clerk/clerk-react"; // Clerk import
import { Toaster } from "react-hot-toast";

import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import History from "./pages/History";
import StudyPlans from "./pages/StudyPlans";
import Interview from "./pages/Interview";
import Navbar from "./components/Navbar";
import SyllabusManager from "./pages/SyllabusManager";
import TestInterface from "./components/TestInterface";

function App() {
  const { isSignedIn, isLoaded } = useUser();

  // Jab tak Clerk check kar raha hai ki user logged in hai ya nahi, tab tak loading dikhao
  if (!isLoaded) {
    return (
      <div className="flex h-screen items-center justify-center text-xl font-bold">
        Loading...
      </div>
    );
  }

  return (
    <Router>
      <Navbar />
      <Toaster position="top-right" reverseOrder={false} />

      <Routes>
        <Route path="/" element={<Home />} />
        {/* Agar login hai toh page dikhao, varna wapas Home pe bhej do */}
        <Route
          path="/dashboard"
          element={isSignedIn ? <Dashboard /> : <Navigate to="/" />}
        />
        <Route
          path="/history"
          element={isSignedIn ? <History /> : <Navigate to="/" />}
        />
        <Route
          path="/study-plans"
          element={isSignedIn ? <StudyPlans /> : <Navigate to="/" />}
        />
        <Route
          path="/interview"
          element={isSignedIn ? <Interview /> : <Navigate to="/" />}
        />
        <Route path="/syllabus-manager" element={<SyllabusManager />} />
        <Route path="/test-interface" element={<TestInterface />} />
      </Routes>
    </Router>
  );
}

export default App;
