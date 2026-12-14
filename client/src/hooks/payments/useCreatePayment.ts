import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { paymentService } from "@/services/payments";
import { handleError } from "@/utils/error-handler";
import type { paymentResponseType, typeResponse } from "@/utils/types";

/** POST /payments, then off to Paystack's checkout page (it comes back to /payment/verify/<type>). */
const useCreatePayment = () => {
  return useMutation({
    mutationFn: paymentService.createPayment,
    onSuccess: (data: typeResponse<paymentResponseType>) => {
      if (data.success) {
        window.location.assign(data.data.authorization_url);
      } else {
        toast.error("sorry, something went wrong");
      }
    },
    onError: handleError,
  });
};

export default useCreatePayment;
