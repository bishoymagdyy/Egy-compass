"use client";

import { Button } from "@/src/components/shared/ui/Button";
import { Typography } from "@/src/components/shared/ui/Typography";
import { AlertCircle, RefreshCcw } from "lucide-react";

export default function Error({ error, reset }) {
  return (
    <main className="min-h-screen w-full flex flex-col items-center justify-center p-6 bg-background text-on-background">
      <div className="glass-panel max-w-md w-full p-8 rounded-2xl flex flex-col items-center text-center shadow-2xl">
        <div className="w-16 h-16 bg-error/10 text-error rounded-full flex items-center justify-center mb-6">
          <AlertCircle size={32} />
        </div>
        
        <Typography.Headline level={2} className="mb-2 text-error">
          Something went wrong
        </Typography.Headline>
        
        <Typography.Body className="mb-8 text-on-surface-variant/70">
          An unexpected error occurred while navigating. This is usually due to a temporary connection or state synchronization issue.
        </Typography.Body>

        <div className="flex flex-col w-full gap-3">
          <Button 
            onClick={reset}
            className="w-full flex items-center justify-center gap-2"
          >
            <RefreshCcw size={18} />
            Try Again
          </Button>
          
          <Button 
            variant="ghost" 
            onClick={() => window.location.href = "/"}
            className="w-full"
          >
            Return to Safest Ground
          </Button>
        </div>

        {process.env.NODE_ENV === "development" && (
          <div className="mt-8 p-4 bg-surface-container-highest rounded-lg w-full overflow-hidden">
            <p className="font-mono text-[10px] text-left text-error/80 break-all">
              {error?.message || "Unknown error"}
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
