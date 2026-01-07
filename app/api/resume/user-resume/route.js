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

    // Step 1: Get authenticated User
    let user;
    try {
      user = await requireAuth(req);
    } catch (error) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const userId = user.uid;

    // Step 2: Fetch all resumes from Firestore
    const { data: resumes, error } = await db.resumes.getByUser(userId);

    // console.log(resumes)

    if (error) {
      console.error("Resume fetch error: ", error);
      return NextResponse.json(
        { state: false, error: "Failed to fetch resumes", message: "Failed" },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { state: true, data: resumes || [], message: "Success" },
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
