import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { authService } from "@/services/auth";
import { handleError } from "@/utils/error-handler";
import type { typeResponse } from "@/utils/types";

/** POST /auth/email/send-verification-link */
const useSendVerificationLink = () => {
  return useMutation({
    mutationFn: authService.sendVerificationLink,
    onSuccess: (data: typeResponse) => {
      if (data.success) {
        toast.success("Email Verification sent, Check you mail");
      } else {
        toast.error("sorry, something went wrong");
      }
    },
    onError: handleError,
  });
};

export default useSendVerificationLink;
