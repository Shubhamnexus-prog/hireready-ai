
import { useState } from "react";

import {
  Sparkles,
  LoaderCircle,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Copy,
  Check,
  FileText,
  BriefcaseBusiness,
  Target,
  Lightbulb,
  Hash,
  ShieldCheck,
  BrainCircuit,
  Clock,
  X,
} from "lucide-react";

import { generateInterviewQuestions } from "../services/api";
import "./InterviewQuestions.css";

const QUESTION_OPTIONS = [5, 10, 15, 20];

function AnswerBlock({ title, content, icon }) {
  if (!content) return null;

  return (
    <div className="iq-answer-block">
      <h4>
        {icon}
        {title}
      </h4>

      <p>{content}</p>
    </div>
  );
}

function QuestionCard({
  question,
  index,
  expanded,
  onToggle,
}) {
  const difficulty = (
    question.difficulty || "General"
  ).toLowerCase();

  return (
    <article className="iq-question-card">
      <button
        type="button"
        className="iq-question-toggle"
        onClick={onToggle}
        aria-expanded={expanded}
      >
        <div className="iq-question-left">
          <div className="iq-question-number">
            {question.question_number || index + 1}
          </div>

          <div className="iq-question-info">
            <h3>{question.question || "Question unavailable"}</h3>

            <div className="iq-tags">
              <span className="iq-category">
                {question.category || "General"}
              </span>

              <span
                className={`iq-difficulty ${difficulty}`}
              >
                {question.difficulty || "Not specified"}
              </span>
            </div>
          </div>
        </div>

        <div className="iq-chevron">
          {expanded ? (
            <ChevronUp size={21} />
          ) : (
            <ChevronDown size={21} />
          )}
        </div>
      </button>

      {expanded && (
        <div className="iq-answer-content">
          <AnswerBlock
            title="Ideal Answer"
            content={question.ideal_answer}
            icon={<Lightbulb size={18} />}
          />

          <AnswerBlock
            title="Why Recruiter Asks"
            content={question.why_recruiter_asks}
            icon={<Target size={18} />}
          />

          <AnswerBlock
            title="Follow-up Question"
            content={question.follow_up_question}
            icon={<MessageSquare size={18} />}
          />

          {!question.ideal_answer &&
            !question.why_recruiter_asks &&
            !question.follow_up_question && (
              <p className="iq-empty-text">
                Additional answer details are not available.
              </p>
            )}
        </div>
      )}
    </article>
  );
}

