import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import { authService } from "@/services/auth";
import { handleError } from "@/utils/error-handler";
import type { typeResponse } from "@/utils/types";

/** POST /auth/signup: the account must verify its email before signing in. */
const useSignUp = () => {
  const router = useRouter();

  return useMutation({
    mutationFn: authService.signUp,
    onSuccess: (data: typeResponse<{ emailSent: boolean }>) => {
      if (data.success) {
        if (data.data.emailSent) {
          toast.success("User Account created!. Verify email to login");
          router.push("/signin");
        } else {
          // the account exists but the email didn't go out: let them ask for it again
          toast.error("Account created, but the verification email was not sent. Request a new one");
          router.push("/resend-verification-email");
        }
      } else {
        toast.error("sorry, something went wrong");
      }
    },
    onError: handleError,
  });
};

export default useSignUp;
