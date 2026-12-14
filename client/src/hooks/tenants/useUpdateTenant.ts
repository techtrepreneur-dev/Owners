import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { tenantService } from "@/services/tenants";
import { handleError } from "@/utils/error-handler";
import type { tenantResponseType, typeResponse } from "@/utils/types";

/** PUT /tenants/:id */
const useUpdateTenant = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: tenantService.updateTenant,
    onSuccess: (data: typeResponse<tenantResponseType>) => {
      if (data.success) {
        toast.success("Profile updated");
        queryClient.invalidateQueries({ queryKey: ["tenants"] });
        queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
      } else {
        toast.error("sorry, something went wrong");
      }
    },
    onError: handleError,
  });
};

export default useUpdateTenant;
