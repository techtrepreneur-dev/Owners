import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { applicationService } from "@/services/applications";
import { handleError } from "@/utils/error-handler";
import type { typeResponse } from "@/utils/types";

/** POST /applications/cancle { id }: a tenant deletes it, a manager declines it. */
const useCancelApplication = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: applicationService.cancelApplication,
    onSuccess: (data: typeResponse<unknown>) => {
      if (data.success) {
        toast.success("Application cancelled");
        // applications change a property's availability too
        queryClient.invalidateQueries({ queryKey: ["applications"] });
        queryClient.invalidateQueries({ queryKey: ["properties"] });
        queryClient.invalidateQueries({ queryKey: ["managers"] });
        queryClient.invalidateQueries({ queryKey: ["tenants"] });
      } else {
        toast.error("sorry, something went wrong");
      }
    },
    onError: handleError,
  });
};

export default useCancelApplication;
