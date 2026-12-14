import apiClient from "@/axios-instances/api-instance";
import type {
  changePasswordType,
  emailType,
  googleSignInType,
  signInType,
  signUpType,
  typeResponse,
  userResponseType,
  verifyTokenType,
} from "@/utils/types";

export const authService = {
  // GET /auth/user
  // The signed-in user (from the session cookie); 401 when signed out.
  getMe: async (): Promise<typeResponse<userResponseType>> => {
    const res = await apiClient.get("/auth/user");
    return res.data;
  },

  // POST /auth/signup
  // Creates the account and emails the verification link.
  signUp: async (payload: signUpType): Promise<typeResponse<{ emailSent: boolean }>> => {
    const res = await apiClient.post("/auth/signup", payload);
    return res.data;
  },

  // POST /auth/manual-signin
  // Sets the session cookie, returns the user.
  signIn: async (payload: signInType): Promise<typeResponse<userResponseType>> => {
    const res = await apiClient.post("/auth/manual-signin", payload);
    return res.data;
  },

  // POST /auth/google-signin
  // credential = the ID token from the Google button. Sets the session cookie.
  googleSignIn: async (payload: googleSignInType): Promise<typeResponse<userResponseType>> => {
    const res = await apiClient.post("/auth/google-signin", payload);
    return res.data;
  },

  // POST /auth/logout
  // Clears the session cookie.
  logout: async (): Promise<typeResponse> => {
    const res = await apiClient.post("/auth/logout");
    return res.data;
  },

  // POST /auth/email/send-verification-link
  sendVerificationLink: async (payload: emailType): Promise<typeResponse> => {
    const res = await apiClient.post("/auth/email/send-verification-link", payload);
    return res.data;
  },

  // POST /auth/email/verify-email-verification-token
  // token and email come from the link in the email.
  verifyEmail: async (payload: verifyTokenType): Promise<typeResponse> => {
    const res = await apiClient.post("/auth/email/verify-email-verification-token", payload);
    return res.data;
  },

  // POST /auth/email/send-forget-password-otp
  sendForgetPasswordOtp: async (payload: emailType): Promise<typeResponse> => {
    const res = await apiClient.post("/auth/email/send-forget-password-otp", payload);
    return res.data;
  },

  // POST /auth/email/verify-forget-password-token
  // Returns resetToken (15 minutes), needed by change-password.
  verifyForgetPasswordOtp: async (payload: verifyTokenType): Promise<typeResponse<{ resetToken: string }>> => {
    const res = await apiClient.post("/auth/email/verify-forget-password-token", payload);
    return res.data;
  },

  // POST /auth/change-password
  changePassword: async (payload: changePasswordType): Promise<typeResponse> => {
    const res = await apiClient.post("/auth/change-password", payload);
    return res.data;
  },
};
