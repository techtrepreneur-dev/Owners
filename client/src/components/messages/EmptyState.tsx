"use client";

import { ArrowRight, MessageSquareText } from "lucide-react";

import { Button } from "@/components/ui/button";

type EmptyStateProps = {
  hasConversations?: boolean;
  onOpenFirst?: () => void;
};

export default function EmptyState({
  hasConversations = false,
  onOpenFirst,
}: EmptyStateProps) {
  return (
    <div className="flex h-full flex-col items-center justify-center px-6 py-12 text-center">
      <div className="mb-5 flex size-16 items-center justify-center rounded-2xl border border-primary-200 bg-primary-50 shadow-xs">
        <MessageSquareText className="size-7 text-primary-700" />
      </div>
      <h3 className="text-base font-bold text-foreground">
        {hasConversations ? "Select a conversation" : "Your inbox is quiet"}
      </h3>
      <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-muted-foreground">
        {hasConversations
          ? "Pick a thread from the left to view your message history and reply."
          : "Once a rental application is approved, you can message each other directly here."}
      </p>
      {hasConversations && onOpenFirst && (
        <Button
          type="button"
          onClick={onOpenFirst}
          variant="secondary"
          size="sm"
          className="mt-5 rounded-full font-semibold"
        >
          Open latest conversation
          <ArrowRight className="size-4" />
        </Button>
      )}
    </div>
  );
}
