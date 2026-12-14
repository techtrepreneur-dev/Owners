import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { tenantService } from "@/services/tenants";
import { handleError } from "@/utils/error-handler";
import type { tenantResponseType, typeResponse } from "@/utils/types";

/** DELETE /tenants/:id/favorites/:propertyId */
const useRemoveFavorite = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: tenantService.removeFavorite,
    onSuccess: (data: typeResponse<tenantResponseType>) => {
      if (data.success) {
        toast.success("Removed from favourite");
        queryClient.setQueryData(["tenants", "detail", data.data.id], data);
        queryClient.invalidateQueries({ queryKey: ["tenants"] });
      } else {
        toast.error("sorry, something went wrong");
      }
    },
    onError: handleError,
  });
};

export default useRemoveFavorite;
