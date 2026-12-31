<div align="center">

# HireReady AI
### Enterprise AI Ecosystem

**Intelligent Careers. Smarter Hiring. Better Futures.**

An AI-powered career development and recruitment platform designed to help job seekers prepare for opportunities with intelligent career tools.

</div>

---

## 📸 Application Screenshots

The following screenshots are from the current HireReady AI application.

### Account Registration
![HireReady AI registration page](<docs/Screenshot (133).png>)

### Login
![HireReady AI login page](<docs/Screenshot (134).png>)

### Dashboard
![HireReady AI dashboard](<docs\Screenshot (135).png>)

### AI Resume Analyzer
![HireReady AI resume analyzer](<docs\Screenshot (136).png>)

### Interview Questions
![HireReady AI interview questions](<docs\Screenshot (137).png>)

### Career Tools
![HireReady AI career tools](<docs\Screenshot (139).png>)


### AI Mock Interview

![HireReady AI Mock Interview](<docs\Screenshot (140).png>)


### AI Video Mock Interview

![HireReady AI  Video Mock Interview](<docs\Screenshot (141).png>)

---

## 🚀 About the Project

**HireReady AI** is an AI-powered career preparation platform. It brings resume analysis, interview preparation, job discovery and career assistance tools together in one application.

The project uses a React frontend and a Python FastAPI backend, with Google Gemini integration for AI-powered features.

## ✨ Features

### Resume Analysis
- Upload a resume in PDF or DOCX format.
- Extract resume content for analysis.
- Review ATS-related feedback and potential skill gaps.
- Add a target job description for more relevant analysis.

### Interview Preparation
- Generate role-specific interview questions.
- Prepare using resume and job-related information.
- Practice technical and behavioural interview topics.

### AI Mock Interview
- Practice interview questions with AI.
- Receive feedback on interview responses.

### Career Tools
- AI Resume Builder
- Cover Letter Generator
- LinkedIn Profile Optimizer
- Career Roadmap Generator
- Job Search
- Application Tracker
- Interview Preparation
- Job Description Matching

### Job Search Integration
- JSearch API integration through RapidAPI.
- Search for job opportunities using role and location.

### Account and Authentication
- User registration and login.
- JWT-based authentication.
- Protected application features.

> Feature availability depends on the current backend configuration and connected API credentials.

---

## 🧰 Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, JavaScript, Vite |
| Backend | Python, FastAPI |
| AI | Google Gemini API |
| Database / ORM | SQLAlchemy and configured database |
| Authentication | JWT |
| Job Search | JSearch API via RapidAPI |
| API Style | REST API |
| Developer Tools | Visual Studio Code, Git, GitHub |

---

## 🏗️ Project Structure

```text
HireReady-AI/
│
├── backend/
│   ├── app/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── models/
│   │   ├── config.py
│   │   └── main.py
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── docs/
│   └── screenshots/
│       ├── register-page.webp
│       ├── login-page.webp
│       ├── dashboard.webp
│       ├── resume-analyzer.webp
│       ├── interview-questions.webp
│       └── career-tools.webp
│
├── .gitignore
└── README.md
```

*This is a high-level structure. Your actual project may contain additional files and folders.*

---

## ⚙️ Getting Started

### Prerequisites

- Python 3.11 or later
- Node.js and npm
- Git
- Google Gemini API key
- RapidAPI JSearch API key (for job search functionality)

### 1. Clone the repository

```bash
git clone https://github.com/Shubhamnexus-prog/HireReady-AI.git
cd HireReady-AI
```

### 2. Set up the backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Create a `backend/.env` file and add the environment variables required by your backend configuration. For example:

```env
GEMINI_API_KEY=your_gemini_api_key
JSEARCH_API_KEY=your_rapidapi_key
```

Add any additional database, JWT, or LiveAvatar settings required by your local configuration. Do not use real secret values in this README.

Run the backend from the `backend` directory:

```powershell
python -m uvicorn app.main:app --reload
```

Backend: `http://127.0.0.1:8000`

Interactive API documentation: `http://127.0.0.1:8000/docs`

### 3. Set up the frontend

Open a second terminal:

```powershell
cd frontend
npm install
```

Create a `frontend/.env` file:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Run the frontend:

```powershell
npm run dev
```

Frontend: `http://localhost:5173`

---

## 🔐 Environment Variables and Security

- Keep API keys and secrets in local `.env` files.
- Never commit `.env` files, passwords, tokens, or private credentials.
- Keep secret API keys on the backend; do not expose them through frontend variables.
- Use `.env.example` with placeholder values to document required configuration.
- Configure production CORS, HTTPS, and secure authentication before deployment.

---

## 🎯 Project Goals

- Make career preparation more accessible.
- Help candidates understand resume and job-description alignment.
- Support structured interview practice.
- Bring useful career tools into one platform.
- Use Generative AI to assist job seekers with career preparation.

## 🛣️ Future Improvements

- More detailed resume analytics and recommendations.
- Improved job matching and filtering.
- Expanded interview evaluation and performance reports.
- Additional skill-gap analysis and learning recommendations.
- Production deployment and monitoring.

---

## 👨‍💻 Author

**Shubham Gupta**  
Aspiring Software Developer | AI Engineer | Python Developer

- **GitHub:** [@Shubhamnexus-prog](https://github.com/Shubhamnexus-prog)
- **LinkedIn:** [Shubham Gupta](https://www.linkedin.com/in/shubham-gupta-2b04693a1/)

---

## ⭐ Support

If you find this project useful, consider giving the repository a star on GitHub.

<div align="center">

**HireReady AI — Enterprise AI Ecosystem**

*Building smarter career opportunities with Artificial Intelligence.*

</div>
