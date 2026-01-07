/**
 * Generate Interview Report using Gemini AI
 */

import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/firebase/admin";
import db from "@/lib/db";
import { generateInterviewReport } from "@/lib/gemini/interview";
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
    const { sessionId } = body;

    if (!sessionId) {
      return NextResponse.json(
        { state: false, error: "Session ID required" },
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

    // Get interview details
    const interviewResult = await db.interviews.get(session.interviewId);
    const interviewData = interviewResult.data;

    // Generate report using Gemini
    const report = await generateInterviewReport(
      session.conversation,
      interviewData
    );

    // Save report to Firestore
    const reportData = {
      userId,
      interviewId: session.interviewId,
      sessionId,
      score: report.score,
      report: {
        overall_summary: report.overall_summary,
        Skill_Evaluation: report.Skill_Evaluation,
        strengths: report.strengths,
        areas_for_improvement: report.areas_for_improvement,
      },
      recommendation: report.recommendation,
      createdAt: new Date().toISOString(),
    };

    const savedReport = await db.reports.create(reportData);

    return NextResponse.json({
      state: true,
      reportId: savedReport.id,
      report: reportData,
      message: "Report generated successfully",
    });
  } catch (error) {
    console.error("[Generate Report] Error:", error);
    return NextResponse.json(
      { state: false, error: error.message || "Failed to generate report" },
      { status: 500 }
    );
  }
}
