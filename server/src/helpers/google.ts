import { GOOGLE_CLIENT_ID } from "../constants.js";
import { createError } from "../utils.js";

// Google sign-in: the frontend shows Google's button, which gives it an ID token (a "credential")
// for the user's Google account. That token is sent to POST /auth/google-signin and checked here
// with Google, so nobody can sign in by just sending someone's email address.

type GoogleTokenInfo = {
    aud?: string;
    iss?: string;
    email?: string;
    email_verified?: string | boolean;
    exp?: string;
};

// Returns the Google account's email, or throws 401 if the token isn't genuine.
export async function getGoogleEmail(credential: string) {
    if (!GOOGLE_CLIENT_ID) throw createError(503, "Google sign-in isn't set up yet");

    let info: GoogleTokenInfo | null = null;
    try {
        const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`, {
            signal: AbortSignal.timeout(8000),
        });
        if (response.ok) info = (await response.json()) as GoogleTokenInfo;
    } catch (error) {
        console.log("Google token check failed", error);
        throw createError(502, "Error: please try again");
    }

    const valid =
        info &&
        info.aud === GOOGLE_CLIENT_ID &&
        (info.iss === "accounts.google.com" || info.iss === "https://accounts.google.com") &&
        Number(info.exp) * 1000 > Date.now() &&
        (info.email_verified === true || info.email_verified === "true") &&
        typeof info.email === "string";

    if (!valid) throw createError(401, "Google sign-in failed. Try again");
    return info!.email!.toLowerCase();
}
