import { forwardRef } from "react";

import { cn } from "@/lib/utils";

type FormTextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

export const FormTextarea = forwardRef<HTMLTextAreaElement, FormTextareaProps>(
  function FormTextarea({ className, ...props }, ref) {
    return (
      <textarea
        ref={ref}
        className={cn(
          "min-h-28 w-full rounded-2xl border border-border bg-panelElevated px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted focus:border-accent",
          className
        )}
        {...props}
      />
    );
  }
);