export default function InterviewQuestions() {
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [role, setRole] = useState("AI Engineer");
  const [totalQuestions, setTotalQuestions] = useState("10");

  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState({});
  const [copied, setCopied] = useState(false);

  const handleGenerate = async (event) => {
    event.preventDefault();

    if (loading) return;

    setError("");
    setQuestions([]);
    setExpanded({});
    setCopied(false);

    if (resumeText.trim().length < 20) {
      setError(
        "Please enter at least 20 characters of resume text."
      );
      return;
    }

    if (jobDescription.trim().length < 20) {
      setError(
        "Please enter a job description of at least 20 characters."
      );
      return;
    }

    if (!role.trim()) {
      setError("Please enter your target job role.");
      return;
    }

    try {
      setLoading(true);

      const response = await generateInterviewQuestions({
        resume_text: resumeText.trim(),
        job_description: jobDescription.trim(),
        role: role.trim(),
        total_questions: Number(totalQuestions),
      });

      const generated =
        response?.questions ||
        response?.data?.questions ||
        response?.data?.data?.questions;

      if (
        response?.success !== true ||
        !Array.isArray(generated)
      ) {
        throw new Error(
          response?.message ||
          "Unexpected response from interview API."
        );
      }

      if (generated.length === 0) {
        throw new Error(
          "No questions were generated. Please try again."
        );
      }

      setQuestions(generated);
    } catch (err) {
      console.error("Interview question generation error:", err);

      const detail = err.response?.data?.detail;

      let message;

      if (typeof detail === "string") {
        message = detail;
      } else if (Array.isArray(detail)) {
        message = detail
          .map((item) => item.msg || "Invalid input")
          .join(", ");
      } else if (detail && typeof detail === "object") {
        message = detail.message || JSON.stringify(detail);
      } else if (!err.response) {
        message =
          "Cannot connect to backend. Please check whether the server is running.";
      } else {
        message =
          err.message ||
          "Unable to generate interview questions.";
      }

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const toggleQuestion = (index) => {
    setExpanded((previous) => ({
      ...previous,
      [index]: !previous[index],
    }));
  };

  const expandAll = () => {
    const allExpanded = {};

    questions.forEach((_, index) => {
      allExpanded[index] = true;
    });

    setExpanded(allExpanded);
  };

  const collapseAll = () => {
    setExpanded({});
  };

  const copyQuestions = async () => {
    if (!questions.length) return;

    const content = questions
      .map((question, index) => {
        return `
${index + 1}. ${question.question || ""}

Category: ${question.category || "General"}
Difficulty: ${question.difficulty || "Not specified"}

Ideal Answer:
${question.ideal_answer || "Not available"}

Why Recruiter Asks:
${question.why_recruiter_asks || "Not available"}

Follow-up:
${question.follow_up_question || "Not available"}
`;
      })
      .join("\n--------------------------------\n");

    try {
      await navigator.clipboard.writeText(content);

      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setError(
        "Clipboard access failed. Please copy the questions manually."
      );
    }
  };

  const clearForm = () => {
    setResumeText("");
    setJobDescription("");
    setRole("AI Engineer");
    setTotalQuestions("10");
    setQuestions([]);
    setExpanded({});
    setError("");
    setCopied(false);
  };

  return (
    <div className="iq-page">

      {/* PAGE HEADER */}

      <header className="iq-header">
        <div>
          <div className="iq-eyebrow">
            <Sparkles size={16} />
            AI POWERED PREPARATION
          </div>

          <h1>Interview Questions</h1>

          <p>
            Prepare smarter with personalized interview questions
            generated from your resume and target job description.
          </p>
        </div>

        <div className="iq-assistant-badge">
          <BrainCircuit size={19} />
          AI Interview Assistant
        </div>
      </header>

      {/* HERO SECTION */}

      <section className="iq-hero">
        <div className="iq-hero-content">
          <span className="iq-hero-label">
            PERSONALIZED INTERVIEW PREPARATION
          </span>

          <h2>
            Get interview-ready
            <br />
            with AI
          </h2>

          <p>
            Analyze your skills, understand job requirements
            and practice questions that recruiters are likely
            to ask.
          </p>

          <div className="iq-hero-points">
            <span>
              <Check size={15} />
              Resume Based
            </span>

            <span>
              <Check size={15} />
              Job Specific
            </span>

            <span>
              <Check size={15} />
              AI Generated
            </span>
          </div>
        </div>

        <div className="iq-hero-visual">
          <div className="iq-hero-visual-icon">
            <BrainCircuit size={65} />
          </div>

          <div className="iq-hero-floating-card">
            <Sparkles size={17} />
            Smart Interview Preparation
          </div>
        </div>
      </section>

      {/* MAIN FORM */}

      <form
        className="iq-form"
        onSubmit={handleGenerate}
      >
        <div className="iq-form-heading">
          <div className="iq-heading-icon">
            <FileText size={22} />
          </div>

          <div>
            <h3>Interview Information</h3>
            <p>
              Add your resume and target job details to generate
              personalized questions.
            </p>
          </div>

          <button
            type="button"
            className="iq-clear-button"
            onClick={clearForm}
            disabled={loading}
          >
            <X size={15} />
            Clear
          </button>
        </div>

        {/* RESUME FIELD */}

        <div className="iq-field">
          <div className="iq-label-row">
            <label htmlFor="iq-resume">
              <FileText size={17} />
              Resume Text <span>*</span>
            </label>

            <small>
              {resumeText.length.toLocaleString()} characters
            </small>
          </div>

          <textarea
            id="iq-resume"
            className="iq-textarea iq-resume-textarea"
            value={resumeText}
            onChange={(event) => {
              setResumeText(event.target.value);
              setError("");
            }}
            placeholder={`Paste your resume text here...

Include:
• Technical skills
• Education
• Projects
• Work experience
• Certifications`}
            maxLength={30000}
            required
            disabled={loading}
          />

          <p className="iq-helper">
            Add your complete resume content for better
            personalized interview questions.
          </p>
        </div>

        {/* JOB DESCRIPTION FIELD */}

        <div className="iq-field">
          <div className="iq-label-row">
            <label htmlFor="iq-job-description">
              <BriefcaseBusiness size={17} />
              Job Description <span>*</span>
            </label>

            <small>
              {jobDescription.length.toLocaleString()} characters
            </small>
          </div>

          <textarea
            id="iq-job-description"
            className="iq-textarea iq-jd-textarea"
            value={jobDescription}
            onChange={(event) => {
              setJobDescription(event.target.value);
              setError("");
            }}
            placeholder={`Paste your target job description here...

Include:
• Required skills
• Job responsibilities
• Experience requirements
• Technical qualifications`}
            maxLength={30000}
            required
            disabled={loading}
          />

          <p className="iq-helper">
            Use the actual job description to improve question relevance.
          </p>
        </div>

        {/* CONFIGURATION */}

        <div className="iq-configuration">
          <div className="iq-config-heading">
            <Target size={20} />
            <div>
              <h3>Interview Configuration</h3>
              <p>Customize your interview preparation.</p>
            </div>
          </div>

          <div className="iq-config-grid">

            <div className="iq-field">
              <label htmlFor="iq-role">
                <BriefcaseBusiness size={16} />
                Target Role
              </label>

              <input
                id="iq-role"
                type="text"
                value={role}
                onChange={(event) => {
                  setRole(event.target.value);
                  setError("");
                }}
                placeholder="e.g. AI Engineer"
                maxLength={100}
                required
                disabled={loading}
              />
            </div>

            <div className="iq-field">
              <label htmlFor="iq-total-questions">
                <Hash size={16} />
                Number of Questions
              </label>

              <select
                id="iq-total-questions"
                value={totalQuestions}
                onChange={(event) =>
                  setTotalQuestions(event.target.value)
                }
                disabled={loading}
              >
                {QUESTION_OPTIONS.map((number) => (
                  <option key={number} value={number}>
                    {number} Questions
                  </option>
                ))}
              </select>
            </div>

          </div>
        </div>

        {/* ERROR */}

        {error && (
          <div className="iq-error" role="alert">
            <AlertCircle size={19} />
            <span>{error}</span>
          </div>
        )}

        {/* GENERATE BUTTON */}

        <div className="iq-submit-area">
          <button
            type="submit"
            className="iq-generate-button"
            disabled={loading}
          >
            {loading ? (
              <>
                <LoaderCircle
                  size={20}
                  className="iq-spin"
                />
                Generating Personalized Questions...
              </>
            ) : (
              <>
                <Sparkles size={20} />
                Generate Interview Questions
              </>
            )}
          </button>

          <p>
            <ShieldCheck size={15} />
            AI-powered preparation based on your supplied information.
          </p>
        </div>
      </form>

      {/* LOADING */}

      {loading && (
        <div className="iq-loading">
          <LoaderCircle
            size={34}
            className="iq-spin"
          />

          <h3>Generating your interview questions</h3>

          <p>
            AI is analyzing your resume and job requirements.
            This may take a few moments.
          </p>
        </div>
      )}

      {/* RESULTS */}

      {questions.length > 0 && (
        <section className="iq-results">

          <div className="iq-results-header">
            <div>
              <div className="iq-results-title">
                <MessageSquare size={23} />
                <h2>Generated Questions</h2>
              </div>

              <p>
                {questions.length} personalized questions
                generated for {role}.
              </p>
            </div>

            <div className="iq-results-actions">
              <button
                type="button"
                className="iq-copy-button"
                onClick={copyQuestions}
              >
                {copied ? (
                  <Check size={17} />
                ) : (
                  <Copy size={17} />
                )}

                {copied ? "Copied!" : "Copy All"}
              </button>
            </div>
          </div>

          {/* RESULTS SUMMARY */}

          <div className="iq-results-summary">
            <div>
              <MessageSquare size={19} />
              <span>
                {questions.length} Questions
              </span>
            </div>

            <div>
              <BriefcaseBusiness size={19} />
              <span>{role}</span>
            </div>

            <div>
              <Clock size={19} />
              <span>Personalized Practice</span>
            </div>
          </div>

          {/* EXPAND / COLLAPSE */}

          <div className="iq-expand-actions">
            <button
              type="button"
              onClick={expandAll}
            >
              Expand All
            </button>

            <button
              type="button"
              onClick={collapseAll}
            >
              Collapse All
            </button>
          </div>

          {/* QUESTION LIST */}

          <div className="iq-question-list">
            {questions.map((question, index) => (
              <QuestionCard
                key={question.question_number || index}
                question={question}
                index={index}
                expanded={Boolean(expanded[index])}
                onToggle={() => toggleQuestion(index)}
              />
            ))}
          </div>

          <div className="iq-results-footer">
            <Lightbulb size={19} />

            <p>
              Practice answering each question in your own words.
              Use the ideal answers as guidance rather than memorizing them.
            </p>
          </div>
        </section>
      )}

      {/* EMPTY STATE */}

      {!loading && questions.length === 0 && (
        <div className="iq-empty">
          <div className="iq-empty-icon">
            <MessageSquare size={30} />
          </div>

          <h3>Your interview questions will appear here</h3>

          <p>
            Enter your resume and job description above to generate
            personalized interview questions.
          </p>
        </div>
      )}

    </div>
  );
}
