/**
 * Gemini Interview Conversation API
 * Handles real-time interview conversations using Google Gemini AI
 */

import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/firebase/admin";
import db from "@/lib/db";
import {
  startInterviewConversation,
  sendInterviewMessage,
} from "@/lib/gemini/interview";
import { ratelimit } from "@/lib/ratelimiter/rateLimiter";

export async function POST(req) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "anonymous";
    const { success } = await ratelimit.limit(ip);

    if (!success) {
      return NextResponse.json(
        { state: false, error: "Rate limit exceeded" },
        { status: 429 }
      );
    }

    const { userId, error: authError } = await requireAuth(req);

    if (authError) {
      return NextResponse.json(
        { state: false, error: authError },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { action, interviewId, sessionId, message } = body;

    // Start new interview session
    if (action === "start") {
      // Get interview details from Firestore
      const interviewResult = await db.interviews.get(interviewId);

      if (interviewResult.error) {
        return NextResponse.json(
          { state: false, error: "Interview not found" },
          { status: 404 }
        );
      }

      const interviewData = interviewResult.data;

      // Get user details
      const userResult = await db.users.get(userId);
      const userName = userResult.data?.firstName || "Candidate";

      // Start Gemini conversation
      const { firstMessage } = await startInterviewConversation(
        interviewData,
        userName
      );

      // Create session in Firestore (store conversation history)
      const sessionData = {
        userId,
        interviewId,
        startedAt: new Date().toISOString(),
        conversation: [
          {
            role: "model",
            message: firstMessage,
            timestamp: new Date().toISOString(),
          },
        ],
        status: "active",
      };

      // Store session (you can create a sessions collection)
      const sessionResult = await db.interviews.create(sessionData);

      return NextResponse.json({
        state: true,
        sessionId: sessionResult.id,
        message: firstMessage,
        conversation: sessionData.conversation,
      });
    }

    // Send message in existing session
    if (action === "message") {
      if (!sessionId || !message) {
        return NextResponse.json(
          { state: false, error: "Session ID and message required" },
          { status: 400 }
        );
      }

      // Get session from Firestore
      const sessionResult = await db.interviews.get(sessionId);

      if (sessionResult.error) {
        return NextResponse.json(
          { state: false, error: "Session not found" },
          { status: 404 }
        );
      }

      const session = sessionResult.data;

      // Reconstruct Gemini chat from history
      const interviewResult = await db.interviews.get(session.interviewId);
      const interviewData = interviewResult.data;

      const userResult = await db.users.get(userId);
      const userName = userResult.data?.firstName || "Candidate";

      const { chat } = await startInterviewConversation(
        interviewData,
        userName
      );

      // Replay conversation history (skip first message as it's in the initial history)
      for (let i = 1; i < session.conversation.length; i++) {
        const msg = session.conversation[i];
        if (msg.role === "user") {
          await chat.sendMessage(msg.message);
        }
      }

      // Send new message
      const aiResponse = await sendInterviewMessage(chat, message);

      // Update conversation history
      const updatedConversation = [
        ...session.conversation,
        {
          role: "user",
          message,
          timestamp: new Date().toISOString(),
        },
        {
          role: "model",
          message: aiResponse,
          timestamp: new Date().toISOString(),
        },
      ];

      await db.interviews.update(sessionId, {
        conversation: updatedConversation,
      });

      return NextResponse.json({
        state: true,
        message: aiResponse,
        conversation: updatedConversation,
      });
    }

    // End interview session
    if (action === "end") {
      if (!sessionId) {
        return NextResponse.json(
          { state: false, error: "Session ID required" },
          { status: 400 }
        );
      }

      // Update session status
      await db.interviews.update(sessionId, {
        status: "completed",
        endedAt: new Date().toISOString(),
      });

      return NextResponse.json({
        state: true,
        message: "Interview session ended successfully",
      });
    }

    return NextResponse.json(
      { state: false, error: "Invalid action" },
      { status: 400 }
    );
  } catch (error) {
    console.error("[Gemini Interview] Error:", error);
    return NextResponse.json(
      { state: false, error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
