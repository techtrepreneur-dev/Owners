import apiClient from "@/axios-instances/api-instance";
import type {
  managerResponseType,
  propertyResponseType,
  typeResponse,
  updateUserType,
} from "@/utils/types";

export const managerService = {
  // GET /managers/:id
  getManager: async (id: number): Promise<typeResponse<managerResponseType>> => {
    const res = await apiClient.get(`/managers/${id}`);
    return res.data;
  },

  // PUT /managers/:id
  updateManager: async (payload: updateUserType): Promise<typeResponse<managerResponseType>> => {
    const { id, ...body } = payload;
    const res = await apiClient.put(`/managers/${id}`, body);
    return res.data;
  },

  // GET /managers/:id/properties
  // The manager's properties (pending ones too), with coordinates.
  getManagerProperties: async (id: number): Promise<typeResponse<propertyResponseType[]>> => {
    const res = await apiClient.get(`/managers/${id}/properties`);
    return res.data;
  },
};
