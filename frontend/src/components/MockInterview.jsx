import { useState } from 'react'
import { Play, Send, Bot, Loader2, Trophy, AlertCircle, RotateCcw } from 'lucide-react'
import { conductMockInterview, generateInterviewScorecard } from '../services/api'

const styles = `
.mi { max-width: 900px; margin: 0 auto; display: flex; flex-direction: column; gap: 24px; color: #151b30; line-height: 1.5; }
.mi * { box-sizing: border-box; }
.mi h1 { margin: 0; font-size: 30px; }
.mi h2 { margin: 0; font-size: 20px; }
.mi h3 { margin: 0 0 8px; font-size: 16px; }
.mi p { margin: 0; }
.mi .mi-muted { color: #667085; font-size: 14px; }
.mi .mi-card { display: flex; flex-direction: column; gap: 20px; padding: 28px; background: #fff; border: 1px solid #e5e7f0; border-radius: 18px; box-shadow: 0 8px 30px rgba(20,30,60,.05); }
.mi label { display: block; margin-bottom: 8px; font-size: 14px; font-weight: 600; }
.mi input, .mi textarea { display: block; width: 100%; padding: 12px 14px; border: 1px solid #d5d8e5; border-radius: 10px; background: #fbfbfe; font: inherit; font-size: 14px; color: inherit; resize: vertical; }
.mi input:focus, .mi textarea:focus { outline: 3px solid rgba(91,80,224,.25); border-color: #5b50e0; }
.mi button { display: flex; justify-content: center; align-items: center; gap: 8px; width: 100%; padding: 14px 24px; border: 0; border-radius: 10px; background: #5b50e0; color: #fff; font: inherit; font-size: 15px; font-weight: 600; cursor: pointer; }
.mi button:hover:not(:disabled) { background: #473dc5; }
.mi button:focus-visible { outline: 3px solid #a5a0f5; outline-offset: 2px; }
.mi button:disabled { opacity: .6; cursor: not-allowed; }
.mi .mi-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.mi .mi-start { justify-content: flex-start; }
.mi .mi-pill { padding: 5px 13px; border-radius: 99px; background: #efedff; color: #5b50e0; font-size: 13px; font-weight: 600; }
.mi .mi-box { padding: 18px; border-radius: 12px; background: #f6f7fc; white-space: pre-line; }
.mi .mi-good { background: #ecfdf3; color: #067647; }
.mi .mi-error { display: flex; gap: 10px; padding: 14px; border-radius: 10px; background: #fef3f2; color: #b42318; }
.mi .mi-center { text-align: center; }
.mi .mi-score { font-size: 46px; font-weight: 700; color: #5b50e0; }
.mi .mi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px; }
.mi ul { margin: 0; padding-left: 22px; list-style: disc; }
.mi .mi-spin { animation: mi-spin 1s linear infinite; }
@keyframes mi-spin { to { transform: rotate(360deg); } }
@media (max-width: 500px) { .mi .mi-card { padding: 18px; } }
`

