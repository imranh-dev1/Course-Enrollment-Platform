"use client";

import { useEffect, useRef } from "react";
import { env } from "@/lib/env";

type GoogleIdentity = {
  accounts: {
    id: {
      initialize: (config: {
        client_id: string;
        callback: (response: { credential?: string }) => void;
      }) => void;
      renderButton: (
        parent: HTMLElement,
        options: Record<string, unknown>,
      ) => void;
    };
  };
};

declare global {
  interface Window {
    google?: GoogleIdentity;
  }
}

type Props = {
  onCredential: (credential: string) => void;
};

export function GoogleSignInButton({ onCredential }: Props) {
  const divRef = useRef<HTMLDivElement>(null);
  const callbackRef = useRef(onCredential);
  callbackRef.current = onCredential;

  useEffect(() => {
    if (!env.googleClientId) return;

    const scriptId = "google-identity-script";

    const renderButton = () => {
      if (!window.google || !divRef.current) return;
      window.google.accounts.id.initialize({
        client_id: env.googleClientId,
        callback: (response: { credential?: string }) => {
          if (response.credential) callbackRef.current(response.credential);
        },
      });
      divRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(divRef.current, {
        theme: "outline",
        size: "large",
        width: 320,
      });
    };

    const existing = document.getElementById(scriptId);
    if (existing) {
      if (window.google) renderButton();
      else existing.addEventListener("load", renderButton, { once: true });
      return () => existing.removeEventListener("load", renderButton);
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.id = scriptId;
    script.onload = renderButton;
    document.body.appendChild(script);

    return () => {
      script.removeEventListener("load", renderButton);
    };
  }, []);

  if (!env.googleClientId) {
    return (
      <p className="rounded-lg border border-dashed border-border bg-muted/40 px-3 py-2 text-center text-xs text-muted-foreground">
        Google sign-in is unavailable until{" "}
        <code className="font-medium">NEXT_PUBLIC_GOOGLE_CLIENT_ID</code> is
        configured.
      </p>
    );
  }

  return <div ref={divRef} className="flex min-h-[44px] justify-center" />;
}
