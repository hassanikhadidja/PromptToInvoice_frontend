"use client";

import React, { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import AppShell from "@/components/AppShell";
import { homePathForUser, isAdminPath, isAdminUser } from "@/lib/roles";

export default function AppLayout({ children }) {
  const { isSignedIn, isLoaded, authError, retryAuth, user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const admin = isAdminUser(user);
  const onAdminRoute = isAdminPath(pathname);

  useEffect(() => {
    if (isLoaded && !isSignedIn && !authError) {
      router.replace(`/login?from=${encodeURIComponent(pathname)}`);
      return;
    }
    if (!isLoaded || !isSignedIn || !user) return;
    if (admin && !onAdminRoute) {
      router.replace("/app/admin/users");
      return;
    }
    if (!admin && onAdminRoute) {
      router.replace(homePathForUser(user));
    }
  }, [isLoaded, isSignedIn, authError, pathname, router, user, admin, onAdminRoute]);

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

  if (!isSignedIn) {
    return null;
  }

  if ((admin && !onAdminRoute) || (!admin && onAdminRoute)) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        Loading...
      </div>
    );
  }

  return <AppShell>{children}</AppShell>;
}
