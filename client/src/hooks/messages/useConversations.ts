import { useQuery } from "@tanstack/react-query";

import { messageService } from "@/services/messages";

/** GET /messages/conversations: the signed-in user's conversations. */
const useConversations = () => {
  return useQuery({
    queryKey: ["messages", "conversations"],
    queryFn: messageService.getConversations,
    retry: 1,
    refetchInterval: 15_000,
  });
};

export default useConversations;