"use client";

import { ArrowLeft, Building2 } from "lucide-react";
import toast from "react-hot-toast";

import CallButtons from "@/components/messages/CallButtons";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Role, conversationType } from "@/utils/types";

type ChatHeaderProps = {
  conversation: conversationType;
  currentUserRole: Role;
  onBack: () => void;
};

function getInitials(firstName?: string, lastName?: string) {
  const first = firstName?.trim()?.[0] ?? "";
  const last = lastName?.trim()?.[0] ?? "";
  return `${first}${last}`.toUpperCase() || "?";
}

export default function ChatHeader({
  conversation,
  currentUserRole,
  onBack,
}: ChatHeaderProps) {
  const fullName = `${conversation.otherParty.firstName} ${conversation.otherParty.lastName}`.trim();
  const roleLabel = currentUserRole === "manager" ? "Tenant" : "Agent";

  return (
    <header className="flex items-center justify-between gap-3 border-b border-primary-200 bg-card px-4 py-3">
      <div className="flex min-w-0 items-center gap-3">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onBack}
          className="shrink-0 rounded-full md:hidden"
          aria-label="Back to conversations"
        >
          <ArrowLeft className="size-4" />
        </Button>

        <Avatar className="size-10 shrink-0 border border-primary-200">
          <AvatarFallback className="bg-primary text-xs font-bold text-primary-foreground">
            {getInitials(
              conversation.otherParty.firstName,
              conversation.otherParty.lastName,
            )}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-sm font-bold text-foreground sm:text-base">
              {fullName || roleLabel}
            </h3>
            <Badge
              variant="outline"
              className="hidden border-primary-200 bg-primary-50 text-[10px] font-semibold text-primary-600 sm:inline-flex"
            >
              {roleLabel}
            </Badge>
          </div>

          <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-muted-foreground">
            <Building2 className="size-3 shrink-0 text-primary-500" />
            <span className="truncate">{conversation.propertyName}</span>
          </p>
        </div>
      </div>

      <CallButtons
        onVoiceCall={() => toast("Voice calling is coming soon")}
        onVideoCall={() => toast("Video calling is coming soon")}
      />
    </header>
  );
}
