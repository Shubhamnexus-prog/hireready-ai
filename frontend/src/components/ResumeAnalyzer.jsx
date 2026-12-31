
import { useRef, useState } from "react";

import {
  Upload,
  FileText,
  Sparkles,
  LoaderCircle,
  Target,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  BriefcaseBusiness,
  GraduationCap,
  Code2,
  Lightbulb,
  ArrowUpRight,
  X,
  ShieldCheck,
  Search,
} from "lucide-react";

import { analyzeResume } from "../services/api";
import "./ResumeAnalyzer.css";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MAX_JD_LENGTH = 30000;

const CATEGORY_LABELS = {
  programming_languages: "Programming Languages",
  frameworks: "Frameworks & Libraries",
  databases: "Databases",
  ai_ml: "AI & Machine Learning",
  cloud_devops: "Cloud & DevOps",
  soft_skills: "Soft Skills",
};

function ScoreCircle({ score = 0 }) {
  const safeScore = Math.max(
    0,
    Math.min(100, Number(score) || 0)
  );

  return (
    <div className="ra-score-circle">
      <div
        className="ra-score-ring"
        style={{
          background: `conic-gradient(#6258e8 ${safeScore * 3.6}deg, #eeeefe 0deg)`,
        }}
      >
        <div className="ra-score-inner">
          <strong>{safeScore}</strong>
          <span>OUT OF 100</span>
        </div>
      </div>
    </div>
  );
}

function SectionHeader({
  icon: Icon,
  title,
  description,
  color = "purple",
}) {
  return (
    <div className="ra-section-header">
      <div className={`ra-section-icon ${color}`}>
        <Icon size={19} />
      </div>

      <div>
        <h3>{title}</h3>
        {description && <p>{description}</p>}
      </div>
    </div>
  );
}

function SkillTags({
  items = [],
  type = "matched",
  emptyText = "No items found.",
}) {
  if (!Array.isArray(items) || items.length === 0) {
    return <p className="ra-empty-text">{emptyText}</p>;
  }

  return (
    <div className="ra-tags">
      {items.map((item, index) => (
        <span
          className={`ra-tag ${type}`}
          key={`${item}-${index}`}
        >
          {type === "matched" ? (
            <CheckCircle2 size={13} />
          ) : type === "missing" ? (
            <AlertCircle size={13} />
          ) : null}

          {item}
        </span>
      ))}
    </div>
  );
}

function FeedbackList({
  items = [],
  type = "success",
  emptyText = "No information available.",
}) {
  if (!Array.isArray(items) || items.length === 0) {
    return <p className="ra-empty-text">{emptyText}</p>;
  }

  return (
    <div className="ra-feedback-list">
      {items.map((item, index) => (
        <div
          className="ra-feedback-item"
          key={`${item}-${index}`}
        >
          <span className={`ra-feedback-icon ${type}`}>
            {type === "success" ? (
              <CheckCircle2 size={16} />
            ) : (
              <Lightbulb size={16} />
            )}
          </span>

          <p>{item}</p>
        </div>
      ))}
    </div>
  );
}

function BreakdownItem({ label, score, weight }) {
  const value = Math.max(
    0,
    Math.min(100, Number(score) || 0)
  );

  return (
    <div className="ra-breakdown-item">
      <div className="ra-breakdown-top">
        <span>{label}</span>
        <strong>{value}%</strong>
      </div>

      <div className="ra-progress-track">
        <div
          className="ra-progress-fill"
          style={{ width: `${value}%` }}
        />
      </div>

      <span className="ra-weight">
        Weight: {weight ?? 0}%
      </span>
    </div>
  );
}

