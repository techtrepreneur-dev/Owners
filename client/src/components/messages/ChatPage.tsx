"use client";

import { useQueryClient } from "@tanstack/react-query";
import { format, isSameDay, isToday, isYesterday } from "date-fns";
import { AlertCircle, RefreshCw, Search, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import ChatHeader from "@/components/messages/ChatHeader";
import ConversationList from "@/components/messages/ConversationList";
import EmptyState from "@/components/messages/EmptyState";
import MessageBubble from "@/components/messages/MessageBubble";
import MessageInput from "@/components/messages/MessageInput";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MessageGroup } from "@/components/ui/message";
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller";
import useMe from "@/hooks/auth/useMe";
import useConversation from "@/hooks/messages/useConversation";
import useConversations from "@/hooks/messages/useConversations";
import useSendMessage from "@/hooks/messages/useSendMessage";
import { cn } from "@/lib/utils";
import type { Role, conversationType, messageType } from "@/utils/types";

type ChatPageProps = {
  initialApplicationId?: number | null;
  currentUserRole: Role;
};

type MessageRenderGroup = {
  key: string;
  dateLabel: string | null;
  messages: messageType[];
};

function formatDateDivider(dateString: string) {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "";
  if (isToday(date)) return "Today";
  if (isYesterday(date)) return "Yesterday";
  return format(date, "EEE, MMM d, yyyy");
}

function groupMessages(messages: messageType[]): MessageRenderGroup[] {
  const groups: MessageRenderGroup[] = [];

  for (const msg of messages) {
    const msgDate = new Date(msg.createdAt);
    const prevGroup = groups[groups.length - 1];
    const prevMsg = prevGroup?.messages[prevGroup.messages.length - 1];
    const prevDate = prevMsg ? new Date(prevMsg.createdAt) : null;

    const isNewDay = !prevDate || !isSameDay(prevDate, msgDate);
    const isSameSender =
      prevMsg &&
      prevMsg.senderId === msg.senderId &&
      prevMsg.senderRole === msg.senderRole;

    if (!prevGroup || isNewDay || !isSameSender) {
      groups.push({
        key: `group-${msg.id}`,
        dateLabel: isNewDay ? formatDateDivider(msg.createdAt) : null,
        messages: [msg],
      });
    } else {
      prevGroup.messages.push(msg);
    }
  }

  return groups;
}

