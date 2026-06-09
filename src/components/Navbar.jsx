import { Link, useLocation } from "react-router-dom";
import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/clerk-react";

const Navbar = () => {
  const location = useLocation();

  const getLinkClass = (path) => {
    const isActive = location.pathname === path;
    return `text-[14px] font-semibold transition-colors px-3 py-1.5 rounded-[4px] ${
      isActive
        ? "text-[#2563EB] bg-blue-50/50 border border-blue-100"
        : "text-slate-600 hover:text-[#2563EB] hover:bg-slate-50 border border-transparent"
    }`;
  };

  return (
    <nav className="h-[60px] bg-white border-b border-[#E2E8F0] px-6 flex justify-between items-center shrink-0 w-full font-sans select-none">
      <div className="font-extrabold text-[20px] tracking-tight text-[#2563EB] uppercase">
        <Link to="/">LakshyaQuest</Link>
      </div>

      <div className="flex items-center gap-3">
        <SignedIn>
          <div className="flex gap-2 mr-2">
            <Link to="/dashboard" className={getLinkClass("/dashboard")}>
              Dashboard
            </Link>
            <Link to="/history" className={getLinkClass("/history")}>
              Test History
            </Link>
            <Link to="/study-plans" className={getLinkClass("/study-plans")}>
              Study Plans
            </Link>
            <Link to="/syllabus-manager" className={getLinkClass("/syllabus-manager")}>
              Syllabus Manager
            </Link>
          </div>

          <div className="pl-4 border-l border-[#E2E8F0] flex items-center h-[30px]">
            <UserButton afterSignOutUrl="/" />
          </div>
        </SignedIn>

        <SignedOut>
          <SignInButton mode="modal">
            <button className="bg-[#2563EB] px-6 py-2 rounded-[4px] text-white text-[14px] font-bold hover:bg-blue-700 transition-colors uppercase tracking-wide">
              Sign In
            </button>
          </SignInButton>
        </SignedOut>
      </div>
    </nav>
  );
};

export default Navbar;