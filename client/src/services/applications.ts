import apiClient from "@/axios-instances/api-instance";
import type {
  applicationDetailResponseType,
  applicationResponseType,
  editApplicationType,
  listApplicationsType,
  typeResponse,
} from "@/utils/types";

export const applicationService = {
  // GET /applications/:id/:type (id and type = the signed-in user's id and role)
  // A tenant's own applications, or those on a manager's properties.
  getApplications: async ({ id, type }: listApplicationsType): Promise<typeResponse<applicationDetailResponseType[]>> => {
    const res = await apiClient.get(`/applications/${id}/${type}`);
    return res.data;
  },

  // GET /applications/:id
  getApplication: async (id: number): Promise<typeResponse<applicationDetailResponseType>> => {
    const res = await apiClient.get(`/applications/${id}`);
    return res.data;
  },

  // PUT /applications/approve { id } (manager; at most 2 approved per property)
  approveApplication: async (id: number): Promise<typeResponse<applicationResponseType>> => {
    const res = await apiClient.put("/applications/approve", { id });
    return res.data;
  },

  // PUT /applications/close { id } (manager; declines the other applications)
  closeApplication: async (id: number): Promise<typeResponse> => {
    const res = await apiClient.put("/applications/close", { id });
    return res.data;
  },

  // PUT /applications/edit/:id (the tenant who applied)
  editApplication: async (payload: editApplicationType): Promise<typeResponse<applicationResponseType>> => {
    const { id, ...body } = payload;
    const res = await apiClient.put(`/applications/edit/${id}`, body);
    return res.data;
  },

  // POST /applications/cancle { id }
  // tenant: deletes it; manager: declines it.
  cancelApplication: async (id: number): Promise<typeResponse> => {
    const res = await apiClient.post("/applications/cancle", { id });
    return res.data;
  },

  // POST /applications/delete-multiple { ids }
  deleteApplications: async (ids: number[]): Promise<typeResponse<{ count: number }>> => {
    const res = await apiClient.post("/applications/delete-multiple", { ids });
    return res.data;
  },

  // POST /applications/decline-multiple { ids } (manager)
  declineApplications: async (ids: number[]): Promise<typeResponse<{ count: number }>> => {
    const res = await apiClient.post("/applications/decline-multiple", { ids });
    return res.data;
  },
};
