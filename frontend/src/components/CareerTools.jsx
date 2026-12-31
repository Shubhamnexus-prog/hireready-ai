
import { useEffect, useMemo, useState } from "react";

import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  CheckCircle2,
  FileSearch,
  FileText,
  MapPin,
  Search,
  Sparkles,
  Target,
  Trash2,
  TrendingUp,
  LoaderCircle,
  RefreshCw,
  ExternalLink,
} from "lucide-react";

import {
  buildCareerResume,
  generateCoverLetter,
  optimizeLinkedIn,
  generateCareerRoadmap,
  searchJobs,
  createApplication,
  getApplications,
  updateApplication,
  deleteApplication,
} from "../services/api";

import "./CareerTools.css";

// ========================================
// CAREER TOOLS
// ========================================

const tools = [
  {
    id: "resume",
    title: "AI Resume Builder",
    description: "Generate a professional, ATS-friendly resume using AI.",
    category: "Resume",
    icon: FileText,
    color: "purple",
    route: null,
  },
  {
    id: "cover",
    title: "Cover Letter Generator",
    description: "Create customized cover letters for your target jobs.",
    category: "Resume",
    icon: FileSearch,
    color: "blue",
    route: null,
  },
  {
    id: "linkedin",
    title: "LinkedIn Optimizer",
    description: "Improve your LinkedIn headline, profile and keywords.",
    category: "Profile",
    icon: BriefcaseBusiness,
    color: "cyan",
    route: null,
  },
  {
    id: "roadmap",
    title: "Career Roadmap",
    description: "Build a personalized learning and career growth plan.",
    category: "Planning",
    icon: TrendingUp,
    color: "green",
    route: null,
  },
  {
    id: "jobs",
    title: "Job Search Assistant",
    description: "Search real job listings by role and location.",
    category: "Jobs",
    icon: Search,
    color: "orange",
    route: null,
  },
  {
    id: "tracker",
    title: "Application Tracker",
    description: "Track applications, interviews and job offers.",
    category: "Jobs",
    icon: BriefcaseBusiness,
    color: "pink",
    route: null,
  },
  {
    id: "interview",
    title: "Interview Preparation",
    description: "Practice AI-generated interview questions.",
    category: "Interview",
    icon: Target,
    color: "indigo",
    route: "Interview Questions",
  },
  {
    id: "matcher",
    title: "Job Description Matcher",
    description: "Compare your resume against a job description.",
    category: "Resume",
    icon: CheckCircle2,
    color: "teal",
    route: "Resume Analyzer",
  },
];

const categories = [
  "All",
  "Resume",
  "Profile",
  "Planning",
  "Jobs",
  "Interview",
];

const initialForm = {
  details: "",
  target_role: "",
  full_name: "",
  company: "",
  skills: "",
  experience: "",
  job_description: "",
  tone: "professional",
  projects: "",
  current_headline: "",
  current_skills: "",
  experience_level: "fresher",
  learning_hours_per_day: 2,
  duration_weeks: 12,
  query: "",
  location: "India",
};

const initialApplicationForm = {
  company: "",
  job_title: "",
  job_url: "",
  location: "",
  status: "Applied",
  notes: "",
};

const getErrorMessage = (error) => {
  const detail = error?.response?.data?.detail;

  if (typeof detail === "string") {
    return detail;
  }

  if (Array.isArray(detail)) {
    return detail
      .map((item) => item.msg || "Validation error")
      .join(", ");
  }

  return (
    error?.response?.data?.message ||
    error?.message ||
    "Something went wrong. Please try again."
  );
};

const getGeneratedText = (data) => {
  if (typeof data === "string") {
    return data;
  }

  if (!data) {
    return "No result was returned by the server.";
  }

  return (
    data.result ||
    data.generated_text ||
    data.content ||
    data.response ||
    data.text ||
    data.cover_letter ||
    data.resume ||
    data.roadmap ||
    data.linkedin_profile ||
    data.headline ||
    JSON.stringify(data, null, 2)
  );
};

// ========================================
// MAIN COMPONENT
// ========================================

