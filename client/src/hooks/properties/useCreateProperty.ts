import { useMutation, useQueryClient } from "@tanstack/react-query";

import { propertyService } from "@/services/properties";
import { handleError } from "@/utils/error-handler";

/** POST /properties: the caller pays the listing fee next (see useCreatePayment). */
const useCreateProperty = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: propertyService.createProperty,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["managers"] });
    },
    onError: handleError,
  });
};

export default useCreateProperty;
