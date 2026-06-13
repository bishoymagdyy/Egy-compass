"use client";

import { ImageUploader } from "@/src/components/shared/ImageUploader";
import { useState } from "react";
import { Typography } from "@/src/components/shared/ui/Typography";

export default function UploadTestPage() {
  const [uploadedUrl, setUploadedUrl] = useState("");

  const handleSuccess = (url) => {
    setUploadedUrl(url);
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8 lg:p-24 bg-background">
      <div className="glass-panel w-full max-w-lg p-8 rounded-2xl border border-outline-variant/10">
        <Typography.Headline level={2} className="text-primary mb-2 text-center">
            Cloud Upload Test
        </Typography.Headline>
        
        <Typography.HeaderMono className="text-center opacity-60 mb-8">
            DEBUG: ImageKit.io Configuration Verification
        </Typography.HeaderMono>
        
        <ImageUploader onSuccess={handleSuccess} folder="/debug-tests" />
        
        {uploadedUrl && (
          <div className="mt-8 p-4 bg-surface-container rounded-xl border border-outline-variant/20 transition-all">
            <Typography.Label className="opacity-60 mb-2">Returned URL:</Typography.Label>
            <a 
              href={uploadedUrl} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-sm font-mono text-primary break-all hover:underline"
            >
              {uploadedUrl}
            </a>
          </div>
        )}
      </div>
    </main>
  );
}