function AnalysisResults({ analysis, filename }) {
  const score = Number(analysis.ats_score) || 0;

  const breakdown = analysis.score_breakdown || {};
  const categories = analysis.skill_categories || {};

  const resumeCategories = categories.resume || {};
  const jobCategories = categories.job_description || {};

  const matchLabel =
    analysis.overall_match || "Analysis completed";

  const matchingSkills = analysis.matching_skills || [];
  const missingSkills = analysis.missing_skills || [];

  const careerInsights = [
    analysis.summary,
    ...(Array.isArray(analysis.recommendations)
      ? analysis.recommendations
      : []),
  ].filter(Boolean);

  return (
    <div
      className="ra-results"
      id="resume-analysis-results"
    >
      {/* REPORT HEADER */}

      <div className="ra-results-heading">
        <div>
          <span className="ra-eyebrow">
            ANALYSIS REPORT
          </span>

          <h2>Your Resume Analysis</h2>

          <p>
            AI-powered insights based on your resume
            and target job description.
          </p>
        </div>

        <div className="ra-file-label">
          <FileText size={16} />
          <span>{filename}</span>
        </div>
      </div>

      {/* ATS SCORE */}

      <section className="ra-card ra-score-card">
        <div className="ra-score-main">
          <div>
            <span className="ra-eyebrow">
              OVERALL ATS COMPATIBILITY
            </span>

            <h3>Resume Match Score</h3>

            <p>
              Estimated compatibility with the supplied
              job description.
            </p>
          </div>

          <ScoreCircle score={score} />

          <div className="ra-score-status">
            <span className="ra-status-dot" />
            {matchLabel}
          </div>
        </div>

        <div className="ra-score-summary">
          <div className="ra-summary-icon">
            <Target size={20} />
          </div>

          <div>
            <strong>
              Target role: {analysis.job_role || "Not identified"}
            </strong>

            <p>
              {analysis.summary ||
                "Analysis summary is unavailable."}
            </p>
          </div>
        </div>
      </section>

      {/* SCORE BREAKDOWN */}

      <section className="ra-card">
        <SectionHeader
          icon={TrendingUp}
          title="Score Breakdown"
          description="Understand how your resume performed across different criteria."
        />

        <div className="ra-breakdown-grid">
          {[
            ["Skills Match", "skills"],
            ["Experience Match", "experience"],
            ["Education Match", "education"],
            ["Keyword Match", "keywords"],
          ].map(([label, key]) => {
            const item = breakdown[key];

            return item ? (
              <BreakdownItem
                key={key}
                label={label}
                score={item.score}
                weight={item.weight}
              />
            ) : null;
          })}
        </div>

        <p className="ra-note">
          This is a heuristic estimate, not an actual
          employer ATS result. Resume formatting is not
          currently scored by the backend.
        </p>
      </section>

      {/* MATCHING AND MISSING SKILLS */}

      <div className="ra-two-column">
        <section className="ra-card">
          <SectionHeader
            icon={CheckCircle2}
            title="Matching Skills"
            description="Skills found in your resume and the job description."
            color="green"
          />

          <div className="ra-count-label green">
            {matchingSkills.length} skills matched
          </div>

          <SkillTags
            items={matchingSkills}
            type="matched"
            emptyText="No matching skills identified."
          />
        </section>

        <section className="ra-card">
          <SectionHeader
            icon={AlertCircle}
            title="Missing Skills"
            description="Skills mentioned in the job description but not detected in your resume."
            color="orange"
          />

          <div className="ra-count-label orange">
            {missingSkills.length} skills missing
          </div>

          <SkillTags
            items={missingSkills}
            type="missing"
            emptyText="No missing skills identified."
          />
        </section>
      </div>

      {/* SKILL CATEGORIES */}

      <section className="ra-card">
        <SectionHeader
          icon={Code2}
          title="Skill Categories"
          description="Compare your detected skills with the target job requirements."
        />

        <div className="ra-category-grid">
          {Object.entries(CATEGORY_LABELS).map(
            ([key, label]) => {
              const resumeSkills =
                resumeCategories[key] || [];

              const requiredSkills =
                jobCategories[key] || [];

              if (
                !resumeSkills.length &&
                !requiredSkills.length
              ) {
                return null;
              }

              return (
                <div
                  className="ra-category-card"
                  key={key}
                >
                  <h4>{label}</h4>

                  <div className="ra-category-group">
                    <span className="ra-category-label">
                      Your resume
                    </span>

                    <SkillTags
                      items={resumeSkills}
                      type="matched"
                      emptyText="Not detected"
                    />
                  </div>

                  <div className="ra-category-group">
                    <span className="ra-category-label">
                      Job requirements
                    </span>

                    <SkillTags
                      items={requiredSkills}
                      type="neutral"
                      emptyText="Not specified"
                    />
                  </div>
                </div>
              );
            }
          )}
        </div>
      </section>

      {/* KEYWORD ANALYSIS */}

      <div className="ra-two-column">
        <section className="ra-card">
          <SectionHeader
            icon={Search}
            title="Matching Keywords"
            description="Important job-description terms detected in your resume."
            color="green"
          />

          <SkillTags
            items={analysis.matching_keywords}
            type="matched"
            emptyText="No matching keywords detected."
          />
        </section>

        <section className="ra-card">
          <SectionHeader
            icon={AlertCircle}
            title="Missing Keywords"
            description="Relevant terms that were not detected in your resume."
            color="orange"
          />

          <SkillTags
            items={analysis.missing_keywords}
            type="missing"
            emptyText="No missing keywords detected."
          />
        </section>
      </div>

      {/* EXPERIENCE AND EDUCATION */}

      <div className="ra-two-column">
        <section className="ra-card">
          <SectionHeader
            icon={BriefcaseBusiness}
            title="Experience Analysis"
            description="Estimated experience requirement comparison."
          />

          <div className="ra-detail-grid">
            <div>
              <span>Required experience</span>

              <strong>
                {analysis.experience_analysis?.required_years != null
                  ? `${analysis.experience_analysis.required_years} years`
                  : "Not specified"}
              </strong>
            </div>

            <div>
              <span>Detected experience</span>

              <strong>
                {analysis.experience_analysis?.candidate_years != null
                  ? `${analysis.experience_analysis.candidate_years} years`
                  : "Not verified"}
              </strong>
            </div>
          </div>

          <p className="ra-detail-status">
            {analysis.experience_analysis?.status ||
              "No data available."}
          </p>

          <div className="ra-detail-score">
            Score: {analysis.experience_analysis?.score ?? 0}%
          </div>
        </section>

        <section className="ra-card">
          <SectionHeader
            icon={GraduationCap}
            title="Education Analysis"
            description="Education requirement comparison."
            color="blue"
          />

          <div className="ra-detail-grid">
            <div>
              <span>Required level</span>

              <strong>
                {analysis.education_analysis?.required_level ||
                  "Not specified"}
              </strong>
            </div>

            <div>
              <span>Detected level</span>

              <strong>
                {analysis.education_analysis?.candidate_level ||
                  "Not verified"}
              </strong>
            </div>
          </div>

          <p className="ra-detail-status">
            {analysis.education_analysis?.status ||
              "No data available."}
          </p>

          <div className="ra-detail-score">
            Score: {analysis.education_analysis?.score ?? 0}%
          </div>
        </section>
      </div>

      {/* STRENGTHS AND IMPROVEMENTS */}

      <div className="ra-two-column">
        <section className="ra-card">
          <SectionHeader
            icon={ShieldCheck}
            title="Resume Strengths"
            description="Positive points identified by AI."
            color="green"
          />

          <FeedbackList
            items={analysis.strengths}
            type="success"
            emptyText="No strengths available."
          />
        </section>

        <section className="ra-card">
          <SectionHeader
            icon={Lightbulb}
            title="Areas to Improve"
            description="Actionable suggestions to improve your resume."
            color="orange"
          />

          <FeedbackList
            items={analysis.improvements}
            type="improve"
            emptyText="No improvements available."
          />
        </section>
      </div>

      {/* RECOMMENDATIONS */}

      <section className="ra-card">
        <SectionHeader
          icon={ArrowUpRight}
          title="Recommendations"
          description="Practical next steps based on your analysis."
        />

        <FeedbackList
          items={analysis.recommendations}
          type="improve"
          emptyText="No recommendations available."
        />
      </section>

      {/* CAREER INSIGHTS */}

      <section className="ra-card ra-career-card">
        <SectionHeader
          icon={Sparkles}
          title="Career Insights"
          description="AI-generated observations about your target role."
          color="purple"
        />

        <FeedbackList
          items={careerInsights}
          type="success"
          emptyText="Career insights are not available."
        />
      </section>
    </div>
  );
}

