"use client";

import { useState } from "react";
import { Loader2, Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { Role, sendMessageType } from "@/utils/types";

type MessageInputProps = {
  onSend: (payload: sendMessageType) => void;
  applicationId: number;
  receiverId: number;
  receiverRole: Role;
  recipientName?: string;
  disabled?: boolean;
};

export default function MessageInput({
  onSend,
  applicationId,
  receiverId,
  receiverRole,
  recipientName,
  disabled = false,
}: MessageInputProps) {
  const [content, setContent] = useState("");

  const submitMessage = () => {
    const trimmed = content.trim();
    if (!trimmed || disabled) return;

    onSend({
      receiverId,
      receiverRole,
      content: trimmed,
      applicationId,
    });
    setContent("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitMessage();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submitMessage();
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="border-t border-primary-200 bg-card p-3 sm:p-4"
    >
      <div className="flex items-end gap-2 rounded-2xl border border-primary-200 bg-primary-50/70 p-2 transition-all focus-within:border-primary-400 focus-within:bg-background focus-within:ring-2 focus-within:ring-secondary/35">
        <Textarea
          disabled={disabled}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          placeholder={
            recipientName
              ? `Message ${recipientName}...`
              : "Write a message..."
          }
          className="min-h-9 max-h-32 flex-1 resize-none border-0 bg-transparent px-2 py-1.5 text-sm shadow-none focus-visible:ring-0"
        />
        <Button
          type="submit"
          size="icon-sm"
          disabled={disabled || !content.trim()}
          className="size-9 shrink-0 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90"
          aria-label="Send message"
        >
          {disabled ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Send className="size-4" />
          )}
        </Button>
      </div>
      <p className="mt-1.5 hidden px-1 text-[11px] text-muted-foreground sm:block">
        Press <kbd className="rounded bg-primary-100 px-1 py-0.5 font-sans text-[10px]">Enter</kbd> to send,{" "}
        <kbd className="rounded bg-primary-100 px-1 py-0.5 font-sans text-[10px]">Shift + Enter</kbd> for a new line
      </p>
    </form>
  );
}
