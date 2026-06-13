"use client";

import { Suspense, use } from "react";
import { useTranslations } from "next-intl";
import { ResetPasswordForm } from "@/src/modules/auth/components/ResetPasswordForm";
import { Typography } from "@/src/components/shared/ui/Typography";

export default function ResetPasswordPage({ searchParams }) {
  const t = useTranslations("Auth");
  const unwrappedSearchParams = use(searchParams);
  const token = unwrappedSearchParams.token;

  return (
    <main className="grow flex items-center justify-center px-6 pt-24 pb-12 relative overflow-hidden min-h-screen w-full">

      <section className="relative z-10 w-full max-w-xl">
        {/* Asymmetrical Header */}
        <div className="mb-8">
          <p className="font-mono text-primary text-[10px] tracking-[0.2em] uppercase mb-3 ps-1 border-l-2 border-primary rtl:border-l-0 rtl:border-r-2"> {t("security_protocol")} </p>
          <Typography.Headline level={2} className="leading-tight">
            {t("reset_title")}
          </Typography.Headline>
        </div>

        <Suspense fallback={<div className="h-[400px] bg-surface-container/50 animate-pulse rounded-xl" />}>
          <ResetPasswordForm token={token} />
        </Suspense>

        {/* Contextual Artifact Info */}
        <div className="mt-8 flex items-start gap-4 p-4 rounded-xl bg-surface-container-lowest/50 border border-outline-variant/10">
          <span className="material-symbols-outlined text-primary-fixed-dim" style={{ fontVariationSettings: "'FILL' 1" }}>
            security
          </span>
          <div>
            <h4 className="font-label text-[11px] text-primary tracking-widest uppercase mb-1">{t("technical.session")}</h4>
            <p className="text-[11px] text-on-surface/50 leading-relaxed">
              {t("technical.session_desc")}
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
