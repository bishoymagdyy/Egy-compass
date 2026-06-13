"use client";

import React, { useEffect } from "react";
import { Link, usePathname } from "@/src/i18n/navigation";
import { useTranslations } from "next-intl";
import {
  LayoutDashboard,
  MapPin,
  CalendarCheck,
  Route,
  Users,
  User,
  Settings,
  LogOut,
  Compass,
  Star,
  HelpCircle,
  BarChart3,
  X,
  PanelLeftClose,
  PanelLeftOpen
} from "lucide-react";
import { useAuthStore } from "@/src/stores/authStore";
import { useUIStore } from "@/src/stores/uiStore";
import { useLogout } from "@/src/modules/auth/hooks/useAuth";
import { Typography } from "@/src/components/shared/ui/Typography";
import { cn } from "@/src/utils/cn";

const NAV_GROUPS = [
  {
    title: 'MAIN',
    links: [
      { id: 'dashboard', href: '/', icon: LayoutDashboard, role: ['Admin', 'Guide'] },
    ]
  },
  {
    title: 'MANAGEMENT',
    links: [
      { id: 'bookings', href: '/bookings', icon: CalendarCheck, role: ['Admin', 'Guide'] },
      { id: 'itineraries', href: '/itineraries', icon: Route, role: ['Admin'] },
      { id: 'landmarks', href: '/landmarks', icon: MapPin, role: ['Admin'] },
      { id: 'guides', href: '/guides', icon: Users, role: ['Admin'] },
      { id: 'users', href: '/users', icon: User, role: ['Admin'] },
      { id: 'reviews', href: '/reviews', icon: Star, role: ['Admin'] },
    ]
  },
  {
    title: 'PERSONAL',
    links: [
      { id: 'profile', href: '/profile', icon: User, role: ['Guide'] }
    ]
  }
];

/**
 * Responsive Sidebar - "The Curator's Gallery"
 */
