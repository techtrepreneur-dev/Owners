import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import { propertyService } from "@/services/properties";
import { handleError } from "@/utils/error-handler";
import type { propertyResponseType, typeResponse } from "@/utils/types";

/** PUT /properties/:id, then back to the property. */
const useUpdateProperty = () => {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: propertyService.updateProperty,
    onSuccess: (data: typeResponse<propertyResponseType>) => {
      if (data.success) {
        toast.success("Property updated");
        queryClient.invalidateQueries({ queryKey: ["properties"] });
        queryClient.invalidateQueries({ queryKey: ["managers"] });
        router.push(`/managers/properties/${data.data.id}`);
      } else {
        toast.error("sorry, something went wrong");
      }
    },
    onError: handleError,
  });
};

export default useUpdateProperty;
