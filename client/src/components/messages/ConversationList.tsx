"use client";

import { format, isToday, isYesterday } from "date-fns";
import { Building2, MessageSquareOff, SearchX } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Role, conversationType } from "@/utils/types";

type ConversationListProps = {
  conversations: conversationType[];
  selectedId?: number | null;
  onSelect: (conversation: conversationType) => void;
  currentUserRole: Role;
  hasSearchQuery?: boolean;
};

function getInitials(firstName?: string, lastName?: string) {
  const first = firstName?.trim()?.[0] ?? "";
  const last = lastName?.trim()?.[0] ?? "";
  return `${first}${last}`.toUpperCase() || "?";
}

function formatConversationTime(dateString: string) {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "";
  if (isToday(date)) return format(date, "h:mm a");
  if (isYesterday(date)) return "Yesterday";
  return format(date, "MMM d");
}

export default function ConversationList({
  conversations,
  selectedId,
  onSelect,
  currentUserRole,
  hasSearchQuery = false,
}: ConversationListProps) {
  if (conversations.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center text-muted-foreground">
        <div className="mb-3 flex size-12 items-center justify-center rounded-2xl border border-primary-200 bg-white shadow-xs">
          {hasSearchQuery ? (
            <SearchX className="size-5 text-primary-500" />
          ) : (
            <MessageSquareOff className="size-5 text-primary-500" />
          )}
        </div>
        <h3 className="text-sm font-semibold text-foreground">
          {hasSearchQuery ? "No matching conversations" : "No conversations yet"}
        </h3>
        <p className="mt-1 max-w-[220px] text-xs leading-relaxed">
          {hasSearchQuery
            ? "Try a different person or property name."
            : "Conversations appear automatically once an application is approved."}
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-2">
      <div className="space-y-1">
        {conversations.map((conv) => {
          const isSelected = selectedId === conv.applicationId;
          const hasUnread = conv.unreadCount > 0 && !isSelected;
          const fullName =
            `${conv.otherParty.firstName} ${conv.otherParty.lastName}`.trim() ||
            (currentUserRole === "manager" ? "Tenant" : "Agent");
          const isLastFromSelf = conv.lastMessage.senderRole === currentUserRole;
          const previewText = conv.lastMessage.content
            ? isLastFromSelf
              ? `You: ${conv.lastMessage.content}`
              : conv.lastMessage.content
            : "Start the conversation";

          return (
            <button
              key={conv.applicationId}
              type="button"
              onClick={() => onSelect(conv)}
              aria-current={isSelected ? "true" : undefined}
              className={cn(
                "group relative flex w-full items-start gap-3 rounded-xl border px-3 py-2.5 text-left transition-all",
                isSelected
                  ? "border-primary-200 bg-white shadow-xs"
                  : hasUnread
                    ? "border-secondary/40 bg-secondary/10 hover:bg-white"
                    : "border-transparent hover:border-primary-200/70 hover:bg-white/80",
              )}
            >
              {isSelected && (
                <span
                  aria-hidden="true"
                  className="absolute inset-y-2.5 left-0 w-1 rounded-r-full bg-secondary-800"
                />
              )}

              <div className="relative shrink-0 pt-0.5">
                <Avatar className="size-10 border border-primary-200">
                  <AvatarFallback
                    className={cn(
                      "text-xs font-bold",
                      isSelected
                        ? "bg-primary text-primary-foreground"
                        : "bg-primary-200/70 text-primary-800",
                    )}
                  >
                    {getInitials(
                      conv.otherParty.firstName,
                      conv.otherParty.lastName,
                    )}
                  </AvatarFallback>
                </Avatar>
                {hasUnread && (
                  <span
                    aria-hidden="true"
                    className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-secondary-800 ring-2 ring-white"
                  />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <p
                    className={cn(
                      "truncate text-sm",
                      hasUnread || isSelected
                        ? "font-bold text-foreground"
                        : "font-semibold text-foreground",
                    )}
                  >
                    {fullName}
                  </p>
                  <span className="shrink-0 text-[11px] text-muted-foreground">
                    {formatConversationTime(conv.lastMessage.createdAt)}
                  </span>
                </div>

                <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] font-medium text-primary-500">
                  <Building2 className="size-3 shrink-0" />
                  <span className="truncate">{conv.propertyName}</span>
                </p>

                <div className="mt-1 flex items-center justify-between gap-2">
                  <p
                    className={cn(
                      "truncate text-xs",
                      hasUnread
                        ? "font-semibold text-foreground"
                        : "text-muted-foreground",
                    )}
                  >
                    {previewText}
                  </p>
                  {hasUnread && (
                    <Badge
                      variant="secondary"
                      className="h-5 min-w-5 shrink-0 justify-center px-1.5 text-[11px] font-bold"
                    >
                      {conv.unreadCount > 99 ? "99+" : conv.unreadCount}
                    </Badge>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
