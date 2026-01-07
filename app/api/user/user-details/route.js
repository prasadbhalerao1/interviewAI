import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/firebase/admin";
import supabase from "@/lib/supabase/client";
import { ratelimit } from "@/lib/ratelimiter/rateLimiter";

export async function GET(req, context) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "anonymous";

    const { success } = await ratelimit.limit(ip);

    if (!success) {
      return NextResponse.json(
        { state: false, error: "Rate limit exceeded" },
        { status: 429 }
      );
    }
    // Step 1: Get authenticated Firebase user
    let user;
    try {
      user = await requireAuth(req);
    } catch (error) {
      return NextResponse.json(
        { state: false, error: "Unauthorized", message: "Failed" },
        { status: 401 }
      );
    }
    const userId = user?.id;

    // Get reportId from params
    const param = await context.params;
    const reportId = param.id;

    console.log(reportId);

    if (!userId) {
      return NextResponse.json(
        { state: false, error: "Unauthorized", message: "Failed" },
        { status: 401 }
      );
    }

    // Step 3: Verify the user exists in Supabase "users" table and get data
    const { data: userRecord, error: userError } = await supabase
      .from("users")
      .select("*")
      .eq("clerk_id", userId)
      .single();

    console.log("usererror", userError);
    console.log("userRecord", userRecord);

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

    return NextResponse.json(
      { state: true, data: userRecord, message: "Success" },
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
