import { useQuery } from "@tanstack/react-query";

import { tenantService } from "@/services/tenants";

/** GET /tenants/:id/current-residences */
const useCurrentResidences = (id?: number) => {
  return useQuery({
    queryKey: ["tenants", "residences", id],
    queryFn: () => tenantService.getCurrentResidences(id as number),
    enabled: !!id,
    retry: 1,
  });
};

export default useCurrentResidences;
