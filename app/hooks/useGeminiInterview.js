import { useState, useRef, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { getAuthToken } from "@/lib/firebase/authToken";

export const useGeminiInterview = (interviewId, interviewData) => {
  const [isCallActive, setIsCallActive] = useState(false);
  const [assistantSpeaking, setAssistantSpeaking] = useState(false);
  const [messages, setMessages] = useState([]);
  const [liveTranscript, setLiveTranscript] = useState("");
  const [error, setError] = useState("");
  const [sessionId, setSessionId] = useState(null);

  const recognitionRef = useRef(null);
  const silenceTimerRef = useRef(null);
  const synthRef = useRef(null);
  const isProcessingRef = useRef(false); // To prevent double submissions

  // Initialize Speech Synthesis
  useEffect(() => {
    if (typeof window !== "undefined") {
      synthRef.current = window.speechSynthesis;
    }
  }, []);

  // Initialize Speech Recognition
  const initSpeechRecognition = useCallback(() => {
    if (typeof window === "undefined") return null;

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("Speech Recognition not supported in this browser.");
      return null;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event) => {
      let interimTranscript = "";
      let finalTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }

      const currentTranscript = finalTranscript || interimTranscript;
      setLiveTranscript(currentTranscript);

      // Reset silence timer on any speech
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);

      // If we have a meaningful transcript, set a timer to process it
      if (
        currentTranscript.trim().length > 0 &&
        !assistantSpeaking &&
        !isProcessingRef.current
      ) {
        silenceTimerRef.current = setTimeout(() => {
          handleUserResponse(currentTranscript);
        }, 2000); // 2 seconds of silence triggers submission
      }
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error", event.error);
      if (event.error === "not-allowed") {
        setError("Microphone access denied.");
        stopCall();
      }
    };

    recognition.onend = () => {
      // Auto-restart if call is active and not processing/speaking
      if (isCallActive && !assistantSpeaking && !isProcessingRef.current) {
        try {
          recognition.start();
        } catch (e) {
          // Ignore generic start errors
        }
      }
    };

    return recognition;
  }, [isCallActive, assistantSpeaking]);

  // Start the Interview
  const startCall = async () => {
    if (isCallActive) return;

    try {
      setError("");

      // Get auth token
      const token = await getAuthToken();
      if (!token) throw new Error("Not authenticated");

      // Start session on backend
      const response = await fetch("/api/interview/gemini-chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          action: "start",
          interviewId,
        }),
      });

      const data = await response.json();

      if (!data.state) throw new Error(data.error);

      setSessionId(data.sessionId);
      setIsCallActive(true);

      // Initialize recognition
      recognitionRef.current = initSpeechRecognition();

      // Play opening message
      await speakResponse(data.message);

      // Start listening after speaking
      startListening();

      // Add to messages
      setMessages([
        {
          role: "model",
          transcript: data.message,
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      console.error("Failed to start interview:", err);
      setError(err.message || "Failed to start interview");
      toast.error("Failed to start interview");
    }
  };

  // Stop the Interview
  const stopCall = async () => {
    if (!isCallActive) return;

    setIsCallActive(false);

    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }

    if (synthRef.current) {
      synthRef.current.cancel();
    }

    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
    }

    // Notify backend
    if (sessionId) {
      const token = await getAuthToken();
      await fetch("/api/interview/gemini-chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          action: "end",
          sessionId,
        }),
      });
    }
  };

  // Handle User Response
  const handleUserResponse = async (text) => {
    if (isProcessingRef.current || !text.trim()) return;

    isProcessingRef.current = true;
    setLiveTranscript(""); // Clear live transcript

    // Stop listening temporarily
    if (recognitionRef.current) recognitionRef.current.stop();

    // Add user message to UI
    const newMessages = [
      ...messages,
      {
        role: "user",
        transcript: text,
        timestamp: new Date().toISOString(),
      },
    ];
    setMessages(newMessages);

    try {
      const token = await getAuthToken();
      const response = await fetch("/api/interview/gemini-chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          action: "message",
          sessionId,
          message: text,
        }),
      });

      const data = await response.json();

      if (data.state) {
        const aiMessage = {
          role: "model",
          transcript: data.message,
          timestamp: new Date().toISOString(),
        };
        setMessages([...newMessages, aiMessage]);

        await speakResponse(data.message);
      } else {
        toast.error("Failed to get AI response");
      }
    } catch (err) {
      console.error("Error sending message:", err);
      toast.error("Connection error");
    } finally {
      isProcessingRef.current = false;
      // Resume listening is handled in speakResponse end callback
    }
  };

  // Speak AI Response
  const speakResponse = (text) => {
    return new Promise((resolve) => {
      if (!synthRef.current) {
        resolve();
        return;
      }

      setAssistantSpeaking(true);

      // Cancel any ongoing speech
      synthRef.current.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.onend = () => {
        setAssistantSpeaking(false);
        startListening(); // Resume listening after speaking
        resolve();
      };

      utterance.onerror = () => {
        setAssistantSpeaking(false);
        startListening();
        resolve();
      };

      // Select a good voice if available
      const voices = synthRef.current.getVoices();
      const preferredVoice = voices.find(
        (v) =>
          v.name.includes("Google US English") || v.name.includes("Samantha")
      );
      if (preferredVoice) utterance.voice = preferredVoice;

      synthRef.current.speak(utterance);
    });
  };

  const startListening = () => {
    if (recognitionRef.current && isCallActive) {
      try {
        recognitionRef.current.start();
      } catch (e) {
        // Already started
      }
    }
  };

  return {
    isCallActive,
    assistantSpeaking,
    messages,
    liveTranscript,
    error,
    startCall,
    stopCall,
    sessionId, // Expose sessionId
  };
};
