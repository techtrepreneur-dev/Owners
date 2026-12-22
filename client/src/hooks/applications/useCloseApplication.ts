import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { applicationService } from "@/services/applications";
import { handleError } from "@/utils/error-handler";
import type { typeResponse } from "@/utils/types";

/** PUT /applications/close { id }: the other applications are declined. */
const useCloseApplication = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: applicationService.closeApplication,
    onSuccess: (data: typeResponse<unknown>) => {
      if (data.success) {
        toast.success("Application closed");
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

export default useCloseApplication;
