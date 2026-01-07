import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/firebase/admin";
import db from "@/lib/db"; // Migrated from Supabase to Firestore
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

    // Get authenticated Firebase user
    let user;
    try {
      user = await requireAuth(req);
    } catch (error) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const userId = user?.id;

    if (!userId) {
      return NextResponse.json(
        { state: false, error: "Unauthorized", message: "Failed" },
        { status: 401 }
      );
    }

    // Get user from Firestore
    const { data: userRecord, error: userError } = await db.users.get(userId);

    if (userError || !userRecord) {
      return NextResponse.json(
        {
          state: false,
          error: "User not found in database",
          message: "Failed",
        },
        { status: 403 }
      );
    }

    // Fetch all interviews for this user from Firestore
    const { data: interviews, error } = await db.interviews.getByUser(userId);

    console.log(
      "[API] get-interviews - Found interviews:",
      interviews?.length || 0
    );

    if (error) {
      console.error("[API] get-interviews error:", error);
      return NextResponse.json(
        {
          state: false,
          error: "Failed to fetch interviews",
          message: "Failed",
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { state: true, data: interviews || [], message: "Success" },
      { status: 200 }
    );
  } catch (err) {
    console.error("[API] get-interviews unexpected error:", err);
    return NextResponse.json(
      { state: false, error: "Internal Server Error", message: "Failed" },
      { status: 500 }
    );
  }
}