function MockInterview() {
  const [resumeText, setResumeText] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [role, setRole] = useState('Junior AI Engineer')
  const [history, setHistory] = useState([])
  const [userAnswer, setUserAnswer] = useState('')
  const [questionNumber, setQuestionNumber] = useState(1)
  const [totalQuestions] = useState(5)
  const [started, setStarted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [scorecard, setScorecard] = useState(null)
  const [feedback, setFeedback] = useState(null)

  const currentQuestion =
    history.length > 0 ? history[history.length - 1].interviewer_message : ''

  const startInterview = async () => {
    if (resumeText.trim().length < 20) {
      setError('Please enter your complete resume text.')
      return
    }
    if (jobDescription.trim().length < 20) {
      setError('Please enter a valid job description.')
      return
    }
    if (!role.trim()) {
      setError('Please enter a target job role.')
      return
    }

    setLoading(true)
    setError('')
    setHistory([])
    setFeedback(null)
    setScorecard(null)

    try {
      const response = await conductMockInterview({
        resume_text: resumeText,
        job_description: jobDescription,
        role,
        history: [],
        latest_answer: '',
        question_number: 1,
        total_questions: totalQuestions,
      })

      if (!response.success || !response.interview) {
        throw new Error('Invalid response from AI interviewer.')
      }

      const firstQuestion = response.interview.interviewer_message
      if (!firstQuestion) {
        throw new Error('AI did not generate the first question.')
      }

      setHistory([{ interviewer_message: firstQuestion, user_answer: '' }])
      setStarted(true)
      setQuestionNumber(1)
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Failed to start interview.')
    } finally {
      setLoading(false)
    }
  }

  const submitAnswer = async () => {
    if (!userAnswer.trim()) {
      setError('Please enter your answer.')
      return
    }

    setLoading(true)
    setError('')

    try {
      const updatedHistory = history.map((item, index) =>
        index === history.length - 1
          ? { ...item, user_answer: userAnswer.trim() }
          : item
      )

      const response = await conductMockInterview({
        resume_text: resumeText,
        job_description: jobDescription,
        role,
        history: updatedHistory,
        latest_answer: userAnswer.trim(),
        question_number: questionNumber,
        total_questions: totalQuestions,
      })

      if (!response.success || !response.interview) {
        throw new Error('Invalid response from AI interviewer.')
      }

      const interview = response.interview
      setFeedback(interview.feedback || '')

      // Scorecard fail ho to answer box mein rahe, taaki dobara submit ho sake.
      if (interview.is_complete) {
        await getScorecard(updatedHistory)
        setHistory(updatedHistory)
        setUserAnswer('')
        return
      }

      const nextQuestion = interview.next_question || interview.interviewer_message
      if (!nextQuestion) {
        throw new Error('AI did not generate the next question.')
      }

      setHistory([
        ...updatedHistory,
        { interviewer_message: nextQuestion, user_answer: '' },
      ])
      setUserAnswer('')
      setQuestionNumber((prev) => prev + 1)
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Failed to submit answer.')
    } finally {
      setLoading(false)
    }
  }

  const getScorecard = async (finalHistory) => {
    const response = await generateInterviewScorecard({
      resume_text: resumeText,
      job_description: jobDescription,
      role,
      history: finalHistory,
    })

    if (!response.success || !response.scorecard) {
      throw new Error('Unable to generate interview scorecard.')
    }

    setScorecard(response.scorecard)
    setStarted(false)
  }

  const resetInterview = () => {
    setHistory([])
    setUserAnswer('')
    setQuestionNumber(1)
    setStarted(false)
    setScorecard(null)
    setFeedback(null)
    setError('')
  }

  return (
    <div className="mi">
      <style>{styles}</style>

      <div>
        <h1>AI Mock Interview</h1>
        <p className="mi-muted">Practice real-world interviews with your AI interviewer.</p>
      </div>

      {error && (
        <div className="mi-error" role="alert">
          <AlertCircle size={20} />
          {typeof error === 'string' ? error : 'Invalid input. Please check your details.'}
        </div>
      )}

      {!started && !scorecard && (
        <div className="mi-card">
          <h2>Interview Setup</h2>
          <div>
            <label htmlFor="mi-role">Target Job Role</label>
            <input id="mi-role" value={role} onChange={(e) => setRole(e.target.value)}
              placeholder="Junior AI Engineer" />
          </div>
          <div>
            <label htmlFor="mi-resume">Resume Text</label>
            <textarea id="mi-resume" rows={7} value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Paste your complete resume text here..." />
          </div>
          <div>
            <label htmlFor="mi-jd">Job Description</label>
            <textarea id="mi-jd" rows={6} value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the target job description..." />
          </div>
          <button onClick={startInterview} disabled={loading}>
            {loading ? <Loader2 className="mi-spin" size={20} /> : <Play size={20} />}
            {loading ? 'Starting Interview...' : 'Start Mock Interview'}
          </button>
        </div>
      )}

      {started && (
        <div className="mi-card">
          <div className="mi-row">
            <h2>Interview Session</h2>
            <span className="mi-pill">Question {questionNumber} / {totalQuestions}</span>
          </div>

          <div className="mi-box">
            <div className="mi-row mi-start">
              <Bot color="#5b50e0" />
              <strong>AI Interviewer</strong>
              <span className="mi-muted">{role} Interview</span>
            </div>
            <p>{currentQuestion}</p>
          </div>

          {feedback && (
            <div className="mi-box mi-good">
              <h3>Previous Answer Feedback</h3>
              <p>{feedback}</p>
            </div>
          )}

          <div>
            <label htmlFor="mi-answer">Your Answer</label>
            <textarea id="mi-answer" rows={6} value={userAnswer} disabled={loading}
              onChange={(e) => setUserAnswer(e.target.value)}
              placeholder="Type your answer here..." />
          </div>

          <button onClick={submitAnswer} disabled={loading}>
            {loading ? <Loader2 className="mi-spin" size={20} /> : <Send size={18} />}
            {loading ? 'Evaluating Answer...' : 'Submit Answer'}
          </button>
        </div>
      )}

      {scorecard && (
        <div className="mi-card">
          <div className="mi-center">
            <Trophy color="#eab308" size={48} />
            <h2>Interview Completed!</h2>
            <p className="mi-muted">Your AI interview performance report</p>
          </div>

          <div className="mi-box mi-center">
            <p className="mi-muted">Overall Score</p>
            <p className="mi-score">{scorecard.overall_score ?? 0}/100</p>
            <p>{scorecard.verdict}</p>
          </div>

          <div className="mi-grid">
            {[
              ['Technical Knowledge', scorecard.technical_knowledge],
              ['Communication Skills', scorecard.communication_skills],
              ['Problem Solving', scorecard.problem_solving],
              ['Answer Relevance', scorecard.answer_relevance],
            ].map(([label, value]) => (
              <div key={label} className="mi-box">
                <p className="mi-muted">{label}</p>
                <h2>{value ?? 0}/100</h2>
              </div>
            ))}
          </div>

          {[
            ['Strengths', scorecard.strengths],
            ['Areas to Improve', scorecard.weaknesses],
            ['Improvement Plan', scorecard.improvement_plan],
            ['Recommended Topics', scorecard.topic_recommendations],
          ].map(([title, items]) => (
            <div key={title}>
              <h3>{title}</h3>
              <ul>
                {(items || []).map((item, index) => <li key={index}>{item}</li>)}
              </ul>
            </div>
          ))}

          {scorecard.final_feedback && (
            <div className="mi-box">
              <h3>Final Feedback</h3>
              <p>{scorecard.final_feedback}</p>
            </div>
          )}

          <button onClick={resetInterview}>
            <RotateCcw size={18} />
            Start New Interview
          </button>
        </div>
      )}
    </div>
  )
}

export default MockInterview