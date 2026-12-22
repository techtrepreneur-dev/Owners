import { useQuery } from "@tanstack/react-query";

import { messageService } from "@/services/messages";
import type { conversationMetaType, messageType } from "@/utils/types";

/** GET /messages/conversation/:applicationId: message history + metadata for an application. */
const useConversation = (applicationId?: number | null) => {
  return useQuery({
    queryKey: ["messages", "conversation", applicationId],
    queryFn: () => messageService.getConversation(applicationId as number),
    enabled: Boolean(applicationId && applicationId > 0),
    retry: 1,
    refetchInterval: 15_000,
    select: (res) => {
      if (!res.success) {
        return {
          messages: [] as messageType[],
          conversation: null as conversationMetaType | null,
        };
      }
      return {
        messages: Array.isArray(res.data) ? res.data : [],
        conversation: res.conversation ?? null,
      };
    },
  });
};

export default useConversation;