"use client";

import { useEffect, useRef, useState } from "react";
import Script from "next/script";

import useGoogleSignIn from "@/hooks/auth/useGoogleSignIn";

// Google Identity Services: Google gives the browser an ID token (credential), and the API
// checks it and starts the session. Only the public client id is needed here.
const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

type GoogleId = {
  initialize: (options: { client_id: string; callback: (response: { credential: string }) => void }) => void;
  renderButton: (element: HTMLElement, options: Record<string, unknown>) => void;
};

declare global {
  interface Window {
    google?: { accounts: { id: GoogleId } };
  }
}

export default function GoogleLoginButton() {
  const buttonRef = useRef<HTMLDivElement>(null);
  const [scriptReady, setScriptReady] = useState(false);
  const { mutate: googleSignIn } = useGoogleSignIn();

  useEffect(() => {
    // the script may already be there from an earlier visit to this page
    if (window.google?.accounts?.id) setScriptReady(true);
  }, []);

  useEffect(() => {
    const googleId = window.google?.accounts?.id;
    if (!scriptReady || !googleId || !buttonRef.current || !GOOGLE_CLIENT_ID) return;

    googleId.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: (response) => googleSignIn({ credential: response.credential }),
    });
    googleId.renderButton(buttonRef.current, { type: "standard", text: "signin_with", size: "medium" });
  }, [scriptReady, googleSignIn]);

  if (!GOOGLE_CLIENT_ID) return null;

  return (
    <>
      <Script src="https://accounts.google.com/gsi/client" strategy="afterInteractive" onReady={() => setScriptReady(true)} />
      <div ref={buttonRef} />
    </>
  );
}
