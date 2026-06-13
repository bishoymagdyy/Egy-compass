import { DashboardShell } from "@/src/components/layout/DashboardShell";

/**
 * Dashboard Layout - "The Grand Sanctuary"
 * 
 * This is the primary shell for all authenticated administrative modules.
 * It provides the persistent Sidebar and Header.
 * 
 * Responsive breakpoints:
 * - <768px: sidebar hidden (off-canvas), content full width
 * - 768px-1024px: sidebar collapsed (icons), content has left margin
 * - >1024px: sidebar expanded, content has left margin
 */
export default function DashboardLayout({ children }) {
  return <DashboardShell>{children}</DashboardShell>;
}
