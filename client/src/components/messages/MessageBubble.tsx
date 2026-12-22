"use client";

import { format } from "date-fns";
import { Check, CheckCheck } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageHeader,
} from "@/components/ui/message";
import { cn } from "@/lib/utils";
import type { Role, messageType } from "@/utils/types";

type MessageBubbleProps = {
  message: messageType;
  currentUserId: number;
  currentUserRole: Role;
  otherPartyName?: string;
  showHeader?: boolean;
  showAvatar?: boolean;
  showFooter?: boolean;
};

function getInitials(name?: string) {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0][0]?.toUpperCase() ?? "?";
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}

export default function MessageBubble({
  message,
  currentUserId,
  currentUserRole,
  otherPartyName,
  showHeader = true,
  showAvatar = true,
  showFooter = true,
}: MessageBubbleProps) {
  const isOwn =
    message.senderId === currentUserId &&
    message.senderRole === currentUserRole;

  const senderLabel =
    otherPartyName?.trim() ||
    (message.senderRole === "manager" ? "Agent" : "Tenant");

  const formattedTime = format(new Date(message.createdAt), "h:mm a");

  return (
    <Message align={isOwn ? "end" : "start"} className="gap-2.5">
      {!isOwn &&
        (showAvatar ? (
          <MessageAvatar className="size-8 bg-transparent">
            <Avatar className="size-8 border border-primary-200">
              <AvatarFallback className="bg-primary-100 text-[11px] font-semibold text-primary-700">
                {getInitials(senderLabel)}
              </AvatarFallback>
            </Avatar>
          </MessageAvatar>
        ) : (
          <div className="w-8 shrink-0" aria-hidden="true" />
        ))}

      <MessageContent className="gap-1">
        {!isOwn && showHeader && (
          <MessageHeader className="gap-1.5 px-1 text-[11px]">
            <span className="font-semibold text-foreground">{senderLabel}</span>
            <span className="text-primary-400">&bull;</span>
            <span className="capitalize">
              {message.senderRole === "manager" ? "Agent" : "Tenant"}
            </span>
          </MessageHeader>
        )}

        <Bubble
          align={isOwn ? "end" : "start"}
          variant={isOwn ? "default" : "muted"}
          className="max-w-[85%] sm:max-w-[72%]"
        >
          <BubbleContent
            className={cn(
              "whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-xs",
              isOwn
                ? "rounded-br-xs bg-primary text-primary-foreground"
                : "rounded-bl-xs border-primary-200/80 bg-primary-100 text-foreground",
            )}
          >
            {message.content}
          </BubbleContent>
        </Bubble>

        {showFooter && (
          <MessageFooter className="gap-1 px-1 text-[11px]">
            <time dateTime={message.createdAt}>{formattedTime}</time>
            {isOwn && (
              <span
                className="inline-flex items-center"
                title={message.isRead ? "Read" : "Sent"}
              >
                {message.isRead ? (
                  <CheckCheck
                    className="size-3.5 text-secondary-800"
                    aria-label="Read"
                  />
                ) : (
                  <Check
                    className="size-3.5 text-muted-foreground"
                    aria-label="Sent"
                  />
                )}
              </span>
            )}
          </MessageFooter>
        )}
      </MessageContent>
    </Message>
  );
}
