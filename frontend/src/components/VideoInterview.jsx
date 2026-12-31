
import { useRef, useState, useEffect } from "react";

import {
  LiveAvatarSession,
  SessionEvent,
  AgentEventsEnum,
} from "@heygen/liveavatar-web-sdk";

import "./VideoInterview.css";

export default function VideoInterview() {
  const videoRef = useRef(null);
  const sessionRef = useRef(null);
  const transcriptRef = useRef([]);

  const [status, setStatus] = useState("Ready to start");
  const [loading, setLoading] = useState(false);
  const [connected, setConnected] = useState(false);
  const [micEnabled, setMicEnabled] = useState(false);
  const [error, setError] = useState("");
  const [transcript, setTranscript] = useState([]);

  const addTranscript = (speaker, text) => {
    if (!text || !text.trim()) return;

    const entry = {
      speaker,
      text: text.trim(),
      time: new Date().toLocaleTimeString(),
    };

    transcriptRef.current = [
      ...transcriptRef.current,
      entry,
    ];

    setTranscript([...transcriptRef.current]);
  };

  // START INTERVIEW
  const startInterview = async () => {
    try {
      if (sessionRef.current) return;

      setLoading(true);
      setError("");
      setTranscript([]);
      transcriptRef.current = [];

      setStatus("Creating interview session...");

      const response = await fetch(
        "http://127.0.0.1:8000/api/liveavatar/create-session",
        { method: "POST" }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.detail?.message ||
          (typeof result.detail === "string"
            ? result.detail
            : JSON.stringify(result.detail)) ||
          "Session creation failed"
        );
      }

      if (!result.session_token) {
        throw new Error("Session token missing.");
      }

      const session = new LiveAvatarSession(
        result.session_token,
        {
          autoKeepAlive: true,
          voiceChat: {
            autoStart: false,
          },
        }
      );

      sessionRef.current = session;

      // Avatar video ready
      session.on(
        SessionEvent.SESSION_STREAM_READY,
        () => {
          if (videoRef.current) {
            session.attach(videoRef.current);
          }

          setConnected(true);
          setLoading(false);
          setStatus("AI interviewer connected");
        }
      );

      // Candidate speech transcript
      session.on(
        AgentEventsEnum.USER_TRANSCRIPTION,
        (event) => {
          addTranscript("You", event.text);
        }
      );

      // AI interviewer speech transcript
      session.on(
        AgentEventsEnum.AVATAR_TRANSCRIPTION,
        (event) => {
          addTranscript("AI Interviewer", event.text);
        }
      );

      // Session disconnected
      session.on(
        SessionEvent.SESSION_DISCONNECTED,
        (reason) => {
          console.log("Session disconnected:", reason);

          sessionRef.current = null;
          setConnected(false);
          setMicEnabled(false);
          setLoading(false);
          setStatus("Interview disconnected");
        }
      );

      setStatus("Connecting...");
      await session.start();

    } catch (err) {
      console.error("Interview error:", err);

      if (sessionRef.current) {
        try {
          await sessionRef.current.stop();
        } catch (stopError) {
          console.error(stopError);
        }

        sessionRef.current = null;
      }

      setError(err.message);
      setStatus("Connection failed");
      setConnected(false);
      setLoading(false);
    }
  };

  // ENABLE MICROPHONE
  const enableMicrophone = async () => {
    try {
      if (!sessionRef.current) {
        throw new Error("Start interview first.");
      }

      setError("");

      await sessionRef.current.voiceChat.start();

      setMicEnabled(true);
      setStatus("Microphone enabled");

    } catch (err) {
      console.error(err);
      setError(err.message);
    }
  };

  // END INTERVIEW
  const endInterview = async () => {
    try {
      const session = sessionRef.current;

      sessionRef.current = null;

      if (session) {
        await session.stop();
      }

      setConnected(false);
      setMicEnabled(false);
      setStatus("Interview ended");

    } catch (err) {
      setError(err.message);
    }
  };

  // DOWNLOAD TRANSCRIPT
  const downloadTranscript = () => {
    const content = transcriptRef.current
      .map(
        (item) =>
          `[${item.time}] ${item.speaker}: ${item.text}`
      )
      .join("\n\n");

    const blob = new Blob([content], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "HireReady_AI_Interview_Transcript.txt";
    link.click();

    URL.revokeObjectURL(url);
  };

  // CLEANUP
  useEffect(() => {
    return () => {
      const session = sessionRef.current;

      if (session) {
        sessionRef.current = null;
        session.stop().catch(console.error);
      }
    };
  }, []);

  return (
    <div className="video-interview-page">

      <div className="video-interview-header">
        <div>
          <h1>AI Video Interview</h1>
          <p>Practice with your real-time AI interviewer.</p>
        </div>

        <span className={connected ? "status connected" : "status"}>
          {status}
        </span>
      </div>

      {/* VIDEO */}
      <div className="interview-video-card">

        <div className="video-container">

          <video
            ref={videoRef}
            autoPlay
            playsInline
            className="avatar-video"
          />

          {!connected && (
            <div className="video-placeholder">
              <div className="avatar-placeholder-icon">AI</div>
              <h2>HireReady AI Interviewer</h2>
              <p>Start your interview to connect.</p>
            </div>
          )}

        </div>

        <div className="video-controls">

          {!connected ? (
            <button
              className="start-button"
              onClick={startInterview}
              disabled={loading}
            >
              {loading ? "Connecting..." : "Start Interview"}
            </button>
          ) : (
            <>
              <button
                className="mic-button"
                onClick={enableMicrophone}
                disabled={micEnabled}
              >
                {micEnabled ? "Microphone Enabled" : "Enable Microphone"}
              </button>

              <button
                className="end-button"
                onClick={endInterview}
              >
                End Interview
              </button>
            </>
          )}

        </div>

        {error && (
          <div className="error-message">{error}</div>
        )}

      </div>

      {/* TRANSCRIPT */}
      <div className="transcript-card">

        <div className="transcript-header">
          <div>
            <h2>Interview Transcript</h2>
            <p>Conversation between you and AI interviewer.</p>
          </div>

          <button
            onClick={downloadTranscript}
            disabled={transcript.length === 0}
          >
            Download Transcript
          </button>
        </div>

        <div className="transcript-messages">

          {transcript.length === 0 ? (
            <p className="empty-transcript">
              Your interview conversation will appear here.
            </p>
          ) : (
            transcript.map((item, index) => (
              <div
                className="transcript-message"
                key={index}
              >
                <div className="transcript-message-top">
                  <strong>{item.speaker}</strong>
                  <small>{item.time}</small>
                </div>

                <p>{item.text}</p>
              </div>
            ))
          )}

        </div>

      </div>

      {/* INSTRUCTIONS */}
      <div className="interview-instructions">
        <h3>Interview Instructions</h3>

        <ul>
          <li>Start your interview session.</li>
          <li>Enable your microphone.</li>
          <li>Answer questions clearly.</li>
          <li>Review your conversation transcript.</li>
          <li>Download your transcript after the interview.</li>
        </ul>
      </div>

    </div>
  );
}
