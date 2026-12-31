
import { useState } from "react";

import {
  LayoutDashboard,
  BriefcaseBusiness,
  FileSearch,
  MessageCircleQuestion,
  Mic,
  Video,
  Settings as SettingsIcon,
  LogOut,
  Menu,
  X,
  Sparkles,
  FileText,
  Target,
  TrendingUp,
  ArrowRight,
} from "lucide-react";

// Components
import ResumeAnalyzer from "./components/ResumeAnalyzer";
import InterviewQuestions from "./components/InterviewQuestions";
import MockInterview from "./components/MockInterview";
import VideoInterview from "./components/VideoInterview";
import CareerTools from "./components/CareerTools";

// Authentication pages
import Login from "./pages/Login";
import Signup from "./pages/Signup";

// Authentication context
import { useAuth } from "./context/AuthContext";

// Styles
import "./App.css";

// ==========================================
// SIDEBAR MENU
// ==========================================

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Career Tools", icon: BriefcaseBusiness },
  { name: "Resume Analyzer", icon: FileSearch },
  { name: "Interview Questions", icon: MessageCircleQuestion },
  { name: "Mock Interview", icon: Mic },
  { name: "Video Interview", icon: Video },
  { name: "Settings", icon: SettingsIcon },
];

// ==========================================
// MAIN APPLICATION
// ==========================================

