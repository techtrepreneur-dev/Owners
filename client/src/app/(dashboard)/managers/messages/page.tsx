"use client";

import { useSearchParams } from "next/navigation";

import Header from "@/components/Header";
import Loading from "@/components/Loading";
import ChatPage from "@/components/messages/ChatPage";
import useMe from "@/hooks/auth/useMe";

export default function ManagerMessages() {
  const { data: me } = useMe();
  const searchParams = useSearchParams();
  const appIdParam = searchParams.get("applicationId");
  const parsedId = appIdParam ? Number(appIdParam) : NaN;
  const initialAppId = Number.isFinite(parsedId) && parsedId > 0 ? parsedId : null;

  return (
    <div className="dashboard-container">
      <Header title="Messages" subtitle="Conversations with tenants" />
      <div className="mt-4">
        {me?.data ? (
          <ChatPage
            initialApplicationId={initialAppId}
            currentUserRole="manager"
          />
        ) : (
          <Loading />
        )}
      </div>
    </div>
  );
}