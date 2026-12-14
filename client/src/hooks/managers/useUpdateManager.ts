import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { managerService } from "@/services/managers";
import { handleError } from "@/utils/error-handler";
import type { managerResponseType, typeResponse } from "@/utils/types";

/** PUT /managers/:id */
const useUpdateManager = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: managerService.updateManager,
    onSuccess: (data: typeResponse<managerResponseType>) => {
      if (data.success) {
        toast.success("Profile updated");
        queryClient.invalidateQueries({ queryKey: ["managers"] });
        queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
      } else {
        toast.error("sorry, something went wrong");
      }
    },
    onError: handleError,
  });
};

export default useUpdateManager;
