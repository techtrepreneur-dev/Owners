import { useQuery } from "@tanstack/react-query";

import { tenantService } from "@/services/tenants";

/** GET /tenants/:id (with favourites). Pass undefined when the user isn't a tenant. */
const useTenant = (id?: number) => {
  return useQuery({
    queryKey: ["tenants", "detail", id],
    queryFn: () => tenantService.getTenant(id as number),
    enabled: !!id,
    retry: 1,
  });
};

export default useTenant;