export default function ResumeAnalyzer() {
  const fileInputRef = useRef(null);

  const [resume, setResume] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  function validateFile(file) {
    if (!file) return false;

    const extension = file.name
      .split(".")
      .pop()
      .toLowerCase();

    if (!["pdf", "docx"].includes(extension)) {
      setError("Please upload a PDF or DOCX resume.");
      return false;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("File size must be less than 10 MB.");
      return false;
    }

    if (file.size === 0) {
      setError("The selected file is empty.");
      return false;
    }

    setError("");
    setResume(file);
    setAnalysis(null);

    return true;
  }

  function handleFileChange(event) {
    const file = event.target.files?.[0];

    if (file) {
      validateFile(file);
    }

    event.target.value = "";
  }

  function handleDrop(event) {
    event.preventDefault();
    setDragging(false);

    const file = event.dataTransfer.files?.[0];

    if (file) {
      validateFile(file);
    }
  }

  function getErrorMessage(err) {
    const detail = err.response?.data?.detail;

    if (typeof detail === "string") {
      return detail;
    }

    if (Array.isArray(detail)) {
      return detail
        .map((item) => item.msg || JSON.stringify(item))
        .join(", ");
    }

    if (detail && typeof detail === "object") {
      return detail.message || JSON.stringify(detail);
    }

    if (err.code === "ECONNABORTED") {
      return "The request timed out. Please try again.";
    }

    if (!err.response) {
      return "Unable to connect to the backend. Please check whether the server is running.";
    }

    return (
      err.message ||
      "Resume analysis failed. Please try again."
    );
  }

  async function handleAnalyze(event) {
    event.preventDefault();

    if (loading) return;

    if (!resume) {
      setError("Please upload your resume first.");
      return;
    }

    if (!jobDescription.trim()) {
      setError("Please enter the target job description.");
      return;
    }

    if (jobDescription.trim().length > MAX_JD_LENGTH) {
      setError(
        "Job description cannot exceed 30,000 characters."
      );
      return;
    }

    setLoading(true);
    setError("");
    setAnalysis(null);

    try {
      const formData = new FormData();

      formData.append("resume", resume);
      formData.append(
        "job_description",
        jobDescription.trim()
      );

      const response = await analyzeResume(formData);

      const payload = response?.data ?? response;

      if (!payload?.success || !payload?.analysis) {
        throw new Error(
          "Invalid analysis response received from server."
        );
      }

      setAnalysis(payload.analysis);

      requestAnimationFrame(() => {
        document
          .getElementById("resume-analysis-results")
          ?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
      });
    } catch (err) {
      console.error("Resume analysis error:", err);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  function removeResume(event) {
    event.stopPropagation();

    setResume(null);
    setAnalysis(null);
    setError("");
  }

  return (
    <div className="resume-analyzer">

      {/* HERO */}

      <section className="ra-hero">
        <div className="ra-hero-content">
          <span className="ra-hero-badge">
            <Sparkles size={14} />
            AI-POWERED RESUME INTELLIGENCE
          </span>

          <h1>
            Analyze Your Resume
            <br />
            <span>with AI</span>
          </h1>

          <p>
            Discover your ATS compatibility, identify skill
            gaps and get actionable feedback to improve your
            chances.
          </p>

          <div className="ra-hero-points">
            <span>
              <CheckCircle2 size={15} />
              ATS Analysis
            </span>

            <span>
              <CheckCircle2 size={15} />
              Skill Gap Detection
            </span>

            <span>
              <CheckCircle2 size={15} />
              AI Feedback
            </span>
          </div>
        </div>

        <div className="ra-hero-visual">
          <div className="ra-visual-card">
            <div className="ra-visual-top">
              <span>
                <Sparkles size={15} />
                HireReady AI
              </span>

              <span className="ra-live-dot">
                Analysis ready
              </span>
            </div>

            <div className="ra-visual-score">
              <div className="ra-visual-circle">
                <Target size={30} />
              </div>

              <div>
                <strong>ATS Analysis</strong>
                <p>Skills · Keywords · Experience</p>
              </div>
            </div>

            <div className="ra-visual-lines">
              <span />
              <span />
              <span />
            </div>

            <div className="ra-visual-tags">
              <span>Python</span>
              <span>React</span>
              <span>FastAPI</span>
              <span>SQL</span>
            </div>
          </div>

          <div className="ra-floating-icon">
            <Sparkles size={22} />
          </div>
        </div>
      </section>

      {/* UPLOAD AND JOB DESCRIPTION */}

      <form
        className="ra-input-grid"
        onSubmit={handleAnalyze}
      >
        <section className="ra-card ra-upload-card">
          <SectionHeader
            icon={Upload}
            title="Upload Your Resume"
            description="Upload your latest resume to begin analysis."
          />

          <div
            className={`ra-dropzone ${
              dragging ? "dragging" : ""
            } ${resume ? "has-file" : ""}`}
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) {
                setDragging(false);
              }
            }}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            aria-label="Upload PDF or DOCX resume"
            onKeyDown={(event) => {
              if (
                event.key === "Enter" ||
                event.key === " "
              ) {
                event.preventDefault();
                fileInputRef.current?.click();
              }
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={handleFileChange}
              hidden
            />

            {resume ? (
              <>
                <div className="ra-upload-icon success">
                  <FileText size={27} />
                </div>

                <strong>{resume.name}</strong>

                <span>
                  {(resume.size / 1024 / 1024).toFixed(2)} MB
                  {" · "}Ready to analyze
                </span>

                <button
                  type="button"
                  className="ra-remove-file"
                  onClick={removeResume}
                  aria-label="Remove resume"
                >
                  <X size={15} />
                  Remove
                </button>
              </>
            ) : (
              <>
                <div className="ra-upload-icon">
                  <Upload size={27} />
                </div>

                <strong>
                  Drag and drop your resume here
                </strong>

                <span>or click to browse files</span>

                <small>
                  PDF or DOCX · Maximum file size 10 MB
                </small>
              </>
            )}
          </div>
        </section>

        <section className="ra-card ra-jd-card">
          <SectionHeader
            icon={BriefcaseBusiness}
            title="Job Description"
            description="Paste the job description you want to target."
            color="blue"
          />

          <textarea
            className="ra-jd-input"
            value={jobDescription}
            onChange={(event) => {
              setJobDescription(event.target.value);
              setAnalysis(null);
              setError("");
            }}
            placeholder={`Paste the complete job description here...

Example:
We are looking for a Python Developer with experience in FastAPI, SQL, REST APIs, Git and cloud technologies...`}
            maxLength={MAX_JD_LENGTH}
            required
          />

          <div className="ra-character-count">
            {jobDescription.length.toLocaleString()} / 30,000 characters
          </div>
        </section>

        {/* ERROR */}

        {error && (
          <div className="ra-error" role="alert">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {/* SUBMIT */}

        <div className="ra-submit-row">
          <button
            type="submit"
            className="ra-analyze-button"
            disabled={loading}
          >
            {loading ? (
              <>
                <LoaderCircle
                  className="ra-spinner"
                  size={19}
                />
                Analyzing Resume...
              </>
            ) : (
              <>
                <Sparkles size={18} />
                Analyze My Resume
              </>
            )}
          </button>

          <span>
            <ShieldCheck size={15} />
            Your resume is analyzed for this request.
          </span>
        </div>
      </form>

      {/* LOADING */}

      {loading && (
        <div className="ra-loading-card">
          <LoaderCircle
            className="ra-spinner"
            size={35}
          />

          <h3>Analyzing your resume...</h3>

          <p>
            Extracting skills, matching keywords and
            generating AI insights.
          </p>
        </div>
      )}

      {/* RESULTS */}

      {analysis && (
        <AnalysisResults
          analysis={analysis}
          filename={resume?.name || "Resume"}
        />
      )}
    </div>
  );
}