export function Sidebar() {
  const pathname = usePathname();
  const t = useTranslations("Nav");
  const { role } = useAuthStore();
  const { mutate: logout, isPending: isLoggingOut } = useLogout();

  const {
    isMobileSidebarOpen,
    setMobileSidebarOpen,
    isDesktopSidebarCollapsed,
    toggleDesktopSidebarCollapsed
  } = useUIStore();

  // Close mobile on route change
  useEffect(() => {
    setMobileSidebarOpen(false);
  }, [pathname, setMobileSidebarOpen]);

  useEffect(() => {
    const onEscape = (event) => {
      if (event.key === "Escape") setMobileSidebarOpen(false);
    };
    document.addEventListener("keydown", onEscape);
    return () => document.removeEventListener("keydown", onEscape);
  }, [setMobileSidebarOpen]);

  useEffect(() => {
    document.body.style.overflow = isMobileSidebarOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileSidebarOpen]);

  // Filter links by role
  const filterLinks = (links) => links.filter(link => !link.role || link.role.includes(role));

  return (
    <>
      {/* Mobile Backdrop with premium blur */}
      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-[#0d0d0d]/20 backdrop-blur-md z-40 transition-opacity duration-300 md:hidden"
          onClick={() => setMobileSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Drawer */}
      <aside className={cn(
        "fixed top-[72px] start-0 h-[calc(100vh-72px)] bg-surface-container-low flex flex-col z-50 shadow-2xl transition-all duration-300 ease-out border-e border-outline-variant/10",
        "w-[85%] max-w-[320px] h-full py-0 px-0",
        isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full rtl:translate-x-full md:translate-x-0",
        "md:top-0 md:h-screen md:w-20 md:max-w-none md:py-6 md:px-3 md:rtl:translate-x-0",
        isDesktopSidebarCollapsed ? "lg:w-20" : "lg:w-72"
      )}>
        {/* Sidebar Header (Mobile Only) */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-outline-variant/10 mb-2 md:hidden">
          <div className="flex items-center gap-3">
            <img src="/logo.svg" alt="Logo" className="w-8 h-8 object-contain" />
            <Typography.Body className="text-primary font-headline text-lg italic">{t("the_curator")}</Typography.Body>
          </div>
          <button
            onClick={() => setMobileSidebarOpen(false)}
            className="p-2 rounded-xl bg-surface-container-high hover:bg-surface-container-highest transition-colors active:scale-90"
          >
            <X className="w-5 h-5 text-on-surface/60" />
          </button>
        </div>

        {/* Desktop Collapse Toggle */}
        <div className="hidden lg:flex items-center justify-end px-2 mb-3">
          <button
            onClick={toggleDesktopSidebarCollapsed}
            className="p-2 rounded-xl bg-surface-container border border-outline-variant/10 hover:bg-surface-container-high transition-colors"
            aria-label={isDesktopSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={isDesktopSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isDesktopSidebarCollapsed ? (
              <PanelLeftOpen className="w-4 h-4 text-on-surface/70" />
            ) : (
              <PanelLeftClose className="w-4 h-4 text-on-surface/70" />
            )}
          </button>
        </div>

        {/* Brand Area (Desktop Expanded) */}
        <div className={cn("hidden lg:block mb-8 px-2", isDesktopSidebarCollapsed && "lg:hidden")}>
          <div className="flex items-center gap-3 p-3 bg-surface-container rounded-2xl border border-outline-variant/5 shadow-inner">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <img src="/logo.svg" alt="Logo" className="w-6 h-6 object-contain" />
            </div>
            <div>
              <Typography.Body className="text-sm font-semibold leading-none">{t("the_curator")}</Typography.Body>
              <Typography.HeaderMono className="text-[9px] opacity-40 mt-1 font-bold uppercase tracking-tighter">
                {t("heritage_mgmt")}
              </Typography.HeaderMono>
            </div>
          </div>
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 overflow-y-auto no-scrollbar px-2 space-y-6">
          {NAV_GROUPS.map((group) => {
            const groupLinks = filterLinks(group.links);
            if (groupLinks.length === 0) return null;

            return (
              <div key={group.title}>
                {/* Group Title */}
                <Typography.HeaderMono className={cn("hidden lg:block text-[9px] opacity-30 mb-3 px-4 font-bold uppercase tracking-[0.2em]", isDesktopSidebarCollapsed && "lg:hidden")}>
                  {group.title}
                </Typography.HeaderMono>

                {/* Navigation Links */}
                <div className="space-y-1.5">
                  {groupLinks.map((link) => {
                    const isActive =
                      pathname === link.href ||
                      (link.href !== "/" && pathname.startsWith(`${link.href}/`));
                    const Icon = link.icon;

                    return (
                      <Link
                        key={link.id}
                        href={link.href}
                        className={cn(
                          "group relative flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all duration-300",
                          isActive
                            ? "bg-primary/10 text-primary shadow-sm"
                            : "text-on-surface/60 hover:text-primary hover:bg-surface-container-high",
                          "md:justify-center md:px-2",
                          isDesktopSidebarCollapsed ? "lg:justify-center lg:px-2" : "lg:justify-start lg:px-4"
                        )}
                      >
                        {/* Active Indicator Bar */}
                        {isActive && (
                          <div className="absolute start-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-primary rounded-full shadow-[0_0_8px_rgba(230,196,121,0.5)]" />
                        )}

                        <Icon className={cn(
                          "w-5 h-5 shrink-0 transition-transform duration-300 group-hover:scale-110",
                          isActive ? "text-primary" : "text-inherit"
                        )} />

                        <span className={cn("uppercase tracking-[0.15em] font-mono text-[11px] font-medium transition-colors md:hidden lg:inline", isDesktopSidebarCollapsed && "lg:hidden")}>
                          {t(link.id)}
                        </span>

                        {/* Tooltip for Tablet/Collapsed */}
                        <div className={cn(
                          "absolute start-full ms-4 px-3 py-1.5 bg-surface-container-highest border border-outline-variant/10 rounded-lg text-[10px] font-mono uppercase tracking-widest text-primary opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-xl hidden md:block lg:hidden",
                          isDesktopSidebarCollapsed && "lg:block",
                          "rtl:start-auto rtl:end-full rtl:me-4 rtl:ms-0"
                        )}>
                          {t(link.id)}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        {/* Bottom Section - Logout */}
        <div className="mt-auto pt-6 border-t border-outline-variant/10 px-2 pb-4">
          <div className="space-y-1.5">

            <button
              onClick={() => logout()}
              disabled={isLoggingOut}
              className={cn(
                "w-full flex items-center gap-4 px-4 py-3 text-on-surface/60 hover:text-error transition-all rounded-xl disabled:opacity-50",
                "md:justify-center md:px-2",
                isDesktopSidebarCollapsed ? "lg:justify-center lg:px-2" : "lg:justify-start lg:px-4"
              )}
            >
              <LogOut className="w-5 h-5" />
              <span className={cn("uppercase tracking-widest font-mono text-[10px] md:hidden lg:inline", isDesktopSidebarCollapsed && "lg:hidden")}>
                {isLoggingOut ? t("loading") : t("logout")}
              </span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}