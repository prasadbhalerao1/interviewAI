/**
 * Firebase Admin SDK
 * For server-side authentication verification in API routes
 *
 * NOTE: This requires Firebase Admin SDK credentials
 * You'll need to download a service account key from Firebase Console
 */

import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getStorage } from "firebase-admin/storage";

// Initialize Firebase Admin
if (!getApps().length) {
  // For development, you can use environment variables
  // For production, use service account key file
  try {
    initializeApp({
      credential: cert({
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
      }),
    });
  } catch (error) {
    console.error("Firebase Admin initialization error:", error);
  }
}

const adminAuth = getAuth();

/**
 * Verify Firebase ID token from request headers
 * @param {Request} request - Next.js request object
 * @returns {Promise<{user: object | null, error: string | null}>}
 */
export async function verifyAuthToken(request) {
  try {
    const authHeader = request.headers.get("authorization");

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return { user: null, error: "No authorization token provided" };
    }

    const token = authHeader.split("Bearer ")[1];
    const decodedToken = await adminAuth.verifyIdToken(token);

    return { user: decodedToken, error: null };
  } catch (error) {
    console.error("Token verification error:", error);
    return { user: null, error: "Invalid or expired token" };
  }
}

/**
 * Get current user from request (similar to Clerk's currentUser)
 * @param {Request} request - Next.js request object
 * @returns {Promise<object | null>}
 */
export async function currentUser(request) {
  const { user, error } = await verifyAuthToken(request);

  if (error || !user) {
    return null;
  }

  // Return user in Clerk-like format for compatibility
  return {
    id: user.uid,
    emailAddresses: [{ emailAddress: user.email }],
    primaryEmailAddress: { emailAddress: user.email },
    fullName: user.name || "",
    firstName: user.name?.split(" ")[0] || "",
    lastName: user.name?.split(" ").slice(1).join(" ") || "",
    imageUrl: user.picture || "",
    ...user,
  };
}

/**
 * Middleware to protect API routes
 * Usage: const user = await requireAuth(request);
 */
export async function requireAuth(request) {
  const user = await currentUser(request);

  if (!user) {
    throw new Error("Unauthorized");
  }

  return user;
}

const adminStorage = getStorage();

export { adminAuth, adminStorage };
