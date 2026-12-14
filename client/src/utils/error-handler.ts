import { isAxiosError } from "axios";
import toast from "react-hot-toast";

// The API sends errors as { success: false, error: "message" }.
export const getErrorMessage = (err: unknown) => {
  if (isAxiosError(err)) return err.response?.data?.error || "Network error";
  if (err instanceof Error) return err.message;
  return "Something went wrong";
};

export const handleError = (err: unknown) => {
  toast.error(getErrorMessage(err));
};
