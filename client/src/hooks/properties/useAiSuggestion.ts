import { useMutation } from "@tanstack/react-query";

import { propertyService } from "@/services/properties";
import { handleError } from "@/utils/error-handler";

/** POST /properties/ai-suggestion: a name and description from the photos. */
const useAiSuggestion = () => {
  return useMutation({
    mutationFn: propertyService.getAiSuggestion,
    onError: handleError,
  });
};

export default useAiSuggestion;