export default function CareerTools({ onNavigate }) {
  const [selectedTool, setSelectedTool] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  const [form, setForm] = useState(initialForm);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState("");

  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);

  const [applicationForm, setApplicationForm] = useState(
    initialApplicationForm
  );

  const [editingId, setEditingId] = useState(null);

  // ========================================
  // FILTER TOOLS
  // ========================================

  const filteredTools = useMemo(() => {
    return tools.filter((tool) => {
      const matchesSearch =
        tool.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tool.description.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCategory =
        activeCategory === "All" ||
        tool.category === activeCategory;

      return matchesSearch && matchesCategory;
    });
  }, [searchTerm, activeCategory]);

  // ========================================
  // FORM HANDLERS
  // ========================================

  const updateForm = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const updateApplicationForm = (event) => {
    const { name, value } = event.target;

    setApplicationForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ========================================
  // NAVIGATION
  // ========================================

  const openTool = (tool) => {
    if (tool.route) {
      onNavigate?.(tool.route);
      return;
    }

    setSelectedTool(tool);
    setForm(initialForm);
    setResult("");
    setError("");
    setJobs([]);
    setEditingId(null);
    setApplicationForm(initialApplicationForm);
  };

  const goBack = () => {
    setSelectedTool(null);
    setResult("");
    setError("");
    setJobs([]);
    setEditingId(null);
  };

  // ========================================
  // APPLICATION TRACKER
  // ========================================

  const loadApplications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getApplications();
      const data = response.data;

      const applicationList = Array.isArray(data)
        ? data
        : data?.applications || data?.items || [];

      setApplications(applicationList);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedTool?.id === "tracker") {
      loadApplications();
    }
  }, [selectedTool?.id]);

  const handleApplicationSubmit = async (event) => {
    event.preventDefault();

    try {
      setLoading(true);
      setError("");

      if (editingId) {
        await updateApplication(editingId, applicationForm);
      } else {
        await createApplication(applicationForm);
      }

      setApplicationForm(initialApplicationForm);
      setEditingId(null);

      const response = await getApplications();
      const data = response.data;

      setApplications(
        Array.isArray(data)
          ? data
          : data?.applications || data?.items || []
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleEditApplication = (application) => {
    setEditingId(application.id);

    setApplicationForm({
      company: application.company || "",
      job_title: application.job_title || "",
      job_url: application.job_url || "",
      location: application.location || "",
      status: application.status || "Applied",
      notes: application.notes || "",
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDeleteApplication = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this application?"
    );

    if (!confirmed) return;

    try {
      setLoading(true);
      setError("");

      await deleteApplication(id);

      const response = await getApplications();
      const data = response.data;

      setApplications(
        Array.isArray(data)
          ? data
          : data?.applications || data?.items || []
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  // ========================================
  // AI GENERATION
  // ========================================

  const handleGenerate = async (event) => {
    event.preventDefault();

    if (!selectedTool) return;

    try {
      setLoading(true);
      setError("");
      setResult("");

      let response = null;

      switch (selectedTool.id) {
        case "resume":
          response = await buildCareerResume({
            details: form.details,
            target_role: form.target_role,
          });
          break;

        case "cover":
          response = await generateCoverLetter({
            full_name: form.full_name,
            target_role: form.target_role,
            company: form.company,
            skills: form.skills,
            experience: form.experience,
            job_description: form.job_description,
            tone: form.tone,
          });
          break;

        case "linkedin":
          response = await optimizeLinkedIn({
            full_name: form.full_name,
            target_role: form.target_role,
            skills: form.skills,
            experience: form.experience,
            projects: form.projects,
            current_headline: form.current_headline,
          });
          break;

        case "roadmap":
          response = await generateCareerRoadmap({
            target_role: form.target_role,
            current_skills: form.current_skills,
            experience_level: form.experience_level,
            learning_hours_per_day: Number(
              form.learning_hours_per_day
            ),
            duration_weeks: Number(form.duration_weeks),
          });
          break;

        default:
          throw new Error("Invalid career tool selected.");
      }

      setResult(getGeneratedText(response?.data));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  // ========================================
  // JOB SEARCH
  // ========================================

  const handleJobSearch = async (event) => {
    event.preventDefault();

    try {
      setLoading(true);
      setError("");
      setJobs([]);

      const response = await searchJobs({
        query: form.query,
        location: form.location,
        page: 1,
      });

      const data = response.data;

      const jobList = Array.isArray(data)
        ? data
        : data?.jobs || data?.data || data?.results || [];

      setJobs(Array.isArray(jobList) ? jobList : []);

      if (!jobList.length) {
        setError(
          "No jobs found. Try another job title or location."
        );
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSaveJob = async (job) => {
    try {
      setLoading(true);
      setError("");

      await createApplication({
        company:
          job.employer_name || job.company || "Company not specified",

        job_title:
          job.job_title || job.title || "Job Opportunity",

        job_url:
          job.job_apply_link || job.job_url || job.url || "",

        location:
          job.job_city || job.location || job.job_country || "",

        status: "Saved",
        notes: "Saved from Job Search Assistant",
      });

      alert("Job saved to your Application Tracker.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  // ========================================
  // REUSABLE FORM FIELD
  // ========================================

  const field = (label, name, placeholder, options = {}) => (
    <div className="ct-field" key={name}>
      <label htmlFor={`ct-${name}`}>
        {label}
      </label>

      {options.textarea ? (
        <textarea
          id={`ct-${name}`}
          name={name}
          rows={options.rows || 4}
          placeholder={placeholder}
          value={form[name]}
          onChange={updateForm}
          required={options.required !== false}
        />
      ) : options.select ? (
        <select
          id={`ct-${name}`}
          name={name}
          value={form[name]}
          onChange={updateForm}
          required
        >
          {options.select.map((option) => (
            <option
              key={option.value}
              value={option.value}
            >
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={`ct-${name}`}
          name={name}
          type={options.type || "text"}
          placeholder={placeholder}
          value={form[name]}
          onChange={updateForm}
          required={options.required !== false}
          min={options.min}
          max={options.max}
        />
      )}
    </div>
  );

  // ========================================
  // TOOL FORMS
  // ========================================

  const renderToolForm = () => {
    switch (selectedTool.id) {
      case "resume":
        return (
          <form onSubmit={handleGenerate} className="ct-form">
            {field(
              "Target Job Role",
              "target_role",
              "Example: Junior Python Developer",
              { required: false }
            )}

            {field(
              "Your Professional Details",
              "details",
              "Enter your education, skills, projects, internships, experience and achievements...",
              { textarea: true, rows: 8 }
            )}

            <button
              type="submit"
              className="ct-primary-btn"
              disabled={loading}
            >
              {loading ? (
                <LoaderCircle className="ct-spin" />
              ) : (
                <Sparkles />
              )}
              Generate AI Resume
            </button>
          </form>
        );

      case "cover":
        return (
          <form onSubmit={handleGenerate} className="ct-form">
            <div className="ct-form-grid">
              {field("Full Name", "full_name", "Your full name")}
              {field("Target Job Role", "target_role", "Software Developer")}
              {field("Company Name", "company", "Company name")}
            </div>

            {field(
              "Key Skills",
              "skills",
              "Python, SQL, FastAPI, React..."
            )}

            {field(
              "Experience",
              "experience",
              "Your internship, projects or work experience...",
              { textarea: true, required: false }
            )}

            {field(
              "Job Description",
              "job_description",
              "Paste the job description here...",
              { textarea: true, required: false }
            )}

            {field("Writing Tone", "tone", "", {
              select: [
                { value: "professional", label: "Professional" },
                { value: "confident", label: "Confident" },
                { value: "entry-level", label: "Entry Level" },
              ],
            })}

            <button
              type="submit"
              className="ct-primary-btn"
              disabled={loading}
            >
              {loading ? (
                <LoaderCircle className="ct-spin" />
              ) : (
                <Sparkles />
              )}
              Generate Cover Letter
            </button>
          </form>
        );

      case "linkedin":
        return (
          <form onSubmit={handleGenerate} className="ct-form">
            <div className="ct-form-grid">
              {field("Full Name", "full_name", "Your full name")}
              {field("Target Role", "target_role", "AI Engineer")}
            </div>

            {field(
              "Current LinkedIn Headline",
              "current_headline",
              "Your existing headline...",
              { required: false }
            )}

            {field(
              "Skills",
              "skills",
              "Python, Machine Learning, Generative AI..."
            )}

            {field(
              "Experience",
              "experience",
              "Your experience and internships...",
              { textarea: true, required: false }
            )}

            {field(
              "Projects",
              "projects",
              "Describe your projects...",
              { textarea: true, required: false }
            )}

            <button
              type="submit"
              className="ct-primary-btn"
              disabled={loading}
            >
              {loading ? (
                <LoaderCircle className="ct-spin" />
              ) : (
                <Sparkles />
              )}
              Optimize LinkedIn Profile
            </button>
          </form>
        );

      case "roadmap":
        return (
          <form onSubmit={handleGenerate} className="ct-form">
            {field(
              "Target Career Role",
              "target_role",
              "Example: Generative AI Engineer"
            )}

            {field(
              "Current Skills",
              "current_skills",
              "Python, SQL, Machine Learning...",
              { textarea: true }
            )}

            {field("Experience Level", "experience_level", "", {
              select: [
                { value: "fresher", label: "Fresher" },
                { value: "beginner", label: "Beginner" },
                { value: "intermediate", label: "Intermediate" },
                { value: "experienced", label: "Experienced" },
              ],
            })}

            <div className="ct-form-grid">
              {field(
                "Learning Hours Per Day",
                "learning_hours_per_day",
                "2",
                { type: "number", min: 1, max: 12 }
              )}

              {field(
                "Duration (Weeks)",
                "duration_weeks",
                "12",
                { type: "number", min: 2, max: 52 }
              )}
            </div>

            <button
              type="submit"
              className="ct-primary-btn"
              disabled={loading}
            >
              {loading ? (
                <LoaderCircle className="ct-spin" />
              ) : (
                <Sparkles />
              )}
              Generate Career Roadmap
            </button>
          </form>
        );

      case "jobs":
        return (
          <form onSubmit={handleJobSearch} className="ct-form">
            <div className="ct-form-grid">
              {field(
                "Job Title / Keywords",
                "query",
                "Python Developer, Data Analyst..."
              )}

              {field(
                "Location",
                "location",
                "India, Hyderabad..."
              )}
            </div>

            <button
              type="submit"
              className="ct-primary-btn"
              disabled={loading}
            >
              {loading ? (
                <LoaderCircle className="ct-spin" />
              ) : (
                <Search />
              )}
              Search Real Jobs
            </button>
          </form>
        );

      default:
        return null;
    }
  };

  // ========================================
  // APPLICATION TRACKER VIEW
  // ========================================

  const renderApplicationTracker = () => (
    <>
      <form
        onSubmit={handleApplicationSubmit}
        className="ct-form ct-tracker-form"
      >
        <h3>
          {editingId ? "Update Application" : "Add Job Application"}
        </h3>

        <div className="ct-form-grid">
          <div className="ct-field">
            <label htmlFor="ct-company">Company Name</label>
            <input
              id="ct-company"
              name="company"
              value={applicationForm.company}
              onChange={updateApplicationForm}
              placeholder="Company name"
              required
            />
          </div>

          <div className="ct-field">
            <label htmlFor="ct-job-title">Job Title</label>
            <input
              id="ct-job-title"
              name="job_title"
              value={applicationForm.job_title}
              onChange={updateApplicationForm}
              placeholder="Python Developer"
              required
            />
          </div>

          <div className="ct-field">
            <label htmlFor="ct-job-url">Job URL</label>
            <input
              id="ct-job-url"
              name="job_url"
              type="url"
              value={applicationForm.job_url}
              onChange={updateApplicationForm}
              placeholder="https://..."
            />
          </div>

          <div className="ct-field">
            <label htmlFor="ct-location">Location</label>
            <input
              id="ct-location"
              name="location"
              value={applicationForm.location}
              onChange={updateApplicationForm}
              placeholder="Hyderabad"
            />
          </div>

          <div className="ct-field">
            <label htmlFor="ct-status">Application Status</label>
            <select
              id="ct-status"
              name="status"
              value={applicationForm.status}
              onChange={updateApplicationForm}
            >
              {["Saved", "Applied", "Interview", "Offer", "Rejected"].map(
                (status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                )
              )}
            </select>
          </div>

          <div className="ct-field">
            <label htmlFor="ct-notes">Notes</label>
            <input
              id="ct-notes"
              name="notes"
              value={applicationForm.notes}
              onChange={updateApplicationForm}
              placeholder="Follow-up details..."
            />
          </div>
        </div>

        <div className="ct-button-row">
          <button
            type="submit"
            className="ct-primary-btn"
            disabled={loading}
          >
            {loading ? (
              <LoaderCircle className="ct-spin" />
            ) : (
              <CheckCircle2 />
            )}

            {editingId ? "Update Application" : "Save Application"}
          </button>

          {editingId && (
            <button
              type="button"
              className="ct-secondary-btn"
              onClick={() => {
                setEditingId(null);
                setApplicationForm(initialApplicationForm);
              }}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="ct-tracker-heading">
        <h3>Your Applications</h3>

        <button
          type="button"
          className="ct-refresh-btn"
          onClick={loadApplications}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {applications.length === 0 ? (
        <div className="ct-empty">
          <BriefcaseBusiness size={35} />
          <h3>No applications yet</h3>
          <p>
            Add your first job application to start tracking your progress.
          </p>
        </div>
      ) : (
        <div className="ct-application-list">
          {applications.map((application) => (
            <div
              className="ct-application-card"
              key={application.id}
            >
              <div>
                <h4>{application.job_title}</h4>
                <p>{application.company}</p>

                {application.location && (
                  <span className="ct-muted">
                    <MapPin size={14} />
                    {application.location}
                  </span>
                )}

                {application.notes && (
                  <p className="ct-notes">
                    {application.notes}
                  </p>
                )}
              </div>

              <div className="ct-application-actions">
                <span
                  className={`ct-status status-${application.status?.toLowerCase()}`}
                >
                  {application.status}
                </span>

                <button
                  type="button"
                  title="Edit application"
                  onClick={() => handleEditApplication(application)}
                >
                  Edit
                </button>

                <button
                  type="button"
                  title="Delete application"
                  className="ct-delete-btn"
                  onClick={() => handleDeleteApplication(application.id)}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );

  // ========================================
  // JOB SEARCH RESULTS
  // ========================================

  const renderJobs = () => (
    <div className="ct-job-list">
      {jobs.map((job, index) => {
        const title =
          job.job_title || job.title || "Job Opportunity";

        const company =
          job.employer_name || job.company || "Company not specified";

        const location =
          job.job_city ||
          job.location ||
          job.job_country ||
          "Location not specified";

        const url =
          job.job_apply_link || job.job_url || job.url;

        return (
          <div
            className="ct-job-card"
            key={job.job_id || job.id || index}
          >
            <div>
              <h3>{title}</h3>
              <p>{company}</p>

              <span className="ct-muted">
                <MapPin size={14} />
                {location}
              </span>

              {job.job_employment_type && (
                <span className="ct-job-type">
                  {job.job_employment_type}
                </span>
              )}

              {job.job_description && (
                <p className="ct-job-description">
                  {job.job_description.slice(0, 220)}
                  {job.job_description.length > 220 ? "..." : ""}
                </p>
              )}
            </div>

            <div className="ct-job-actions">
              {url && (
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ct-secondary-btn"
                >
                  Apply
                  <ExternalLink size={14} />
                </a>
              )}

              <button
                type="button"
                className="ct-primary-btn ct-small-btn"
                onClick={() => handleSaveJob(job)}
                disabled={loading}
              >
                Save Job
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );

  // ========================================
  // MAIN CAREER TOOLS DASHBOARD
  // ========================================

  if (!selectedTool) {
    return (
      <div className="career-tools-page">
        <section className="ct-hero">
          <div className="ct-hero-content">
            <span className="ct-eyebrow">
              <Sparkles size={15} />
              AI-POWERED CAREER PLATFORM
            </span>

            <h1>Build Your Career with HireReady AI</h1>

            <p>
              Your intelligent career companion. Build resumes,
              prepare for interviews, discover jobs and track your
              professional growth.
            </p>

            <div className="ct-hero-stats">
              <div>
                <strong>8</strong>
                <span>Career Tools</span>
              </div>

              <div>
                <strong>AI</strong>
                <span>Powered Support</span>
              </div>

              <div>
                <strong>24/7</strong>
                <span>Career Access</span>
              </div>
            </div>
          </div>

          <div className="ct-hero-art">
            <div className="ct-hero-icon">
              <BriefcaseBusiness size={75} />
              <Sparkles size={28} />
            </div>
          </div>
        </section>

        <section className="ct-overview">
          <div>
            <span className="ct-overview-icon purple">
              <FileText />
            </span>
            <strong>Resume & Profile</strong>
            <p>Build your professional identity.</p>
          </div>

          <div>
            <span className="ct-overview-icon green">
              <TrendingUp />
            </span>
            <strong>Career Growth</strong>
            <p>Plan your next career move.</p>
          </div>

          <div>
            <span className="ct-overview-icon orange">
              <BriefcaseBusiness />
            </span>
            <strong>Job Opportunities</strong>
            <p>Discover and manage opportunities.</p>
          </div>
        </section>

        <section className="ct-tools-section">
          <div className="ct-section-heading">
            <div>
              <span className="ct-eyebrow">
                YOUR CAREER WORKSPACE
              </span>
              <h2>Explore Career Tools</h2>
              <p>Choose a tool to get started.</p>
            </div>

            <div className="ct-search">
              <Search size={18} />
              <input
                placeholder="Search career tools..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </div>
          </div>

          <div className="ct-categories">
            {categories.map((category) => (
              <button
                type="button"
                key={category}
                className={
                  activeCategory === category ? "active" : ""
                }
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="ct-tools-grid">
            {filteredTools.map((tool) => {
              const Icon = tool.icon;

              return (
                <button
                  type="button"
                  className="ct-tool-card"
                  key={tool.id}
                  onClick={() => openTool(tool)}
                >
                  <span className={`ct-tool-icon ${tool.color}`}>
                    <Icon size={25} />
                  </span>

                  <span className="ct-tool-category">
                    {tool.category}
                  </span>

                  <strong>{tool.title}</strong>

                  <p>{tool.description}</p>

                  <span className="ct-tool-link">
                    Open Tool
                    <ArrowRight size={16} />
                  </span>
                </button>
              );
            })}
          </div>

          {filteredTools.length === 0 && (
            <div className="ct-empty">
              No matching career tools found.
            </div>
          )}
        </section>
      </div>
    );
  }

  // ========================================
  // TOOL DETAIL PAGE
  // ========================================

  return (
    <div className="career-tools-page ct-detail-page">
      <button
        type="button"
        className="ct-back-btn"
        onClick={goBack}
      >
        <ArrowLeft size={17} />
        Back to Career Tools
      </button>

      <div className="ct-detail-header">
        <span className="ct-eyebrow">
          <Sparkles size={15} />
          HIREREADY AI TOOL
        </span>

        <h1>{selectedTool.title}</h1>
        <p>{selectedTool.description}</p>
      </div>

      {error && (
        <div className="ct-error" role="alert">
          {error}
        </div>
      )}

      <section className="ct-workspace">
        {selectedTool.id === "tracker" ? (
          renderApplicationTracker()
        ) : (
          <>
            {renderToolForm()}

            {selectedTool.id === "jobs" && renderJobs()}

            {result && (
              <div className="ct-result">
                <div className="ct-result-heading">
                  <div>
                    <span className="ct-eyebrow">
                      <Sparkles size={14} />
                      AI GENERATED RESULT
                    </span>

                    <h2>Your Result</h2>
                  </div>

                  <button
                    type="button"
                    className="ct-secondary-btn"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(result);
                      } catch {
                        setError(
                          "Unable to copy result. Please copy it manually."
                        );
                      }
                    }}
                  >
                    Copy Result
                  </button>
                </div>

                <pre>{result}</pre>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
