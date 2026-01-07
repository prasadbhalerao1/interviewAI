"use client";

import { useEffect, useRef, useState } from "react";
import VideoCallUI from "./VideoCallUI";
import { useUser } from "@/lib/firebase/useUser";
import LoadingOverlay from "@/components/LoadingOverlay";
import { useGeminiInterview } from "@/app/hooks/useGeminiInterview";

export default function CallComponent({
  interviewId,
  interviewData,
  leftUsage,
}) {
  const { isSignedIn, user, isLoaded } = useUser();
  const {
    isCallActive,
    assistantSpeaking,
    messages,
    liveTranscript,
    error: geminiError,
    startCall,
    stopCall,
    sessionId,
  } = useGeminiInterview(interviewId, interviewData);

  const chatEndRef = useRef(null);
  const conversationsRef = useRef([]); // Maintain ref for compatibility with VideoCallUI if needed

  // Sync messages with ref
  useEffect(() => {
    conversationsRef.current = messages;
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (!isLoaded || (interviewData && !interviewData.questions)) {
    return <LoadingOverlay text="Loading data..." />;
  }

  if (!interviewData) {
    return (
      <div className="text-center p-10">
        <h3>No Interview Data Available for the Id, Please check again...</h3>
      </div>
    );
  }

  if (!isSignedIn || !user) {
    return (
      <div className="text-center p-10">
        <h3>Please Sign In...</h3>
      </div>
    );
  }

  if (geminiError) {
    return (
      <div className="flex flex-col items-center justify-center p-10 text-red-600">
        <h3 className="text-lg font-semibold mb-2">Connection Error</h3>
        <p className="mb-4">{geminiError}</p>
        <button
          onClick={() => window.location.reload()}
          className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="flex items-center gap-4 px-4 py-4 ml-4 mb-4 mr-4 mt-20 lg:mt-4 md:mt-4 bg-white shadow rounded-xl border border-gray-100">
        {/* Avatar-like Block */}
        <div className="flex items-center justify-center w-12 h-12 rounded-full bg-indigo-700 text-white text-lg font-semibold uppercase">
          {(interviewData?.company || "H").charAt(0)}
        </div>
        {/* Text Content */}
        <div className="flex flex-col">
          <h3 className="text-base font-semibold text-gray-800">
            {interviewData?.interview_name || "Interview Name"}
          </h3>
          <p className="text-sm text-gray-500">
            {interviewData?.company || "Company Name"}
          </p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row p-4 relative gap-4">
        <div className="flex flex-col w-full lg:w-2/3">
          <div className="w-full h-[400px] max-w-3xl mb-4 rounded-2xl overflow-hidden shadow-xl">
            <VideoCallUI
              interviewId={interviewId}
              interviewData={interviewData}
              startCall={startCall}
              stopCall={stopCall}
              assistantSpeaking={assistantSpeaking}
              chatMessages={messages}
              conversationsRef={conversationsRef}
              onErrorCall={!!geminiError}
              setOnErrorCall={() => {}}
              leftUsage={leftUsage}
              isCallActive={isCallActive}
              sessionId={sessionId}
            />
          </div>

          {/** Live messages */}
          {liveTranscript && (
            <div className="flex justify-center mt-2">
              <div className="inline-block bg-gray-50 bg-opacity-90 backdrop-blur text-center px-4 py-2 border border-gray-200 shadow-sm rounded-lg">
                <p className="text-sm md:text-base text-gray-700">
                  <span className="font-semibold text-indigo-600 mr-2">
                    Listening:
                  </span>
                  {liveTranscript}
                </p>
              </div>
            </div>
          )}
        </div>

        {/** chat messages */}
        <div className="w-full h-[400px] lg:w-1/3 p-4 rounded-xl bg-white shadow-lg flex flex-col">
          <h1 className="text-xl font-bold text-gray-800 mb-4 px-1">
            Transcript
          </h1>

          {messages.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-gray-400 italic">
              Start the call to begin conversation...
            </div>
          ) : (
            <div className="flex-1 border border-gray-100 shadow-inner p-4 rounded-lg overflow-hidden flex flex-col bg-gray-50">
              <div className="flex-1 overflow-y-auto space-y-4 pr-2 scrollbar-thin scrollbar-thumb-gray-300">
                {messages.map((chat, index) => {
                  const isUser = chat.role === "user";
                  return (
                    <div
                      key={index}
                      className={`flex ${
                        isUser ? "justify-end" : "justify-start"
                      }`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl p-3 shadow-sm ${
                          isUser
                            ? "bg-indigo-600 text-white rounded-br-none"
                            : "bg-white border border-gray-200 text-gray-800 rounded-bl-none"
                        }`}
                      >
                        <p
                          className={`text-xs font-semibold mb-1 ${
                            isUser ? "text-indigo-200" : "text-gray-500"
                          }`}
                        >
                          {isUser ? "You" : "Recruiter"}
                        </p>
                        <p className="text-sm text-balance">
                          {chat.transcript}
                        </p>
                      </div>
                    </div>
                  );
                })}
                <div ref={chatEndRef} />
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
