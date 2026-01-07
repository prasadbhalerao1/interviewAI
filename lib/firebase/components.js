/**
 * Firebase Auth Components - Drop-in replacements for Clerk components
 */

"use client";

import { useAuth } from "@/app/context/AuthProvider";
import { useRouter } from "next/navigation";

/**
 * SignedIn - Shows children only when user is authenticated
 */
export function SignedIn({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <>{children}</> : null;
}

/**
 * SignedOut - Shows children only when user is NOT authenticated
 */
export function SignedOut({ children }) {
  const { isAuthenticated } = useAuth();
  return !isAuthenticated ? <>{children}</> : null;
}

/**
 * SignInButton - Button that redirects to sign-in page
 */
export function SignInButton({ children, mode = "redirect", ...props }) {
  const router = useRouter();

  const handleClick = () => {
    router.push("/sign-in");
  };

  if (children) {
    return (
      <div onClick={handleClick} {...props}>
        {children}
      </div>
    );
  }

  return (
    <button onClick={handleClick} {...props}>
      Sign In
    </button>
  );
}

/**
 * SignUpButton - Button that redirects to sign-up page
 */
export function SignUpButton({ children, mode = "redirect", ...props }) {
  const router = useRouter();

  const handleClick = () => {
    router.push("/sign-up");
  };

  if (children) {
    return (
      <div onClick={handleClick} {...props}>
        {children}
      </div>
    );
  }

  return (
    <button onClick={handleClick} {...props}>
      Sign Up
    </button>
  );
}

/**
 * UserButton - Displays user avatar and dropdown menu
 */
export function UserButton() {
  const { user, userData } = useAuth();
  const router = useRouter();
  const { logOut } = require("@/lib/firebase/auth");

  const handleSignOut = async () => {
    await logOut();
    router.push("/");
  };

  if (!user) return null;

  return (
    <div className="relative group">
      <button className="flex items-center gap-2">
        {userData?.photoURL ? (
          <img
            src={userData.photoURL}
            alt={userData.displayName || "User"}
            className="w-8 h-8 rounded-full"
          />
        ) : (
          <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center">
            {(userData?.displayName || user.email)?.[0]?.toUpperCase()}
          </div>
        )}
      </button>

      <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg hidden group-hover:block z-50">
        <div className="py-1">
          <div className="px-4 py-2 text-sm text-gray-700 border-b">
            {userData?.displayName || user.email}
          </div>
          <button
            onClick={handleSignOut}
            className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
