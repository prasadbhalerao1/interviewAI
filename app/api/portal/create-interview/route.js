import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/firebase/admin";
import db from "@/lib/db";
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

    // Authenticated user
    let user;
    try {
      user = await requireAuth(req);
    } catch (error) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const userId = user.uid;

    const { formData, questions } = await req.json();

    // Map frontend form data to Firestore schema
    const interviewData = {
      userId: userId,
      company: formData?.name || "Not Available",
      // Store original fields if needed, or map to new schema
      interview_name: formData?.name || "Not Available", // legacy support
      program_name: formData?.program_name,
      session_date: formData?.session_date || new Date().toISOString(),
      resume: formData?.resume,
      questions: questions || [],
      feedback: formData?.feedback,
      duration: formData?.duration_minutes
        ? formData.duration_minutes * 60
        : 1800,
      overall_rating: formData?.overall_rating,
      status: formData?.status || "Active",
      createdAt: new Date().toISOString(),
      // Add position/description if available or default
      position: formData?.program_name || "General",
      description: `Interview for ${formData?.name}`,
      type: "ADMISSION", // inferred from previous code 'admission_interviews' table
    };

    const result = await db.interviews.create(interviewData);

    return NextResponse.json(
      {
        state: true,
        data: [{ ...interviewData, id: result.id }], // Returning array to match legacy response format if needed
        message: "Interview created",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Unexpected error:", err);
    return NextResponse.json(
      { state: false, error: "Server Error", message: "Something went wrong" },
      { status: 500 }
    );
  }
}
