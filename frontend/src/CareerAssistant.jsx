
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

import {
  Bot,
  X,
  Send,
  MessageCircle,
  Sparkles,
  User,
  Trash2,
  Minimize2
} from "lucide-react";

import "./CareerAssistant.css";

const API_URL = "https://jobsphere-backend-6v1x.onrender.com";

function CareerAssistant() {

  // Chatbot states
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const previousAccount = useRef(null);

  const location = useLocation();

  // Get logged-in user details
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const token = localStorage.getItem("token");
  const role = user?.role;

  // Identify the current logged-in account
  const accountKey = `${token || ""}_${user?._id || user?.id || ""}_${role || ""}`;

  // Check authentication
  const isAuthenticated =
    Boolean(token) &&
    ["seeker", "recruiter"].includes(role);

  // Clear chat when account changes
  useEffect(() => {

    if (previousAccount.current !== accountKey) {

      setMessages([]);
      setInput("");
      setIsOpen(false);
      setIsMinimized(false);

      previousAccount.current = accountKey;
    }

  }, [accountKey, location.pathname]);

  // Different welcome messages for different roles
  const welcomeMessage =
    role === "recruiter"
      ? "Hi! I can help you write job descriptions, prepare interview questions and improve recruitment."
      : "Hi! I can help you with resumes, job searches, interview preparation and career growth.";

  // Suggested questions
  const suggestions =
    role === "recruiter"
      ? [
          "Write a job description",
          "Suggest interview questions",
          "Hiring tips for freshers"
        ]
      : [
          "Improve my resume",
          "Prepare me for interviews",
          "Suggest skills to learn"
        ];

  // Automatically scroll to the latest message
  useEffect(() => {

    if (isOpen && !isMinimized) {
      messagesEndRef.current?.scrollIntoView({
        behavior: "smooth"
      });
    }

  }, [messages, loading, isOpen, isMinimized]);

  // Focus on input when chat opens
  useEffect(() => {

    if (isOpen && !isMinimized) {
      inputRef.current?.focus();
    }

  }, [isOpen, isMinimized]);

  // Send message to backend
  const sendMessage = async (messageText = input) => {

    const text = messageText.trim();

    if (!text || loading) return;

    const updatedMessages = [
      ...messages,
      { role: "user", text: text }
    ];

    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {

      const response = await fetch(
        `${API_URL}/api/career-assistant`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },

          body: JSON.stringify({
            messages: updatedMessages.slice(-12)
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to get response.");
      }

      // Display AI response
      setMessages((prev) => [
        ...prev,
        { role: "model", text: data.reply }
      ]);

    } catch (error) {

      // Display error message
      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          text: error.message || "Something went wrong."
        }
      ]);

    } finally {
      setLoading(false);
    }
  };

  // Clear conversation manually
  const clearChat = () => {
    setMessages([]);
    setInput("");
  };

  // Hide chatbot if user is not logged in
  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="career-assistant-container">

      {/* Floating chatbot button */}
      {!isOpen && (
        <button
          className="career-assistant-float"
          onClick={() => setIsOpen(true)}
          aria-label="Open Career Assistant"
        >
          <MessageCircle size={25} />
          <span className="assistant-float-dot"></span>
        </button>
      )}

      {/* Chat window */}
      {isOpen && (
        <div
          className={`career-assistant-window ${
            isMinimized ? "assistant-minimized" : ""
          }`}
        >

          {/* Header */}
          <div className="assistant-header">

            <div className="assistant-header-info">

              <div className="assistant-avatar">
                <Bot size={24} />
              </div>

              <div>
                <h3>JobSphere Assistant</h3>
                <p>
                  <span className="assistant-online-dot"></span>
                  AI Career Assistant · {role}
                </p>
              </div>

            </div>

            <div className="assistant-header-actions">

              <button
                onClick={clearChat}
                title="Clear conversation"
                aria-label="Clear conversation"
              >
                <Trash2 size={17} />
              </button>

              <button
                onClick={() => setIsMinimized(!isMinimized)}
                title="Minimize"
                aria-label="Minimize chat"
              >
                <Minimize2 size={17} />
              </button>

              <button
                onClick={() => {
                  setIsOpen(false);
                  setIsMinimized(false);
                }}
                title="Close"
                aria-label="Close chat"
              >
                <X size={20} />
              </button>

            </div>
          </div>

          {!isMinimized && (
            <>

              {/* Chat messages */}
              <div className="assistant-messages">

                {messages.length === 0 && (
                  <div className="assistant-welcome">

                    <div className="assistant-welcome-icon">
                      <Sparkles size={30} />
                    </div>

                    <h3>How can I help you?</h3>

                    <p>{welcomeMessage}</p>

                    <div className="assistant-suggestions">

                      <span>Try asking</span>

                      {suggestions.map((suggestion) => (
                        <button
                          key={suggestion}
                          onClick={() => sendMessage(suggestion)}
                          disabled={loading}
                        >
                          {suggestion}
                        </button>
                      ))}

                    </div>
                  </div>
                )}

                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={`assistant-message-row ${
                      message.role === "user"
                        ? "user-message-row"
                        : "bot-message-row"
                    }`}
                  >

                    {message.role === "model" && (
                      <div className="assistant-message-avatar">
                        <Bot size={17} />
                      </div>
                    )}

                    <div className="assistant-message-bubble">
                      {message.text}
                    </div>

                    {message.role === "user" && (
                      <div className="assistant-message-avatar user-avatar">
                        <User size={17} />
                      </div>
                    )}

                  </div>
                ))}

                {/* Loading animation */}
                {loading && (
                  <div className="assistant-message-row bot-message-row">

                    <div className="assistant-message-avatar">
                      <Bot size={17} />
                    </div>

                    <div className="assistant-typing">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>

                  </div>
                )}

                <div ref={messagesEndRef}></div>

              </div>

              {/* Message input */}
              <form
                className="assistant-input-area"
                onSubmit={(e) => {
                  e.preventDefault();
                  sendMessage();
                }}
              >

                <input
                  ref={inputRef}
                  type="text"
                  placeholder="Ask anything about your career..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={loading}
                />

                <button
                  type="submit"
                  disabled={!input.trim() || loading}
                  aria-label="Send message"
                >
                  <Send size={19} />
                </button>

              </form>

              <p className="assistant-footer-text">
                AI-generated responses may not always be accurate.
              </p>

            </>
          )}

        </div>
      )}

    </div>
  );
}

export default CareerAssistant;
