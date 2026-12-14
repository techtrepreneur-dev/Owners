import express from "express";

import {
    changePassword,
    getAuthUser,
    logout,
    GoogleSignIn,
    manualSignIn,
    sendEmailVerificationLink,
    sendForgetPasswordOTP,
    signUp,
    verifyEmailVerificationToken,
    verifyForgetPasswordToken,
} from "../controllers/authControllers.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { checkTokenLimiter, sendEmailLimiter, signInLimiter } from "../middleware/rateLimit.js";
import { validate } from "../middleware/validate.js";
import {
    changePasswordValidation,
    emailValidation,
    googleSignInValidation,
    signInValidation,
    signUpValidation,
    verifyTokenValidation,
} from "../validations.js";

const router = express.Router();

router.post("/signup", sendEmailLimiter, validate({ body: signUpValidation }), signUp);
router.post("/manual-signin", signInLimiter, validate({ body: signInValidation }), manualSignIn);
router.post("/google-signin", signInLimiter, validate({ body: googleSignInValidation }), GoogleSignIn);

// email verification link
router.post("/email/send-verification-link", sendEmailLimiter, validate({ body: emailValidation }), sendEmailVerificationLink);
router.post("/email/verify-email-verification-token", checkTokenLimiter, validate({ body: verifyTokenValidation }), verifyEmailVerificationToken);

// forget password
router.post("/email/send-forget-password-otp", sendEmailLimiter, validate({ body: emailValidation }), sendForgetPasswordOTP);
router.post("/email/verify-forget-password-token", checkTokenLimiter, validate({ body: verifyTokenValidation }), verifyForgetPasswordToken);
router.post("/change-password", checkTokenLimiter, validate({ body: changePasswordValidation }), changePassword);

router.post("/logout", logout);

// the signed-in user (POST kept for the old client, GET is the normal way)
router.get("/user", authMiddleware, getAuthUser);
router.post("/user", authMiddleware, getAuthUser);

export default router;
