"use client";

import React, { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Typography } from "@/src/components/shared/ui/Typography";
import ApplyGuideForm from "./ApplyGuideForm";
import { useAuthStore } from "@/src/stores/authStore";
import { useMe } from "@/src/modules/auth/hooks/useAuth";
import { useGuideProfile } from "../hooks/useGuide";
import { useRouter } from "@/src/i18n/navigation";
import { AlertCircle, CheckCircle2, Clock } from "lucide-react";
import { Button } from "@/src/components/shared/ui/Button";
import { cn } from "@/src/utils/cn";

export default function ApplyGuideModule() {
  const t = useTranslations("Guides.Apply");
  const { isAuthenticated } = useAuthStore();
  const { isLoading: isAuthLoading } = useMe();
  const { data: profile, isLoading: isProfileLoading } = useGuideProfile({
    enabled: isAuthenticated,
  });
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || isAuthLoading || isProfileLoading) {
    return (
      <div className="w-full flex justify-center py-24">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="w-full max-w-2xl mx-auto flex flex-col items-center justify-center text-center py-24 px-4">
        <div className="w-20 h-20 rounded-full bg-error/10 flex items-center justify-center mb-6">
          <AlertCircle className="w-10 h-10 text-error" />
        </div>
        <Typography.Headline level={2} className="text-2xl font-bold mb-4">
          {t("form.auth_required")}
        </Typography.Headline>
        <Button onClick={() => router.push("/login")} className="px-8 mt-4">
          Login to Continue
        </Button>
      </div>
    );
  }

  // --- Approach B: Block duplicate applications and route to dashboard ---
  if (profile && (profile.licenseStatus === "Pending" || profile.licenseStatus === "Approved")) {
    const isApproved = profile.licenseStatus === "Approved";
    
    return (
      <div className="w-full max-w-2xl mx-auto flex flex-col items-center justify-center text-center py-24 px-4">
        <div className={cn(
          "w-20 h-20 rounded-full flex items-center justify-center mb-6",
          isApproved ? "bg-primary/10 text-primary" : "bg-secondary/10 text-secondary"
        )}>
          {isApproved ? <CheckCircle2 className="w-10 h-10" /> : <Clock className="w-10 h-10" />}
        </div>
        
        <Typography.Headline level={2} className="text-3xl font-serif italic text-primary mb-4">
          {isApproved ? t("status.approved_title") : t("status.pending_title")}
        </Typography.Headline>
        
        <Typography.Body className="text-lg text-on-surface-variant max-w-md mb-8">
          {isApproved ? t("status.approved_desc") : t("status.pending_desc")}
        </Typography.Body>
        
        <Button onClick={() => router.push("/profile")} className="px-8 h-12 shadow-xl shadow-primary/20">
          {t("status.dashboard_btn")}
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-8 md:gap-12 pb-24">
      <div className="text-center max-w-2xl mx-auto">
        <Typography.Headline level={1} className="text-4xl md:text-5xl font-serif italic text-primary mb-4">
          {t("title")}
        </Typography.Headline>
        <Typography.Body className="text-lg text-on-surface-variant leading-relaxed">
          {t("subtitle")}
        </Typography.Body>
      </div>

      {profile && profile.licenseStatus === "Rejected" && (
        <div className="bg-error/10 border border-error/20 p-4 rounded-xl flex items-start gap-4">
          <AlertCircle className="w-6 h-6 text-error shrink-0 mt-0.5" />
          <Typography.Body className="text-error font-medium">
            {t("status.rejected_notice")}
          </Typography.Body>
        </div>
      )}

      <div className="bg-surface rounded-3xl shadow-sm border border-outline-variant/20 p-6 md:p-10">
        <ApplyGuideForm />
      </div>
    </div>
  );
}
