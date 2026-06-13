import React from "react";
import { ArrowLeft } from "lucide-react";
import { Link, useRouter } from "@/src/i18n/navigation";
import { useTranslations } from "next-intl";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Button } from "@/src/components/shared/ui/Button";

export function LandmarkFormHeader({
  modeLabel,
  title,
  submitLabel,
  submitIcon,
  submitDisabled,
  onDiscard,
  discardLabel,
}) {
  const t = useTranslations("Landmarks");
  const router = useRouter();
  const effectiveDiscardLabel = discardLabel || t("form.discard");

  return (
    <div className="z-20 py-3 bg-background/95 border-b border-outline-variant/5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/landmarks">
            <Button variant="ghost" size="icon" className="h-10 w-10 text-on-surface/40 hover:text-primary">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <Typography.HeaderMono className="text-[10px] uppercase tracking-[0.3em] opacity-40 font-bold mb-0.5">
              {modeLabel}
            </Typography.HeaderMono>
            <Typography.Headline level={2} className="text-xl font-serif italic text-primary leading-none">
              {title}
            </Typography.Headline>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="ghost"
            onClick={onDiscard ?? (() => router.back())}
            className="text-on-surface/60 hover:text-error transition-colors"
          >
            {effectiveDiscardLabel}
          </Button>
          <Button type="submit" variant="primary" disabled={submitDisabled} className="shadow-xl shadow-primary/20 min-w-[160px]">
            {submitIcon}
            {submitLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
