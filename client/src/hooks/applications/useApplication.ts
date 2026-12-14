import { useQuery } from "@tanstack/react-query";

import { applicationService } from "@/services/applications";

/** GET /applications/:id */
const useApplication = (id?: number) => {
  return useQuery({
    queryKey: ["applications", "detail", id],
    queryFn: () => applicationService.getApplication(id as number),
    enabled: !!id,
    retry: 1,
  });
};

export default useApplication;
