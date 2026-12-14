import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";

import { authService } from "@/services/auth";
import { handleError } from "@/utils/error-handler";
import type { typeResponse, userResponseType } from "@/utils/types";

// Only same-site paths, so ?next= can't send the user to another site.
const safeNext = (next: string | null) => (next && next.startsWith("/") && !next.startsWith("//") ? next : null);

/** POST /auth/manual-signin: the API sets the session cookie. */
const useSignIn = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authService.signIn,
    onSuccess: (data: typeResponse<userResponseType>) => {
      if (data.success) {
        toast.success("Login successfull!");
        // seed the guard's query so it doesn't reuse a cached 401
        queryClient.setQueryData(["auth", "me"], data);
        router.replace(safeNext(searchParams.get("next")) ?? "/landing");
      } else {
        toast.error("sorry, something went wrong");
      }
    },
    onError: handleError,
  });
};

export default useSignIn;
