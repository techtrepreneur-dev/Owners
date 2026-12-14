"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

import Loading from "@/components/Loading";
import useMe from "@/hooks/auth/useMe";

// The session is an httpOnly cookie, so the page can't read it: it asks the API (GET /auth/user).

/** Signed-in pages. Signed out -> /signin?next=<this page>. A user on the other role's pages is sent home. */
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data, isPending, isError } = useMe();
  const role = data?.data?.role;

  const wrongRole =
    (role === "manager" && pathname.startsWith("/tenants")) ||
    (role === "tenant" && pathname.startsWith("/managers"));

  useEffect(() => {
    if (isError) {
      router.replace(`/signin?next=${encodeURIComponent(pathname)}`);
    } else if (wrongRole) {
      router.replace(role === "manager" ? "/managers/properties" : "/tenants/favorites");
    }
  }, [isError, wrongRole, role, pathname, router]);

  if (isPending || isError || wrongRole) return <Loading />;
  return <>{children}</>;
}

/** Sign-in, sign-up and the like. A signed-in user is sent to the landing page. */
export function GuestOnly({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { data } = useMe();
  const signedIn = !!data?.success;

  useEffect(() => {
    if (signedIn) router.replace("/landing");
  }, [signedIn, router]);

  // no loader: forms keep their state while /auth/user refetches
  return <>{children}</>;
}
