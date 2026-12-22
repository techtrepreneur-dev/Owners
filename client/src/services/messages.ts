import apiClient from "@/axios-instances/api-instance";
import type {
  conversationType,
  getConversationResponseType,
  messageType,
  sendMessageType,
  typeResponse,
} from "@/utils/types";

export const messageService = {
  // GET /messages/conversations — list of conversations for the signed-in user
  getConversations: async (): Promise<typeResponse<conversationType[]>> => {
    const res = await apiClient.get("/messages/conversations");
    return res.data;
  },

  // GET /messages/conversation/:applicationId — full message history + metadata
  getConversation: async (applicationId: number): Promise<getConversationResponseType> => {
    const res = await apiClient.get(`/messages/conversation/${applicationId}`);
    return res.data;
  },

  // POST /messages — send a message
  sendMessage: async (payload: sendMessageType): Promise<typeResponse<messageType>> => {
    const res = await apiClient.post("/messages", payload);
    return res.data;
  },

  // PATCH /messages/:messageId/read — mark a message as read
  markMessageAsRead: async (messageId: number): Promise<typeResponse> => {
    const res = await apiClient.patch(`/messages/${messageId}/read`);
    return res.data;
  },
};