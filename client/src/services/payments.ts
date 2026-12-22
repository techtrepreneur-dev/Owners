import apiClient from "@/axios-instances/api-instance";
import type {
  createPaymentType,
  paymentResponseType,
  paymentStatusResponseType,
  typeResponse,
} from "@/utils/types";

export const paymentService = {
  // POST /payments
  // Starts a Paystack payment; the browser then goes to authorization_url.
  createPayment: async (payload: createPaymentType): Promise<typeResponse<paymentResponseType>> => {
    const res = await apiClient.post("/payments", payload, { timeout: 30000 });
    return res.data;
  },

  // PUT /payments/update-status { reference }
  // Back from Paystack: the API checks with Paystack and publishes the property / creates the application.
  verifyPayment: async (reference: string): Promise<typeResponse<paymentStatusResponseType>> => {
    const res = await apiClient.put("/payments/update-status", { reference }, { timeout: 30000 });
    return res.data;
  },
};
