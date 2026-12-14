import { useQuery } from "@tanstack/react-query";

import { applicationService } from "@/services/applications";
import type { Role } from "@/utils/types";

/** GET /applications/:id/:type: the signed-in user's applications. */
const useApplications = (id?: number, type?: Role) => {
  return useQuery({
    queryKey: ["applications", "list", id, type],
    queryFn: () => applicationService.getApplications({ id: id as number, type: type as Role }),
    enabled: !!id && !!type,
    retry: 1,
  });
};

export default useApplications;
