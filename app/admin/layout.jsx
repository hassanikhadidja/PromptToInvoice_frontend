"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import AdminShell from "@/components/AdminShell";
import { isAdminUser } from "@/lib/authRedirect";

export default function AdminLayout({ children }) {
  const { user, isSignedIn, isLoaded, authError, retryAuth } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isLoaded && !isSignedIn && !authError) {
      router.replace(`/login?from=${encodeURIComponent(pathname)}`);
      return;
    }
    if (isLoaded && isSignedIn && !isAdminUser(user)) {
      router.replace("/app/dashboard");
    }
  }, [isLoaded, isSignedIn, authError, pathname, router, user]);

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        Loading...
      </div>
    );
  }

  if (authError) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="max-w-md text-center">
          <p className="text-red-600 mb-4">{authError}</p>
          <button
            type="button"
            onClick={() => retryAuth()}
            className="px-4 py-2 bg-blue-600 text-white rounded"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!isSignedIn || !isAdminUser(user)) {
    return null;
  }

  return <AdminShell>{children}</AdminShell>;
}
