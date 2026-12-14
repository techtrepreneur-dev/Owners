import { useQuery } from "@tanstack/react-query";

import { managerService } from "@/services/managers";

/** GET /managers/:id/properties */
const useManagerProperties = (id?: number) => {
  return useQuery({
    queryKey: ["managers", "properties", "list", id],
    queryFn: () => managerService.getManagerProperties(id as number),
    enabled: !!id,
    retry: 1,
  });
};

export default useManagerProperties;
