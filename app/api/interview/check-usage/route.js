// app/api/interviews/check-usage/route.js
import { ratelimit } from "@/lib/ratelimiter/rateLimiter";
import db from "@/lib/db"; // Migrated from Supabase to Firestore
import { requireAuth } from "@/lib/firebase/admin";
import { NextResponse } from "next/server";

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

    // Return usage data based on user credits
    const usageData = {
      user_id: userId,
      credits: userRecord.credits || 0,
      plan: userRecord.plan || "free",
      interviews_used: 0, // TODO: Count from interviews collection
      interviews_limit: userRecord.plan === "free" ? 3 : 999,
    };

    return NextResponse.json(
      { state: true, data: usageData, message: "Success" },
      { status: 200 }
    );
  } catch (err) {
    console.error("[API] check-usage error:", err);
    return NextResponse.json(
      { state: false, error: "Internal server error", message: "Failed" },
      { status: 500 }
    );
  }
}
