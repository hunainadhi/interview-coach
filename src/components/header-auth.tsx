"use client";

import { useAuth } from "./auth-provider";
import { LogOut, User } from "lucide-react";

export function HeaderAuth() {
  const { user, loading, signOut } = useAuth();

  if (loading) return null;

  if (!user) {
    return (
      <a
        href="/auth"
        className="text-sm text-gray-600 hover:text-gray-900 font-medium"
      >
        Sign In
      </a>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-1.5 text-sm text-gray-500">
        <User className="w-3.5 h-3.5" />
        {user.email}
      </div>
      <button
        onClick={signOut}
        className="flex items-center gap-1 text-sm text-gray-400 hover:text-gray-600"
      >
        <LogOut className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
