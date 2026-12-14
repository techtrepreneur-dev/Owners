import { useQuery } from "@tanstack/react-query";

import { propertyService } from "@/services/properties";
import type { propertySearchParams } from "@/utils/types";

/** GET /properties: published properties matching the search filters. */
const useProperties = (params: propertySearchParams) => {
  return useQuery({
    queryKey: ["properties", "list", params],
    queryFn: () => propertyService.getProperties(params),
    placeholderData: (previousData) => previousData,
    retry: 1,
  });
};

export default useProperties;
