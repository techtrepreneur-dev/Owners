import apiClient from "@/axios-instances/api-instance";
import type {
  aiSuggestionResponseType,
  propertyDetailResponseType,
  propertyResponseType,
  propertySearchParams,
  propertyType,
  typeResponse,
  updatePropertyMediaType,
  updatePropertyType,
} from "@/utils/types";

// Drops empty filters so the URL only carries what's set.
const cleanSearchParams = (params: propertySearchParams) =>
  Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== "" && value !== "any"),
  );

export const propertyService = {
  // GET /properties?priceMin&priceMax&beds&baths&propertyType&squareFeetMin&squareFeetMax&amenities&favoriteIds&latitude&longitude
  // Published properties for search.
  getProperties: async (params: propertySearchParams = {}): Promise<typeResponse<propertyResponseType[]>> => {
    const res = await apiClient.get("/properties", { params: cleanSearchParams(params) });
    return res.data;
  },

  // GET /properties/:id
  getProperty: async (id: number): Promise<typeResponse<propertyDetailResponseType>> => {
    const res = await apiClient.get(`/properties/${id}`);
    return res.data;
  },

  // POST /properties
  // Created as pending; it shows in search once the listing fee is paid.
  createProperty: async (payload: propertyType): Promise<typeResponse<propertyResponseType>> => {
    const res = await apiClient.post("/properties", payload);
    return res.data;
  },

  // PUT /properties/:id
  // Media left out of mediaUrls is deleted from storage.
  updateProperty: async (payload: updatePropertyType): Promise<typeResponse<propertyResponseType>> => {
    const { id, ...body } = payload;
    const res = await apiClient.put(`/properties/${id}`, body);
    return res.data;
  },

  // PUT /properties/:id/image-update  body: [{ key, mediaType }]
  updatePropertyMedia: async ({ id, media }: updatePropertyMediaType): Promise<typeResponse> => {
    const res = await apiClient.put(`/properties/${id}/image-update`, media);
    return res.data;
  },

  // DELETE /properties/:id
  deleteProperty: async (id: number): Promise<typeResponse> => {
    const res = await apiClient.delete(`/properties/${id}`);
    return res.data;
  },

  // POST /properties/ai-suggestion (multipart: name + images)
  // A better name and a description from the photos.
  getAiSuggestion: async ({ name, images }: { name: string; images: File[] }): Promise<typeResponse<aiSuggestionResponseType>> => {
    const form = new FormData();
    form.append("name", name);
    images.forEach((image) => form.append("images", image));
    const res = await apiClient.post("/properties/ai-suggestion", form, { timeout: 60000 });
    return res.data;
  },
};
