import { useMutation, useQueryClient } from "@tanstack/react-query";

import { authService } from "@/services/auth";

/** POST /auth/logout: the API clears the session cookie. */
const useLogout = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authService.logout,
    onSettled: () => {
      queryClient.clear();
      window.location.replace("/signin");
    },
  });
};

export default useLogout;
