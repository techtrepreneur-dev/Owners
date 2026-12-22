import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { propertyService } from "@/services/properties";
import { handleError } from "@/utils/error-handler";
import type { typeResponse } from "@/utils/types";

/** DELETE /properties/:id */
const useDeleteProperty = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: propertyService.deleteProperty,
    onSuccess: (data: typeResponse) => {
      if (data.success) {
        toast.success("Property deleted");
        queryClient.invalidateQueries({ queryKey: ["properties"] });
        queryClient.invalidateQueries({ queryKey: ["managers"] });
      } else {
        toast.error("sorry, something went wrong");
      }
    },
    onError: handleError,
  });
};

export default useDeleteProperty;
