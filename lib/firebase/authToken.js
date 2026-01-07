/**
 * Client-side helper to get Firebase ID token for API requests
 */

import { auth } from "./auth";

/**
 * Get the current user's ID token
 * Use this to send authenticated requests to API routes
 */
export async function getAuthToken() {
  const user = auth.currentUser;

  if (!user) {
    return null;
  }

  try {
    const token = await user.getIdToken();
    return token;
  } catch (error) {
    console.error("Error getting auth token:", error);
    return null;
  }
}

/**
 * Fetch wrapper that automatically adds auth token to requests
 * Usage: authFetch('/api/user/details')
 */
export async function authFetch(url, options = {}) {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("Not authenticated");
  }

  const headers = {
    ...options.headers,
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };

  return fetch(url, {
    ...options,
    headers,
  });
}
