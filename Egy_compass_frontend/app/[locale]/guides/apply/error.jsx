"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/src/components/shared/ui/Button";
import { Typography } from "@/src/components/shared/ui/Typography";

export default function ErrorBoundary({ error, reset }) {
  const t = useTranslations();

  useEffect(() => {
    console.error("Guide Apply Page Error:", error);
  }, [error]);

  return (
    <div className="w-full flex-1 flex flex-col items-center justify-center p-6 text-center">
      <div className="w-20 h-20 rounded-full bg-error/10 flex items-center justify-center mb-6">
        <AlertTriangle className="w-10 h-10 text-error" />
      </div>
      <Typography.Headline level={2} className="text-2xl font-bold mb-3 text-on-surface">
        Something went wrong!
      </Typography.Headline>
      <Typography.Body className="text-on-surface-variant max-w-md mb-8">
        We couldn't load the application form. Please try again or refresh the page.
      </Typography.Body>
      <Button onClick={() => reset()} className="px-8 h-12">
        Try Again
      </Button>
    </div>
  );
}
