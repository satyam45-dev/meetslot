"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

type CopyLinkButtonProps = {
  path: string;
};

const labels = {
  idle: "Copy link",
  copied: "Copied",
  failed: "Copy failed",
};

const CopyLinkButton = ({ path }: CopyLinkButtonProps) => {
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
      size="lg"
      onClick={copyLink}
      className="h-11 w-full shrink-0 px-5 md:w-36"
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
