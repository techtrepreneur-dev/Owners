import { useMutation, useQueryClient } from "@tanstack/react-query";

import { paymentService } from "@/services/payments";

/** PUT /payments/update-status { reference }: the page decides where to go from the result. */
const useVerifyPayment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: paymentService.verifyPayment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["managers"] });
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      queryClient.invalidateQueries({ queryKey: ["properties"] });
    },
  });
};

export default useVerifyPayment;
