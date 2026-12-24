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

  useEffect(() => {
    if (!env.googleClientId) return;

    const scriptId = "google-identity-script";

    const renderButton = () => {
      if (!window.google || !divRef.current) return;
      window.google.accounts.id.initialize({
        client_id: env.googleClientId,
        callback: (response: { credential?: string }) => {
          if (response.credential) onCredential(response.credential);
        },
      });
      divRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(divRef.current, {
        theme: "outline",
        size: "large",
        width: 320,
      });
    };

    const existing = document.getElementById(
      scriptId,
    ) as HTMLScriptElement | null;
    if (existing) {
      renderButton();
      return;
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.id = scriptId;
    script.onload = renderButton;
    document.body.appendChild(script);
  }, [onCredential]);

  if (!env.googleClientId) {
    return (
      <p className="rounded-md border border-dashed p-3 text-xs text-slate-500">
        Google login is not configured yet. Set{" "}
        <code>NEXT_PUBLIC_GOOGLE_CLIENT_ID</code> in frontend env.
      </p>
    );
  }

  return <div ref={divRef} className="min-h-[44px]" />;
}
