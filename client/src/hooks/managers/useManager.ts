import { useQuery } from "@tanstack/react-query";

import { managerService } from "@/services/managers";

/** GET /managers/:id */
const useManager = (id?: number) => {
  return useQuery({
    queryKey: ["managers", "detail", id],
    queryFn: () => managerService.getManager(id as number),
    enabled: !!id,
    retry: 1,
  });
};

export default useManager;
