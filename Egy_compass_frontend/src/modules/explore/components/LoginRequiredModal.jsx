"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { LogIn, UserPlus, X } from "lucide-react";
import { Typography } from "@/src/components/shared/ui/Typography";
import { usePathname } from "@/src/i18n/navigation";

export default function LoginRequiredModal({ onClose, message }) {
  const t = useTranslations("Explore.Detail");
  const locale = useLocale();
  const router = useRouter();

  const pathname = usePathname();

  const handleLogin = () => {
    onClose();
    router.push(`/${locale}/login?redirect=${encodeURIComponent(pathname)}`);
  };

  const handleSignup = () => {
    onClose();
    router.push(`/${locale}/register?role=Tourist&redirect=${encodeURIComponent(pathname)}`);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div
        className="w-full max-w-md bg-surface-container-lowest border border-outline-variant/20 rounded-3xl shadow-[0_32px_128px_rgba(0,0,0,0.5)] overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        onClick={e => e.stopPropagation()}
      >
        <div className="relative p-6 pt-8 flex flex-col items-center text-center gap-4">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-on-surface-variant hover:bg-surface-container rounded-full transition-colors"
          >
            <X size={20} />
          </button>

          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-2">
            <LogIn size={28} className="text-primary" />
          </div>

          <Typography.Headline level={3} className="font-black text-on-surface">
            {t("login_required_title", { defaultValue: "Sign In Required" })}
          </Typography.Headline>

          <Typography.Body className="text-on-surface-variant mb-4">
            {message || t("login_required_desc", { defaultValue: "You must be logged in as a Tourist to book landmarks or add them to your itinerary." })}
          </Typography.Body>

          <div className="flex flex-col gap-3 w-full">
            <button
              onClick={handleLogin}
              className="w-full h-12 rounded-xl bg-primary text-on-primary font-bold text-sm hover:bg-primary/90 transition-all flex items-center justify-center gap-2"
            >
              <LogIn size={18} />
              {t("login_now", { defaultValue: "Log In to Continue" })}
            </button>
            <button
              onClick={handleSignup}
              className="w-full h-12 rounded-xl bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-bold text-sm transition-all flex items-center justify-center gap-2"
            >
              <UserPlus size={18} />
              {t("create_account", { defaultValue: "Create a Free Account" })}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
