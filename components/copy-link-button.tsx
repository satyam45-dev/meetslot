"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

type CopyLinkButtonProps = {
  path: string;
  variant?: "default" | "outline";
  className?: string;
};

const labels = {
  idle: "Copy link",
  copied: "Copied",
  failed: "Copy failed",
};

const CopyLinkButton = ({
  path,
  variant = "default",
  className = "h-11 w-full shrink-0 px-5 md:w-36",
}: CopyLinkButtonProps) => {
  const [status, setStatus] = useState<keyof typeof labels>("idle");

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin + path);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
    setTimeout(() => setStatus("idle"), 2000);
  };

  return (
    <Button
      type="button"
      variant={variant}
      size="lg"
      onClick={copyLink}
      className={className}
    >
      {status === "copied" ? (
        <Check aria-hidden="true" />
      ) : (
        <Copy aria-hidden="true" />
      )}
      <span aria-live="polite">{labels[status]}</span>
    </Button>
  );
};

export default CopyLinkButton;
