"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ErrorState({
  title = "Something went wrong",
  message,
  onRetry,
}: {
  title?: string;
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start gap-3 rounded-xl border border-red-200 bg-red-50/70 px-5 py-4 text-red-900 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle
          className="mt-0.5 size-5 shrink-0 text-red-600"
          aria-hidden="true"
        />
        <div>
          <h3 className="text-sm font-semibold">{title}</h3>
          {message ? (
            <p className="mt-0.5 text-sm text-red-800">{message}</p>
          ) : null}
        </div>
      </div>
      {onRetry ? (
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={onRetry}
          className="border-red-200 bg-white text-red-800 hover:bg-red-100"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Retry
        </Button>
      ) : null}
    </div>
  );
}
