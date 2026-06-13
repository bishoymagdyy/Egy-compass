"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { AlertTriangle } from "lucide-react";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Button } from "@/src/components/shared/ui/Button";
import { Skeleton } from "@/src/components/shared/ui/Skeleton";

export function UserLoadingView() {
  return (
    <div className="p-12 space-y-12">
      <div className="flex items-center gap-8">
        <Skeleton className="w-32 h-32 rounded-full" />
        <div className="space-y-4">
          <Skeleton className="h-10 w-64" />
          <div className="flex gap-2"><Skeleton className="h-5 w-16" /><Skeleton className="h-5 w-24" /></div>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-6"><Skeleton className="h-24 rounded-2xl" /><Skeleton className="h-24 rounded-2xl" /><Skeleton className="h-24 rounded-2xl" /></div>
      <div className="grid grid-cols-3 gap-12"><Skeleton className="h-48" /><Skeleton className="col-span-2 h-48" /></div>
    </div>
  );
}

export function UserErrorView({ onRetry }) {
  const t = useTranslations("Users.profile");
  return (
    <div className="p-20 text-center space-y-4 flex flex-col items-center">
      <AlertTriangle size={64} className="text-error/40 mb-4" />
      <Typography.Headline level={3} className="font-serif italic">{t("error")}</Typography.Headline>
      <Typography.Body className="opacity-40">{t("error_desc")}</Typography.Body>
      <Button variant="outline" onClick={onRetry} className="mt-6">Try Again</Button>
    </div>
  );
}
