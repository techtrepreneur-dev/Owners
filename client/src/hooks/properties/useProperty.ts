import { useQuery } from "@tanstack/react-query";

import { propertyService } from "@/services/properties";

/** GET /properties/:id (with the applications the caller may see). */
const useProperty = (id?: number) => {
  return useQuery({
    queryKey: ["properties", "detail", id],
    queryFn: () => propertyService.getProperty(id as number),
    enabled: !!id,
    retry: 1,
  });
};

export default useProperty;
