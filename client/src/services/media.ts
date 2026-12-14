import apiClient from "@/axios-instances/api-instance";
import type {
  abortMultipartType,
  completeMultipartType,
  createMultipartType,
  multipartPartType,
  presignedUrlResponseType,
  presignedUrlType,
  typeResponse,
} from "@/utils/types";

// Property photos and videos go straight from the browser to R2 with signed URLs from the API.
export const mediaService = {
  // POST /media/presigned-url { name, type, size }
  getPresignedUrl: async (payload: presignedUrlType): Promise<typeResponse<presignedUrlResponseType>> => {
    const res = await apiClient.post("/media/presigned-url", payload);
    return res.data;
  },

  // POST /media/multipart/create { fileName, contentType, fileSize } (large videos)
  createMultipart: async (payload: createMultipartType): Promise<typeResponse<{ key: string; uploadId: string }>> => {
    const res = await apiClient.post("/media/multipart/create", payload);
    return res.data;
  },

  // POST /media/multipart/part-url { key, uploadId, partNumber }
  getMultipartPartUrl: async (payload: multipartPartType): Promise<typeResponse<{ url: string }>> => {
    const res = await apiClient.post("/media/multipart/part-url", payload);
    return res.data;
  },

  // POST /media/multipart/complete { key, uploadId, parts }
  completeMultipart: async (payload: completeMultipartType): Promise<typeResponse<{ key: string }>> => {
    const res = await apiClient.post("/media/multipart/complete", payload);
    return res.data;
  },

  // POST /media/multipart/abort { key, uploadId }
  abortMultipart: async (payload: abortMultipartType): Promise<typeResponse> => {
    const res = await apiClient.post("/media/multipart/abort", payload);
    return res.data;
  },

  // DELETE /media { keys } (uploads not yet saved on a property)
  deleteMedia: async (keys: string[]): Promise<typeResponse<{ deletedCount: number }>> => {
    const res = await apiClient.delete("/media", { data: { keys } });
    return res.data;
  },
};
