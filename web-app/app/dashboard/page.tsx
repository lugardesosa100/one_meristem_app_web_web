"use client";

import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function DashboardPage() {
  const { isAuthenticated, user, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/sign-in");
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-lg">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-black">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-3xl font-bold text-meristem-grey-600 dark:text-white">
            Dashboard
          </h1>
          <button
            onClick={logout}
            className="rounded-md bg-red-500 px-4 py-2 text-sm font-medium text-white hover:bg-red-600"
          >
            Logout
          </button>
        </div>

        <div className="rounded-lg border border-meristem-grey-200 bg-white p-6 dark:border-meristem-grey-700 dark:bg-meristem-grey-900">
          <h2 className="mb-4 text-xl font-semibold text-meristem-grey-600 dark:text-white">
            Welcome to One Meristem!
          </h2>

          {user && (
            <div className="space-y-2">
              <p className="text-meristem-grey-500 dark:text-meristem-grey-300">
                <span className="font-medium">Name:</span> {user.firstName}{" "}
                {user.lastName}
              </p>
              <p className="text-meristem-grey-500 dark:text-meristem-grey-300">
                <span className="font-medium">Email:</span> {user.email}
              </p>
              <p className="text-meristem-grey-500 dark:text-meristem-grey-300">
                <span className="font-medium">Phone:</span> {user.phoneNumber}
              </p>
            </div>
          )}

          <div className="mt-6 rounded-md bg-green-50 p-4 dark:bg-green-900/20">
            <p className="text-sm text-green-800 dark:text-green-300">
              ✅ You are successfully signed in! Your session is automatically
              managed with token refresh.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
