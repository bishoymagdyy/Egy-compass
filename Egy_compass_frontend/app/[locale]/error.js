"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/src/components/shared/ui/Button";
import { Typography } from "@/src/components/shared/ui/Typography";
import { AlertTriangle, RefreshCcw, Home } from "lucide-react";

export default function Error({ error, reset }) {
  const t = useTranslations("Errors");

  return (
    <main className="min-h-screen w-full flex flex-col items-center justify-center p-6 bg-background text-on-background relative overflow-hidden">
      
      {/* Background cinematic glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60vw] h-[60vw] max-w-[600px] max-h-[600px] bg-primary/10 blur-[100px] rounded-full pointer-events-none" />

      <div className="glass-panel max-w-md w-full p-8 rounded-3xl flex flex-col items-center text-center shadow-2xl relative z-10 border border-primary/20">
        <div className="w-20 h-20 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-6 shadow-inner border border-primary/20">
          <AlertTriangle size={36} className="text-primary animate-pulse" />
        </div>
        
        <Typography.Headline level={2} className="mb-3 text-primary font-serif italic">
          {t("something_wrong")}
        </Typography.Headline>
        
        <Typography.Body className="mb-8 text-on-surface-variant leading-relaxed">
          {t("unexpected_error")}
        </Typography.Body>

        <div className="flex flex-col w-full gap-3">
          <Button 
            onClick={reset}
            className="w-full flex items-center justify-center gap-2 h-12 rounded-xl bg-primary text-on-primary shadow-xl shadow-primary/20 hover:scale-[1.02] transition-transform"
          >
            <RefreshCcw size={18} />
            {t("try_again")}
          </Button>
          
          <Button 
            variant="ghost" 
            onClick={() => window.location.href = "/"}
            className="w-full flex items-center justify-center gap-2 h-12 rounded-xl text-primary hover:bg-primary/10 transition-colors"
          >
            <Home size={18} />
            {t("return_home")}
          </Button>
        </div>

        {process.env.NODE_ENV === "development" && (
          <div className="mt-8 p-4 bg-surface-container-highest rounded-xl w-full overflow-hidden border border-error/20">
            <p className="font-mono text-[10px] text-left text-error/80 break-all">
              {error?.message || "Unknown error"}
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
