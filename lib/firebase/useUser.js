/**
 * Firebase Auth Hook - Drop-in replacement for Clerk's useUser
 * Provides similar API to minimize code changes
 */

"use client";

import { useAuth } from "@/app/context/AuthProvider";

/**
 * Hook that mimics Clerk's useUser API
 * Returns user data in a format compatible with existing code
 */
export function useUser() {
  const { user, userData, loading, isAuthenticated } = useAuth();

  // Map Firebase user to Clerk-like format
  const clerkLikeUser = user
    ? {
        id: user.uid,
        emailAddresses: [{ emailAddress: user.email }],
        primaryEmailAddress: { emailAddress: user.email },
        fullName: userData?.displayName || user.displayName || "",
        firstName: userData?.displayName?.split(" ")[0] || "",
        lastName: userData?.displayName?.split(" ").slice(1).join(" ") || "",
        imageUrl: userData?.photoURL || user.photoURL || "",
        // Add any other fields your app uses
        ...userData,
      }
    : null;

  return {
    user: clerkLikeUser,
    isSignedIn: isAuthenticated,
    isLoaded: !loading,
  };
}

/**
 * Server-side function to get current user
 * This is a placeholder - Firebase uses client-side auth
 * For server-side, you'll need to verify ID tokens
 */
export async function currentUser() {
  // This will be implemented with Firebase Admin SDK in API routes
  // For now, return null - each API route will need to verify tokens
  return null;
}
