import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import { authService } from "@/services/auth";
import { handleError } from "@/utils/error-handler";
import type { typeResponse, userResponseType } from "@/utils/types";

/** POST /auth/google-signin { credential }: the API checks the Google ID token and sets the cookie. */
const useGoogleSignIn = () => {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authService.googleSignIn,
    onSuccess: (data: typeResponse<userResponseType>) => {
      if (data.success) {
        toast.success("Login successful!");
        queryClient.setQueryData(["auth", "me"], data);
        router.replace("/landing");
      } else {
        toast.error("sorry, something went wrong");
      }
    },
    onError: handleError,
  });
};

export default useGoogleSignIn;
