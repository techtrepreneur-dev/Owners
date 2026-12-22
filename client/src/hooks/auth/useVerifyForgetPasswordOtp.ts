import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import { authService } from "@/services/auth";
import { usePasswordResetStore } from "@/store/auth/usePasswordResetStore";
import { handleError } from "@/utils/error-handler";
import type { typeResponse } from "@/utils/types";

/** POST /auth/email/verify-forget-password-token: keeps the resetToken for change-password. */
const useVerifyForgetPasswordOtp = () => {
  const router = useRouter();
  const setResetToken = usePasswordResetStore((s) => s.setResetToken);

  return useMutation({
    mutationFn: authService.verifyForgetPasswordOtp,
    onSuccess: (data: typeResponse<{ resetToken: string }>) => {
      if (data.success) {
        toast.success("OTP verified");
        setResetToken(data.data.resetToken);
        router.replace("/change-password");
      } else {
        toast.error("sorry, something went wrong");
      }
    },
    onError: handleError,
  });
};

export default useVerifyForgetPasswordOtp;
