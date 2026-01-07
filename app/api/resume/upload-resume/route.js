import { ratelimit } from "@/lib/ratelimiter/rateLimiter";
import { requireAuth, adminStorage } from "@/lib/firebase/admin";
import db from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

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

    // Authenticate user
    let user;
    try {
      user = await requireAuth(req);
    } catch (error) {
      return NextResponse.json(
        { state: false, error: "Unauthorized", message: error.message },
        { status: 401 }
      );
    }

    const userId = user.uid; // Firebase Auth UID
    const clerkId = userId; // Keeping variable name for consistency/legacy support if needed

    // Validate user exists in Firestore (optional, as requireAuth validates token)
    // const userRecord = await db.users.get(userId);
    // if (!userRecord) ...

    const formData = await req.formData();
    const file = formData.get("file");

    if (!file) {
      return NextResponse.json(
        { state: false, error: "Missing file", message: "Failed" },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const fileExt = file.name.split(".").pop();
    const fileName = `resumes/${userId}/${crypto.randomUUID()}.${fileExt}`;

    // Upload to Firebase Storage
    const bucket = adminStorage.bucket();
    const fileRef = bucket.file(fileName);

    await fileRef.save(buffer, {
      contentType: file.type,
      metadata: {
        metadata: {
          originalName: file.name,
          userId: userId,
        },
      },
    });

    // Make the file public or generate a signed URL
    // Option A: Signed URL (secure)
    const [signedUrl] = await fileRef.getSignedUrl({
      action: "read",
      expires: "03-01-2500", // Far future
    });

    // Save metadata to Firestore
    const resumeData = {
      userId: userId,
      title: file.name,
      content: {
        fileUrl: signedUrl,
        fileName: file.name,
        fileType: file.type,
        storagePath: fileName,
      },
    };

    const result = await db.resumes.create(resumeData);

    return NextResponse.json(
      {
        state: true,
        data: { ...resumeData, id: result.id },
        message: "Resume uploaded successfully!",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Resume Upload Error:", error);
    return NextResponse.json(
      { state: false, error: error.message, message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