export default function ChatPage({
  initialApplicationId = null,
  currentUserRole,
}: ChatPageProps) {
  const queryClient = useQueryClient();
  const { data: me } = useMe();
  const currentUserId = me?.data?.id;

  const {
    data: conversationsResponse,
    isPending: conversationsPending,
    isError: conversationsError,
    refetch: refetchConversations,
  } = useConversations();

  const [selected, setSelected] = useState<conversationType | null>(null);
  const [dismissedInitial, setDismissedInitial] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    setDismissedInitial(false);
  }, [initialApplicationId]);

  const activeApplicationId =
    selected?.applicationId ??
    (!dismissedInitial ? initialApplicationId : null);

  const {
    data: conversationData,
    isLoading: conversationLoading,
    isError: conversationError,
    refetch: refetchConversation,
  } = useConversation(activeApplicationId);

  const { mutate: sendMessage, isPending: sending } = useSendMessage();

  const conversationList = useMemo(
    () => conversationsResponse?.data ?? [],
    [conversationsResponse?.data],
  );

  // If opened via ?applicationId=X for a thread with zero messages yet, synthesize a conversation item
  const activeConversation = useMemo<conversationType | null>(() => {
    if (selected) return selected;

    if (!dismissedInitial && initialApplicationId) {
      const fromList = conversationList.find(
        (c) => c.applicationId === initialApplicationId,
      );
      if (fromList) return fromList;

      if (conversationData?.conversation) {
        const meta = conversationData.conversation;
        return {
          applicationId: meta.applicationId,
          propertyId: meta.propertyId,
          propertyName: meta.propertyName,
          otherParty: meta.otherParty,
          lastMessage: {
            content: "",
            createdAt: new Date().toISOString(),
            isRead: true,
            senderRole: currentUserRole,
          },
          unreadCount: 0,
        };
      }
    }

    return null;
  }, [
    selected,
    dismissedInitial,
    initialApplicationId,
    conversationList,
    conversationData?.conversation,
    currentUserRole,
  ]);

  // Include newly opened empty thread in the sidebar if it's not yet in conversations list
  const sidebarConversations = useMemo(() => {
    if (
      activeConversation &&
      !conversationList.some(
        (c) => c.applicationId === activeConversation.applicationId,
      )
    ) {
      return [activeConversation, ...conversationList];
    }
    return conversationList;
  }, [activeConversation, conversationList]);

  const filteredConversations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return sidebarConversations;
    return sidebarConversations.filter((conv) => {
      const fullName =
        `${conv.otherParty.firstName} ${conv.otherParty.lastName}`.toLowerCase();
      return (
        fullName.includes(q) || conv.propertyName.toLowerCase().includes(q)
      );
    });
  }, [sidebarConversations, searchQuery]);

  const totalUnread = useMemo(
    () =>
      conversationList.reduce((sum, conv) => sum + (conv.unreadCount || 0), 0),
    [conversationList],
  );

  // Sync unread badge in sidebar after opening a conversation (GET marks messages read on server)
  useEffect(() => {
    if (!activeApplicationId || !conversationData) return;
    const match = conversationList.find(
      (c) => c.applicationId === activeApplicationId,
    );
    if (match && match.unreadCount > 0) {
      queryClient.invalidateQueries({ queryKey: ["messages", "conversations"] });
    }
  }, [activeApplicationId, conversationData, conversationList, queryClient]);

  const messages = conversationData?.messages ?? [];
  const messageGroups = useMemo(() => groupMessages(messages), [messages]);

  if (!currentUserId) {
    return (
      <div className="flex h-80 items-center justify-center rounded-2xl border border-primary-200 bg-card text-sm text-muted-foreground">
        Sign in to view your messages.
      </div>
    );
  }

  const handleSelectConversation = (conv: conversationType) => {
    setDismissedInitial(false);
    setSelected(conv);
  };

  const handleBack = () => {
    setSelected(null);
    setDismissedInitial(true);
  };

  const otherPartyFullName = activeConversation
    ? `${activeConversation.otherParty.firstName} ${activeConversation.otherParty.lastName}`.trim()
    : "";

  const hasActiveThread = Boolean(activeConversation);

  return (
    <div className="flex h-[calc(100dvh-13rem)] min-h-[520px] max-h-[820px] overflow-hidden rounded-2xl border border-primary-200 bg-card shadow-sm">
      {/* Sidebar: conversation list */}
      <aside
        className={cn(
          "w-full shrink-0 flex-col border-r border-primary-200 bg-primary-50/70 md:flex md:w-80 lg:w-[340px]",
          hasActiveThread ? "hidden" : "flex",
        )}
      >
        <div className="space-y-3 border-b border-primary-200 bg-card/80 p-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-foreground">Inbox</h2>
              <p className="text-xs text-muted-foreground">
                Approved application threads
              </p>
            </div>
            {totalUnread > 0 && (
              <Badge variant="secondary" className="font-bold">
                {totalUnread} unread
              </Badge>
            )}
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name or property..."
              className="h-9 rounded-xl border-primary-200 bg-background pl-8 text-xs"
            />
          </div>
        </div>

        {conversationsPending ? (
          <div className="flex-1 space-y-2 p-3">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="flex items-center gap-3 rounded-xl border border-primary-200/60 bg-white/70 p-3"
              >
                <div className="size-10 shrink-0 animate-pulse rounded-full bg-primary-200" />
                <div className="flex-1 space-y-2">
                  <div className="h-3.5 w-2/3 animate-pulse rounded bg-primary-200" />
                  <div className="h-3 w-4/5 animate-pulse rounded bg-primary-100" />
                </div>
              </div>
            ))}
          </div>
        ) : conversationsError ? (
          <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
            <AlertCircle className="mb-2 size-6 text-destructive" />
            <p className="text-sm font-semibold text-foreground">
              Couldn&rsquo;t load conversations
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => refetchConversations()}
              className="mt-3 rounded-full"
            >
              <RefreshCw className="size-3.5" />
              Retry
            </Button>
          </div>
        ) : (
          <ConversationList
            conversations={filteredConversations}
            selectedId={activeConversation?.applicationId ?? null}
            onSelect={handleSelectConversation}
            currentUserRole={currentUserRole}
            hasSearchQuery={Boolean(searchQuery.trim())}
          />
        )}
      </aside>

      {/* Main chat area */}
      <section
        className={cn(
          "min-w-0 flex-1 flex-col bg-background md:flex",
          hasActiveThread ? "flex" : "hidden",
        )}
      >
        {!activeConversation ? (
          <EmptyState
            hasConversations={conversationList.length > 0}
            onOpenFirst={() => {
              if (conversationList[0]) {
                setSelected(conversationList[0]);
              }
            }}
          />
        ) : (
          <>
            <ChatHeader
              conversation={activeConversation}
              currentUserRole={currentUserRole}
              onBack={handleBack}
            />

            <div className="relative min-h-0 flex-1 bg-gradient-to-b from-primary-50/30 to-background">
              {conversationLoading ? (
                <div className="flex h-full flex-col justify-end gap-4 p-4 sm:p-6">
                  <div className="h-12 w-2/3 animate-pulse rounded-2xl bg-primary-100" />
                  <div className="h-12 w-1/2 self-end animate-pulse rounded-2xl bg-primary-200/70" />
                  <div className="h-14 w-3/5 animate-pulse rounded-2xl bg-primary-100" />
                </div>
              ) : conversationError ? (
                <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                  <AlertCircle className="mb-2 size-7 text-destructive" />
                  <h4 className="text-sm font-semibold text-foreground">
                    Unable to load this conversation
                  </h4>
                  <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                    Make sure the application is approved and try again.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => refetchConversation()}
                    className="mt-4 rounded-full"
                  >
                    <RefreshCw className="size-3.5" />
                    Try again
                  </Button>
                </div>
              ) : messages.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center px-6 text-center">
                  <div className="mb-3 flex size-12 items-center justify-center rounded-2xl border border-primary-200 bg-primary-50">
                    <Sparkles className="size-5 text-secondary-800" />
                  </div>
                  <h4 className="text-sm font-bold text-foreground">
                    Start chatting with {otherPartyFullName || "your contact"}
                  </h4>
                  <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
                    Ask questions about{" "}
                    <span className="font-semibold text-foreground">
                      {activeConversation.propertyName}
                    </span>
                    , move-in dates, or viewing details below.
                  </p>
                </div>
              ) : (
                <MessageScrollerProvider
                  key={activeConversation.applicationId}
                  defaultScrollPosition="end"
                  autoScroll
                >
                  <MessageScroller className="h-full">
                    <MessageScrollerViewport className="px-4 py-4 sm:px-6">
                      <MessageScrollerContent className="gap-4 pb-2">
                        {messageGroups.map((group) => (
                          <MessageScrollerItem
                            key={group.key}
                            messageId={group.key}
                          >
                            {group.dateLabel && (
                              <div className="my-3 flex items-center justify-center">
                                <span className="rounded-full border border-primary-200 bg-primary-50 px-3 py-0.5 text-[11px] font-semibold text-primary-600 shadow-2xs">
                                  {group.dateLabel}
                                </span>
                              </div>
                            )}
                            <MessageGroup className="gap-1.5">
                              {group.messages.map((message, index) => (
                                <MessageBubble
                                  key={message.id}
                                  message={message}
                                  currentUserId={currentUserId}
                                  currentUserRole={currentUserRole}
                                  otherPartyName={otherPartyFullName}
                                  showHeader={index === 0}
                                  showAvatar={
                                    index === group.messages.length - 1
                                  }
                                  showFooter={
                                    index === group.messages.length - 1
                                  }
                                />
                              ))}
                            </MessageGroup>
                          </MessageScrollerItem>
                        ))}
                      </MessageScrollerContent>
                    </MessageScrollerViewport>
                    <MessageScrollerButton
                      variant="outline"
                      className="shadow-md"
                    />
                  </MessageScroller>
                </MessageScrollerProvider>
              )}
            </div>

            <MessageInput
              onSend={(payload) => sendMessage(payload)}
              applicationId={activeConversation.applicationId}
              receiverId={activeConversation.otherParty.id}
              receiverRole={activeConversation.otherParty.role}
              recipientName={activeConversation.otherParty.firstName}
              disabled={sending}
            />
          </>
        )}
      </section>
    </div>
  );
}