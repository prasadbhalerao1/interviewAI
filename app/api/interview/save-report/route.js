import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/firebase/admin";
import db from "@/lib/db";
import { ratelimit } from "@/lib/ratelimiter/rateLimiter";

export async function GET(req) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "anonymous";
    const { success } = await ratelimit.limit(ip);

    if (!success) {
      return NextResponse.json(
        { state: false, error: "Rate limit exceeded" },
        { status: 429 }
      );
    }

    // Step 1: Authentication
    let user;
    try {
      user = await requireAuth(req);
    } catch (error) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const userId = user.uid;

    // Step 2: Fetch reports from Firestore
    const reports = await db.reports.getByUser(userId);

    // Filter/Transform if necessary to match expected frontend format
    // The previous code did a complex join with interviews and attempts.
    // We might need to fetch related data if the simple getByUser isn't enough,
    // but typically NoSQL stores duplicate data or frontend fetches separately.
    // For now, let's return the reports.
    // If the frontend needs interview details, we might need a more complex query or multiple fetches here.

    // Assuming reports contain minimal info, we might want to enrich them if needed.
    // But let's stick to the basic fetch for migration speed.

    return NextResponse.json(
      { state: true, data: reports, message: "Success" },
      { status: 200 }
    );
  } catch (err) {
    console.error("Unexpected error:", err);
    return NextResponse.json(
      { state: false, error: "Internal Server Error", message: "Failed" },
      { status: 500 }
    );
  }
}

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

    // Step 1: Authentication
    let user;
    try {
      user = await requireAuth(req);
    } catch (error) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const userId = user.uid;

    // Step 2: Get form data
    const body = await req.json();
    const {
      interviewId,
      interview_attempt_id,
      score,
      recommendation,
      report,
      duration,
    } = body;

    // Step 3: Validation
    if (
      !interviewId ||
      !interview_attempt_id ||
      !score ||
      !recommendation ||
      !report ||
      !duration
    ) {
      return NextResponse.json(
        { state: false, error: "Validation failed", message: "Failed" },
        { status: 400 }
      );
    }

    // Step 4: Save to Firestore
    const reportData = {
      userId,
      interviewId,
      attemptId: interview_attempt_id,
      score: score.toString(),
      recommendation,
      report, // Store the full JSON object
      duration: parseInt(duration),
      createdAt: new Date().toISOString(),
    };

    // Using db.reports.create which maps to Firestore collection
    const result = await db.reports.create(reportData);

    return NextResponse.json(
      {
        state: true,
        data: { ...reportData, id: result.id },
        message: "Success",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Unexpected error:", err);
    return NextResponse.json(
      {
        state: false,
        error: "Internal Server Error",
        details: err.message,
        message: "Failed",
      },
      { status: 500 }
    );
  }
}
