"use client";

import React, { useEffect, useState } from "react";
import { User, Languages, Sun, Moon, Menu } from "lucide-react";
import { useAuthStore } from "@/src/stores/authStore";
import { useUIStore } from "@/src/stores/uiStore";
import { Typography } from "@/src/components/shared/ui/Typography";
import { useTheme } from "next-themes";
import { LocaleModal } from "@/src/components/shared/ui/LocaleModal";
import { NotificationDropdown } from "@/src/components/shared/ui/NotificationDropdown";
import { useLocale, useTranslations } from "next-intl";
import { uploadToCloud } from "@/src/utils/upload";
import { useUpdateAvatar } from "@/src/modules/auth/hooks/useAuth";
import { toast } from "sonner";


/**
 * Dashboard Header - "The Curator's Lens"
 * 
 * Provides global navigation, theme switching, and language selection.
 */
export function Header() {
  const { user, role } = useAuthStore();
  const { theme, setTheme } = useTheme();
  const currentLocale = useLocale();
  const t = useTranslations("Header");
  const { toggleMobileSidebar } = useUIStore();
  const [isLocaleModalOpen, setIsLocaleModalOpen] = useState(false);

  const [mounted, setMounted] = useState(false);

  // Avoid hydration mismatch by waiting for mount
  useEffect(() => {
    setMounted(true);
  }, []);

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };  const { mutate: updateAvatar, isPending: isUploadingAvatar } = useUpdateAvatar();

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const loadingToast = toast.loading("Uploading new avatar...");
      const url = await uploadToCloud(file, "/egy-compass/avatars");
      toast.dismiss(loadingToast);
      updateAvatar(url);
    } catch (err) {
      toast.error("Failed to upload image to cloud.");
    }
  };

  // Helper to get initials
  const getInitials = () => {
    if (!user) return "AD";
    if (user.firstName && user.lastName) {
      return (user.firstName[0] + user.lastName[0]).toUpperCase();
    }
    if (user.firstName) {
      return user.firstName.substring(0, 2).toUpperCase();
    }
    return "AD";
  };


  return (
    <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-xl flex justify-between items-center w-full px-4 md:px-8 py-4 border-b border-outline-variant/10 shadow-[0_8px_32px_rgba(0,0,0,0.4)]">
      {/* Title & Mobile Trigger */}
      <div className="flex items-center gap-3 md:gap-8">
        {/* Mobile Hamburger Trigger */}
        <button
          onClick={toggleMobileSidebar}
          className="md:hidden p-2 rounded-xl bg-surface-container-high border border-outline-variant/10 text-primary shadow-sm active:scale-95 transition-all"
          aria-label={t("open_menu")}
        >
          <Menu size={24} />
        </button>

        <div className="flex flex-col">
          <Typography.Headline level={2} className="text-xl md:text-2xl font-serif italic text-primary drop-shadow-sm">
            {t("admin_overview")}
          </Typography.Headline>
        </div>
      </div>

      {/* Modern Action Suite & Profile */}
      <div className="flex items-center gap-3 sm:gap-6">

        {/* Language Selection Trigger & Popover */}
        <div className="relative">
          <button
            onClick={() => setIsLocaleModalOpen(!isLocaleModalOpen)}
            className={`w-10 h-10 rounded-xl transition-all flex items-center justify-center group border ${isLocaleModalOpen
              ? "bg-surface-container-high border-primary/40 text-primary shadow-inner"
              : "hover:bg-surface-container-high text-on-surface/60 hover:text-primary border-transparent hover:border-primary/20"
              }`}
            title={t("switch_language")}
          >
            <div className="relative">
              <Languages size={20} className="group-hover:scale-110 transition-transform" />
              <span className="absolute -top-1 -end-1 text-[8px] font-bold uppercase bg-primary text-on-primary px-1 rounded-sm leading-tight">
                {currentLocale}
              </span>
            </div>
          </button>

          <LocaleModal
            isOpen={isLocaleModalOpen}
            onClose={() => setIsLocaleModalOpen(false)}
          />
        </div>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="w-10 h-10 rounded-xl hover:bg-surface-container-high transition-all flex items-center justify-center text-on-surface/60 hover:text-primary group border border-transparent hover:border-primary/20"
          title={t("toggle_theme")}
        >
          {mounted ? (
            theme === "dark" ? (
              <Sun size={20} className="group-hover:rotate-45 transition-transform" />
            ) : (
              <Moon size={20} className="group-hover:-rotate-12 transition-transform" />
            )
          ) : (
            <div className="w-5 h-5 animate-pulse bg-surface-container rounded-full" />
          )}
        </button>

        {/* Notifications */}
        <NotificationDropdown />

        {/* Vertical Divider */}
        <div className="hidden sm:block w-[1px] h-8 bg-outline-variant/20 mx-1" />

        {/* Curator Profile */}
        <div className="flex items-center gap-3 cursor-pointer group/nav">
          <div className="text-end hidden md:block">
            <Typography.Body className="text-xs font-semibold leading-none group-hover/nav:text-primary transition-colors">
              {user ? `${user.firstName} ${user.lastName || ''}` : t("curator_admin")}
            </Typography.Body>
            <Typography.HeaderMono className="text-[9px] text-primary mt-1 opacity-70">
              {t("access_level", { level: role || "Level 4" })}
            </Typography.HeaderMono>
          </div>

          <div className="relative w-10 h-10 rounded-xl bg-surface-container-highest border border-outline-variant/10 overflow-hidden flex items-center justify-center group-hover/nav:border-primary/50 transition-all shadow-md">
            <input
              type="file"
              accept="image/png, image/jpeg, image/webp"
              onChange={handleAvatarUpload}
              disabled={isUploadingAvatar}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
              title="Change Profile Picture"
            />
            {isUploadingAvatar ? (
              <div className="w-4 h-4 rounded-full border-2 border-primary border-t-transparent animate-spin" />
            ) : user?.profileImage ? (
              <img src={user.profileImage} alt="Avatar" className="w-full h-full object-cover group-hover/nav:opacity-50 transition-opacity" />
            ) : (
              <span className="text-primary font-mono font-bold text-sm tracking-widest group-hover/nav:opacity-50 transition-opacity">
                {getInitials()}
              </span>
            )}

            {/* Hover Overlay */}
            {!isUploadingAvatar && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover/nav:opacity-100 transition-opacity pointer-events-none">
                <span className="text-white text-[8px] font-bold tracking-widest uppercase">Edit</span>
              </div>
            )}
          </div>
        </div>
      </div>

    </header>
  );
}
