import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { propertyService } from "@/services/properties";
import { handleError } from "@/utils/error-handler";
import type { typeResponse } from "@/utils/types";

/** PUT /properties/:id/image-update: saves the photo/video list (removed files are deleted). */
const useUpdatePropertyMedia = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: propertyService.updatePropertyMedia,
    onSuccess: (data: typeResponse) => {
      if (data.success) {
        toast.success("Media updated");
        queryClient.invalidateQueries({ queryKey: ["properties"] });
        queryClient.invalidateQueries({ queryKey: ["managers"] });
      } else {
        toast.error("sorry, something went wrong");
      }
    },
    onError: handleError,
  });
};

export default useUpdatePropertyMedia;
