import { useQuery } from "@tanstack/react-query";

import { authService } from "@/services/auth";

/** GET /auth/user: the signed-in user. Errors (401) when signed out. */
const useMe = () => {
  return useQuery({
    queryKey: ["auth", "me"],
    queryFn: authService.getMe,
    retry: false,
    staleTime: 60_000,
  });
};

export default useMe;
