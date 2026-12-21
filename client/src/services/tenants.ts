import apiClient from "@/axios-instances/api-instance";
import type {
  propertyResponseType,
  tenantResponseType,
  typeResponse,
  updateUserType,
} from "@/utils/types";

export const tenantService = {
  // GET /tenants/:id
  // The tenant with their favourite properties.
  getTenant: async (id: number): Promise<typeResponse<tenantResponseType>> => {
    const res = await apiClient.get(`/tenants/${id}`);
    return res.data;
  },

  // PUT /tenants/:id
  updateTenant: async (payload: updateUserType): Promise<typeResponse<tenantResponseType>> => {
    const { id, ...body } = payload;
    const res = await apiClient.put(`/tenants/${id}`, body);
    return res.data;
  },

  // GET /tenants/:id/current-residences
  // Properties with an approved or closed application.
  getCurrentResidences: async (id: number): Promise<typeResponse<propertyResponseType[]>> => {
    const res = await apiClient.get(`/tenants/${id}/current-residences`);
    return res.data;
  },

  // POST /tenants/:id/favorites/:propertyId
  addFavorite: async ({ id, propertyId }: { id: number; propertyId: number }): Promise<typeResponse<tenantResponseType>> => {
    const res = await apiClient.post(`/tenants/${id}/favorites/${propertyId}`);
    return res.data;
  },

  // DELETE /tenants/:id/favorites/:propertyId
  removeFavorite: async ({ id, propertyId }: { id: number; propertyId: number }): Promise<typeResponse<tenantResponseType>> => {
    const res = await apiClient.delete(`/tenants/${id}/favorites/${propertyId}`);
    return res.data;
  },
};
