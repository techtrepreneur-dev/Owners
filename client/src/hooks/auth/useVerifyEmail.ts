import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import { authService } from "@/services/auth";
import { handleError } from "@/utils/error-handler";
import type { typeResponse } from "@/utils/types";

/** POST /auth/email/verify-email-verification-token: a bad or expired link goes to the resend page. */
const useVerifyEmail = () => {
  const router = useRouter();

  return useMutation({
    mutationFn: authService.verifyEmail,
    onSuccess: (data: typeResponse) => {
      if (data.success) {
        toast.success("Email verified!. Proceed to login");
        router.replace("/signin");
      } else {
        toast.error("sorry, something went wrong");
      }
    },
    onError: (err) => {
      handleError(err);
      router.replace("/resend-verification-email");
    },
  });
};

export default useVerifyEmail;
