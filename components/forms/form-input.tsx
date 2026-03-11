import { forwardRef } from "react";

import { cn } from "@/lib/utils";

type FormInputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const FormInput = forwardRef<HTMLInputElement, FormInputProps>(function FormInput(
  { className, ...props },
  ref
) {
  return (
    <input
      ref={ref}
      className={cn(
        "h-11 w-full rounded-2xl border border-border bg-panelElevated px-4 text-sm text-foreground outline-none transition-colors placeholder:text-muted focus:border-accent",
        className
      )}
      {...props}
    />
  );
});
