"use client";

import { useAuthStore } from "@/src/stores/authStore";
import { AdminOverview } from "@/src/components/dashboard/AdminOverview";
import { GuideOverview } from "@/src/components/dashboard/guide/GuideOverview";

/**
 * Main Dashboard Entry Point
 * Conditionally renders the correct overview based on the user's role.
 */
export default function DashboardPage() {
  const { role } = useAuthStore();

  return (
    <main className="grow p-4 md:p-8">
      {role === 'Guide' ? <GuideOverview /> : <AdminOverview />}
    </main>
  );
}
