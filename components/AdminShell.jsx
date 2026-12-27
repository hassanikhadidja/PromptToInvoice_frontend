"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

const NAV_ITEMS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/invoices", label: "Invoices" },
  { href: "/admin/payments", label: "Payments" },
];

function isActivePath(pathname, href) {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function AdminShell({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { signOut, user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setMobileOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const logout = async () => {
    await signOut();
    router.push("/");
  };

  const nav = (
    <nav className="flex flex-col gap-1">
      {NAV_ITEMS.map((item) => {
        const active = isActivePath(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            className={`rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
              active
                ? "bg-blue-50 text-blue-700"
                : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="flex min-h-screen">
        <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-gray-200 bg-white">
          <div className="px-5 py-5 border-b border-gray-100">
            <Link href="/admin" className="flex items-center gap-3">
              <img src="/logo.png" alt="PromptToInvoice" className="h-9 w-9 rounded-lg" />
              <div>
                <div className="text-sm font-semibold text-gray-900">PromptToInvoice</div>
                <div className="text-xs text-blue-600 font-medium">Owner admin</div>
              </div>
            </Link>
          </div>
          <div className="flex-1 px-3 py-4">{nav}</div>
          <div className="border-t border-gray-100 p-4">
            <div className="text-sm font-medium text-gray-900 truncate">{user?.name || "Admin"}</div>
            <div className="text-xs text-gray-500 truncate mb-3">{user?.email}</div>
            <button
              type="button"
              onClick={logout}
              className="w-full rounded-xl px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
            >
              Logout
            </button>
          </div>
        </aside>

        {mobileOpen && (
          <div className="lg:hidden fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Admin menu">
            <div className="absolute inset-0 bg-black/30" onClick={() => setMobileOpen(false)} />
            <div className="absolute inset-y-0 left-0 w-72 bg-white shadow-xl p-4 flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <div className="font-semibold text-gray-900">Owner admin</div>
                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                >
                  ✕
                </button>
              </div>
              {nav}
              <button
                type="button"
                onClick={logout}
                className="mt-auto rounded-xl px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
              >
                Logout
              </button>
            </div>
          </div>
        )}

        <div className="flex-1 min-w-0">
          <header className="sticky top-0 z-20 border-b border-gray-200 bg-white/90 backdrop-blur">
            <div className="flex items-center justify-between gap-3 px-4 py-3 lg:px-8">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  aria-label="Open menu"
                  aria-expanded={mobileOpen}
                  onClick={() => setMobileOpen(true)}
                  className="lg:hidden rounded-lg border border-gray-200 p-2 text-gray-700"
                >
                  ☰
                </button>
                <div>
                  <h1 className="text-lg font-semibold text-gray-900">Platform admin</h1>
                  <p className="text-xs text-gray-500">Users, invoices, and payments across PromptToInvoice</p>
                </div>
              </div>
              <div className="hidden sm:block text-right">
                <div className="text-sm font-medium text-gray-900">{user?.name || "Admin"}</div>
                <div className="text-xs text-gray-500">{user?.email}</div>
              </div>
            </div>
          </header>
          <main className="px-4 py-6 lg:px-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
