
import axios from "axios";

// ========================================
// API CONFIGURATION
// ========================================

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "http://127.0.0.1:8000",

  timeout: 120000,

  headers: {
    Accept: "application/json",
  },
});

// ========================================
// AUTH TOKEN INTERCEPTOR
// ========================================

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("hireready_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ========================================
// ERROR MESSAGE HELPER
// ========================================

const getErrorMessage = (error) => {
  const response = error.response;
  const data = response?.data;

  if (!response) {
    if (error.request) {
      return "Cannot connect to HireReady AI backend. Check whether the backend is running.";
    }

    return error.message || "Something went wrong.";
  }

  const detail = data?.detail;

  // FastAPI validation errors
  if (Array.isArray(detail)) {
    return detail
      .map((item) => {
        const field = Array.isArray(item.loc)
          ? item.loc.join(".")
          : "field";

        return `${field}: ${item.msg || "Invalid value"}`;
      })
      .join("\n");
  }

  // Normal string error
  if (typeof detail === "string") {
    return detail;
  }

  // Custom backend error object
  if (detail && typeof detail === "object") {
    const providerResponse = detail.provider_response;

    if (providerResponse) {
      let parsedProviderResponse = providerResponse;

      if (typeof providerResponse === "string") {
        try {
          parsedProviderResponse = JSON.parse(providerResponse);
        } catch {
          parsedProviderResponse = providerResponse;
        }
      }

      const providerMessage =
        typeof parsedProviderResponse === "object"
          ? parsedProviderResponse?.message ||
            parsedProviderResponse?.error ||
            JSON.stringify(parsedProviderResponse)
          : parsedProviderResponse;

      return [
        detail.message || "External API request failed.",
        detail.provider_status
          ? `Provider status: ${detail.provider_status}`
          : "",
        providerMessage,
      ]
        .filter(Boolean)
        .join("\n");
    }

    return (
      detail.message ||
      detail.error ||
      JSON.stringify(detail)
    );
  }

  if (typeof data?.message === "string") {
    return data.message;
  }

  return (
    `Request failed with status ${response.status}. ` +
    (response.statusText || "Please try again.")
  );
};

// ========================================
// ERROR HANDLING
// ========================================

api.interceptors.response.use(
  (response) => response,

  (error) => {
    error.message = getErrorMessage(error);

    // Log useful debugging information
    if (error.response) {
      console.error("HireReady API Error:", {
        url: error.config?.url,
        method: error.config?.method,
        status: error.response.status,
        response: error.response.data,
      });
    } else {
      console.error("HireReady Network Error:", error.message);
    }

    return Promise.reject(error);
  }
);

// ========================================
// AUTHENTICATION APIs
// ========================================

export const signupUser = (data) =>
  api.post("/api/auth/signup", data);

export const loginUser = (data) =>
  api.post("/api/auth/login", data);

export const getCurrentUser = () =>
  api.get("/api/auth/me");

export const logoutUser = () => {
  localStorage.removeItem("hireready_token");
};

// ========================================
// EXISTING RESUME APIs
// ========================================

export const analyzeResume = (formData) =>
  api.post("/api/analyze-jd", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

// ========================================
// EXISTING INTERVIEW APIs
// ========================================

export const generateInterviewQuestions = (data) =>
  api.post("/api/interview/generate-questions", data);

export const conductMockInterview = (data) =>
  api.post("/api/interview/mock-interview", data);

export const generateInterviewScorecard = (data) =>
  api.post("/api/interview/scorecard", data);

// ========================================
// CAREER TOOL 1
// AI RESUME BUILDER
// ========================================

export const buildCareerResume = (data) =>
  api.post("/api/career-tools/resume-builder", data);

// ========================================
// CAREER TOOL 2
// COVER LETTER GENERATOR
// ========================================

export const generateCoverLetter = (data) =>
  api.post("/api/career-tools/cover-letter", data);

// ========================================
// CAREER TOOL 3
// LINKEDIN PROFILE OPTIMIZER
// ========================================

export const optimizeLinkedIn = (data) =>
  api.post("/api/career-tools/linkedin-optimizer", data);

// ========================================
// CAREER TOOL 4
// CAREER ROADMAP
// ========================================

export const generateCareerRoadmap = (data) =>
  api.post("/api/career-tools/career-roadmap", data);

// ========================================
// CAREER TOOL 5
// REAL-TIME JOB SEARCH
// ========================================

export const searchJobs = (params) =>
  api.get("/api/career-tools/job-search", {
    params,
  });

// ========================================
// CAREER TOOL 6
// APPLICATION TRACKER
// ========================================

export const createApplication = (data) =>
  api.post("/api/career-tools/applications", data);

export const getApplications = () =>
  api.get("/api/career-tools/applications");

export const updateApplication = (id, data) =>
  api.patch(`/api/career-tools/applications/${id}`, data);

export const deleteApplication = (id) =>
  api.delete(`/api/career-tools/applications/${id}`);

// ========================================
// CAREER TOOL 7
// INTERVIEW PREPARATION
// ========================================

export const prepareInterview = (data) =>
  generateInterviewQuestions(data);

// ========================================
// CAREER TOOL 8
// JOB DESCRIPTION MATCHER
// ========================================

export const matchJobDescription = (formData) =>
  analyzeResume(formData);

// ========================================
// DEFAULT EXPORT
// ========================================

export default api;
