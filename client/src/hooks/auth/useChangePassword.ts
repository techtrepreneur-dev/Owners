import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import { authService } from "@/services/auth";
import { usePasswordResetStore } from "@/store/auth/usePasswordResetStore";
import { handleError } from "@/utils/error-handler";
import type { typeResponse } from "@/utils/types";

/** POST /auth/change-password { email, password, resetToken } */
const useChangePassword = () => {
  const router = useRouter();
  const clear = usePasswordResetStore((s) => s.clear);

  return useMutation({
    mutationFn: authService.changePassword,
    onSuccess: (data: typeResponse) => {
      if (data.success) {
        toast.success("Password updated successfull, Proceed to login");
        clear();
        router.replace("/signin");
      } else {
        toast.error("sorry, something went wrong");
      }
    },
    onError: handleError,
  });
};

export default useChangePassword;
