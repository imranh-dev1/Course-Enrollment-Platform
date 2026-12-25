import type { ComponentPropsWithRef } from "react";
import { cn } from "@/lib/utils";

export function Label({ className, ...props }: ComponentPropsWithRef<"label">) {
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: htmlFor is supplied by the consuming form
    <label className={cn("field-label", className)} {...props} />
  );
}
