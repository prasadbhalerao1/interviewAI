import { useState, useEffect, useRef, useCallback } from "react";
import { useUser } from "@/lib/firebase/useUser";
import { useReport } from "./useReport";

/**
 * useVapi Hook - DEPRECATED
 * This hook previously used Vapi for voice interviews.
 * Vapi has been removed in favor of Google Gemini AI.
 *
 * For voice interviews, use the VoiceAssistant component which uses:
 * - Browser's native Speech Recognition API
 * - Google Gemini AI for interview questions and responses
 *
 * This hook is kept as a placeholder for backward compatibility.
 * It will be fully replaced with a Gemini-based solution.
 */
export const useVapi = (interviewDetails, questions, interviewAttemptId) => {
  console.warn(
    "[useVapi] This hook is deprecated. Vapi has been removed. Use VoiceAssistant component instead."
  );

  return {
    assistantSpeaking: false,
    liveMessages: "",
    chatMessages: [],
    callActive: false,
    chat: () => console.warn("Vapi removed - use VoiceAssistant component"),
    stopCall: () => {},
    vapiError: "Vapi has been removed from this application",
    conversationsRef: { current: [] },
    loadingReport: false,
    loadingGenerateReport: false,
    reportError: null,
    callStarted: false,
    handleCall: () => {},
  };
};
