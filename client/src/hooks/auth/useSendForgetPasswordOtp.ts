import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import { authService } from "@/services/auth";
import { usePasswordResetStore } from "@/store/auth/usePasswordResetStore";
import { handleError } from "@/utils/error-handler";
import type { emailType, typeResponse } from "@/utils/types";

/** POST /auth/email/send-forget-password-otp, then the OTP page. */
const useSendForgetPasswordOtp = () => {
  const router = useRouter();
  const setEmail = usePasswordResetStore((s) => s.setEmail);

  return useMutation({
    mutationFn: authService.sendForgetPasswordOtp,
    onSuccess: (data: typeResponse, variables: emailType) => {
      if (data.success) {
        toast.success("OTP sent, Check you mail");
        setEmail(variables.email);
        router.replace("/verify-password-otp");
      } else {
        toast.error("sorry, something went wrong");
      }
    },
    onError: handleError,
  });
};

export default useSendForgetPasswordOtp;
