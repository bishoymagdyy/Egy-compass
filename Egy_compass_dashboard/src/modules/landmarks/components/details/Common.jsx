import React from "react";
import { Typography } from "@/src/components/shared/ui/Typography";
import { Button } from "@/src/components/shared/ui/Button";

/**
 * Shared Notice UI for panels
 */
export function PanelNotice({ children }) {
  return (
    <div className="rounded-xl border border-outline-variant/10 bg-surface-container p-4">
      <Typography.Body className="text-xs opacity-60">{children}</Typography.Body>
    </div>
  );
}

/**
 * Shared Error UI for panels
 */
export function PanelError({ children, onRetry }) {
  return (
    <div className="rounded-xl border border-error/20 bg-error/5 p-4 flex items-center justify-between gap-3">
      <Typography.Body className="text-xs text-error">{children}</Typography.Body>
      <Button variant="outline" size="sm" onClick={onRetry}>
        Retry
      </Button>
    </div>
  );
}
