import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { messageService } from "@/services/messages";
import { handleError } from "@/utils/error-handler";
import type { messageType } from "@/utils/types";

/** POST /messages: send a message. */
const useSendMessage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: messageService.sendMessage,
    onSuccess: (data: { success: boolean; data?: messageType; error?: string | null }) => {
      if (data.success && data.data) {
        const appId = data.data.applicationId;
        queryClient.invalidateQueries({ queryKey: ["messages", "conversation", appId] });
        queryClient.invalidateQueries({ queryKey: ["messages", "conversations"] });
      } else {
        toast.error(data.error || "Failed to send message");
      }
    },
    onError: handleError,
  });
};

export default useSendMessage;