function App() {
  const {
    user,
    loading,
    isAuthenticated,
    logout,
  } = useAuth();

  const [activePage, setActivePage] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [authView, setAuthView] = useState("signup");

  // ==========================================
  // NAVIGATION
  // ==========================================

  const navigateTo = (page) => {
    setActivePage(page);
    setSidebarOpen(false);
  };

  // ==========================================
  // DASHBOARD
  // ==========================================

  const Dashboard = () => {
    const dashboardCards = [
      {
        title: "Resume Analyzer",
        description:
          "Analyze your resume, identify missing skills and improve your ATS score.",
        icon: FileSearch,
        action: "Analyze Resume",
        page: "Resume Analyzer",
      },
      {
        title: "Interview Questions",
        description:
          "Generate job-specific interview questions using AI.",
        icon: MessageCircleQuestion,
        action: "Generate Questions",
        page: "Interview Questions",
      },
      {
        title: "Mock Interview",
        description:
          "Practice technical and behavioral interviews with AI.",
        icon: Mic,
        action: "Start Mock Interview",
        page: "Mock Interview",
      },
      {
        title: "Live Video Interview",
        description:
          "Practice with your human-like AI video interviewer.",
        icon: Video,
        action: "Start Video Interview",
        page: "Video Interview",
      },
      {
        title: "Career Tools",
        description:
          "Explore AI-powered tools to improve your career readiness.",
        icon: BriefcaseBusiness,
        action: "Explore Tools",
        page: "Career Tools",
      },
    ];

    return (
      <div className="dashboard-page">

        {/* PAGE HEADING */}

        <div className="page-heading">
          <div>
            <span className="dashboard-eyebrow">
              <Sparkles size={15} />
              YOUR AI CAREER COMPANION
            </span>

            <h1>
              Welcome back,{" "}
              {user?.full_name?.split(" ")[0] || "Candidate"}!
            </h1>

            <p>
              Build your resume, improve your skills and get
              interview-ready with HireReady AI.
            </p>
          </div>
        </div>

        {/* WELCOME CARD */}

        <div className="dashboard-welcome-card">

          <div className="welcome-card-content">

            <span className="welcome-label">
              <Sparkles size={15} />
              HIREREADY AI
            </span>

            <h2>Your next opportunity starts here.</h2>

            <p>
              Use intelligent AI tools to prepare for your dream job.
            </p>

            <button
              onClick={() => navigateTo("Resume Analyzer")}
              className="welcome-action"
            >
              Analyze My Resume
              <ArrowRight size={17} />
            </button>

          </div>

          <div className="welcome-card-visual">
            <div className="welcome-visual-circle">
              <Target size={76} />
            </div>
          </div>

        </div>

        {/* DASHBOARD SECTION */}

        <div className="section-heading">
          <div>
            <h2>Your Career Workspace</h2>
            <p>
              Choose a tool to continue your preparation.
            </p>
          </div>
        </div>

        {/* DASHBOARD CARDS */}

        <div className="dashboard-stats">

          {dashboardCards.map((card) => {
            const Icon = card.icon;

            return (
              <div className="stat-card" key={card.title}>

                <div className="stat-card-icon">
                  <Icon size={25} />
                </div>

                <h3>{card.title}</h3>

                <p>{card.description}</p>

                <button onClick={() => navigateTo(card.page)}>
                  {card.action}
                  <ArrowRight size={16} />
                </button>

              </div>
            );
          })}

        </div>

        {/* HOW IT WORKS */}

        <div className="dashboard-info">

          <div className="section-heading">
            <div>
              <h2>How HireReady AI Works</h2>
              <p>
                Your journey towards career success.
              </p>
            </div>
          </div>

          <div className="how-it-works-grid">

            <div className="workflow-item">
              <FileText size={23} />
              <h3>01. Upload Resume</h3>
              <p>
                Upload your resume and analyze its ATS compatibility.
              </p>
            </div>

            <div className="workflow-item">
              <Target size={23} />
              <h3>02. Prepare</h3>
              <p>
                Generate job-specific questions and prepare your answers.
              </p>
            </div>

            <div className="workflow-item">
              <Mic size={23} />
              <h3>03. Practice</h3>
              <p>
                Practice with AI-powered mock interviews.
              </p>
            </div>

            <div className="workflow-item">
              <TrendingUp size={23} />
              <h3>04. Improve</h3>
              <p>
                Review your performance and improve your interview skills.
              </p>
            </div>

          </div>
        </div>

      </div>
    );
  };

  // ==========================================
  // SETTINGS
  // ==========================================

  const Settings = () => (
    <div className="page-content">

      <div className="page-heading">
        <h1>Settings</h1>
        <p>
          Manage your HireReady AI account.
        </p>
      </div>

      <div className="settings-card">

        <h3>Account Information</h3>

        <p>
          <strong>Name:</strong>{" "}
          {user?.full_name || "User"}
        </p>

        <p>
          <strong>Email:</strong>{" "}
          {user?.email || "Not available"}
        </p>

        <p>
          <strong>Account Status:</strong>{" "}
          {user?.is_active ? "Active" : "Inactive"}
        </p>

      </div>

      <div className="settings-card">

        <h3>Application Information</h3>

        <p>Application: HireReady AI</p>
        <p>Version: 1.0.0</p>
        <p>
          AI Resume Analyzer and Interview Preparation Platform
        </p>

      </div>

    </div>
  );

  // ==========================================
  // ACTIVE PAGE RENDERING
  // ==========================================

  const renderPage = () => {
    switch (activePage) {

      case "Dashboard":
        return <Dashboard />;

      case "Career Tools":
        return (
          <CareerTools onNavigate={navigateTo} />
        );

      case "Resume Analyzer":
        return <ResumeAnalyzer />;

      case "Interview Questions":
        return <InterviewQuestions />;

      case "Mock Interview":
        return <MockInterview />;

      case "Video Interview":
        return <VideoInterview />;

      case "Settings":
        return <Settings />;

      default:
        return <Dashboard />;
    }
  };

  // ==========================================
  // AUTHENTICATION LOADING
  // ==========================================

  if (loading) {
    return (
      <div className="auth-loading-screen">

        <div className="auth-loading-content">

          <div className="brand-logo">
            HR
          </div>

          <h2>HireReady AI</h2>

          <p>
            Restoring your secure session...
          </p>

          <div className="auth-loader"></div>

        </div>

      </div>
    );
  }

  // ==========================================
  // LOGIN / SIGNUP PROTECTION
  // ==========================================

  if (!isAuthenticated) {

    if (authView === "signup") {
      return (
        <Signup
          onSwitchToLogin={() => setAuthView("login")}
        />
      );
    }

    return (
      <Login
        onSwitchToSignup={() => setAuthView("signup")}
      />
    );
  }

  // ==========================================
  // AUTHENTICATED APPLICATION
  // ==========================================

  return (
    <div className="app-container">

      {/* MOBILE OVERLAY */}

      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}

      <aside
        className={`sidebar ${
          sidebarOpen ? "sidebar-open" : ""
        }`}
      >

        {/* BRAND */}

        <div className="sidebar-brand">

          <div className="brand-logo">
            HR
          </div>

          <div>
            <h2>HireReady AI</h2>
            <span>AI Career Assistant</span>
          </div>

          <button
            className="sidebar-close-button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>

        </div>

        {/* SIDEBAR MENU */}

        <div className="sidebar-menu">

          <p className="menu-heading">
            MAIN MENU
          </p>

          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`menu-item ${
                  activePage === item.name ? "active" : ""
                }`}
                onClick={() => navigateTo(item.name)}
              >

                <Icon
                  className="menu-icon"
                  size={19}
                />

                <span>{item.name}</span>

              </button>
            );
          })}

        </div>

        {/* SIDEBAR FOOTER */}

        <div className="sidebar-footer">

          <div className="sidebar-ai-badge">
            <Sparkles size={16} />
            <span>Powered by AI</span>
          </div>

          <span>HireReady AI v1.0.0</span>

        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="main-content">

        {/* TOPBAR */}

        <header className="topbar">

          <button
            className="mobile-menu-button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle navigation"
          >
            <Menu size={22} />
          </button>

          <div className="topbar-title">
            <h2>{activePage}</h2>
          </div>

          {/* USER PROFILE */}

          <div className="topbar-profile">

            <div className="profile-avatar">
              {user?.full_name?.charAt(0)?.toUpperCase() || "U"}
            </div>

            <div className="profile-details">
              <strong>
                {user?.full_name || "User"}
              </strong>

              <span>AI Candidate</span>
            </div>

            <button
              className="logout-button"
              onClick={logout}
              title="Logout"
            >
              <LogOut size={17} />
              <span>Logout</span>
            </button>

          </div>

        </header>

        {/* PAGE CONTENT */}

        <section className="page-wrapper">
          {renderPage()}
        </section>

      </main>

    </div>
  );
}

export default App;
