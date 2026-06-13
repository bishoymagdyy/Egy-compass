"use client";

import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { useVerifyEmail, useResendVerificationEmail } from "../hooks/useAuth";
import { useTranslations } from "next-intl";

import { Link } from "@/src/i18n/navigation";
import { Typography } from "../../../components/shared/ui/Typography";

export function VerifyEmailLayout() {
  const t = useTranslations("UserAuth");
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const verifyMutation = useVerifyEmail();
  const resendMutation = useResendVerificationEmail();
  
  // Use a ref to prevent strict-mode double-firing
  const isVerifying = useRef(false);

  useEffect(() => {
    if (token && !isVerifying.current) {
      isVerifying.current = true;
      verifyMutation.mutate({ token });
    }
  }, [token]);

  return (
    <div className="glass-panel w-full max-w-md p-8 md:p-10 rounded-2xl shadow-2xl relative overflow-hidden text-center">
        
        {/* Decorative top border */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

        {/* Default State: Tell user to check their email */}
        {!token && (
          <div className="flex flex-col items-center animate-in zoom-in duration-500">
            <div className="w-16 h-16 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center mb-5 shadow-[0_0_20px_rgba(230,196,121,0.2)]">
              <svg className="w-8 h-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <Typography.Headline level={2} className="mb-2">{t("verify.check_email_title")}</Typography.Headline>
            <Typography.Body>{t("verify.check_email_desc")}</Typography.Body>
          </div>
        )}

        {verifyMutation.isPending && (
          <div className="flex flex-col items-center animate-in zoom-in duration-500">
            <div className="w-12 h-12 border-2 border-primary border-t-transparent rounded-full animate-spin mb-6 shadow-[0_0_15px_rgba(230,196,121,0.2)]"></div>
            <Typography.Headline level={2} className="mb-2">{t("verify.verifying_title")}</Typography.Headline>
            <Typography.Body>{t("verify.verifying_desc")}</Typography.Body>
          </div>
        )}

        {verifyMutation.isError && (
          <div className="flex flex-col items-center animate-in zoom-in duration-500">
            <div className="w-16 h-16 rounded-full bg-error/10 border border-error/30 flex items-center justify-center mb-5">
              <svg className="w-8 h-8 text-error" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <Typography.Headline level={2} className="mb-2 text-error">{t("verify.failed_title")}</Typography.Headline>
            <Typography.Body className="mb-6">{verifyMutation.error?.response?.data?.message || t("verify.failed_desc")}</Typography.Body>
            <div className="flex gap-4">
              <button 
                onClick={() => {
                  if (!resendMutation.isPending) {
                    resendMutation.mutate({ token });
                  }
                }}
                disabled={resendMutation.isPending}
                className="px-6 py-2 bg-secondary text-secondary-foreground rounded-md font-medium hover:bg-secondary/90 transition-colors shadow-sm disabled:opacity-50"
              >
                {resendMutation.isPending ? "..." : (t("verify.resend_btn") || "Retry")}
              </button>
              <Link 
                href="/login" 
                className="px-6 py-2 bg-primary text-primary-foreground rounded-md font-medium hover:bg-primary/90 transition-colors shadow-[0_0_15px_rgba(230,196,121,0.2)]"
              >
                {t("verify.go_to_login") || "Go to Login"}
              </Link>
            </div>
          </div>
        )}

        {verifyMutation.isSuccess && (
          <div className="flex flex-col items-center animate-in zoom-in duration-500">
            <div className="w-16 h-16 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center mb-5 shadow-[0_0_20px_rgba(230,196,121,0.2)]">
              <svg className="w-8 h-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <Typography.Headline level={2} className="mb-2">{t("verify.success_title")}</Typography.Headline>
            <Typography.Body>{t("verify.success_desc")}</Typography.Body>
          </div>
        )}

    </div>
  );
}
