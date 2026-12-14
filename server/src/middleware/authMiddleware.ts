import type { Request, Response, NextFunction } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";

import { JWT_SECRET, SESSION_COOKIE } from "../constants.js";

// /auth/manual-signin and /auth/google-signin put the token in the httpOnly "session-token"
// cookie; the browser sends it back on every request (the frontend uses withCredentials).
// An "Authorization: Bearer <token>" header works too (handy for tools like Postman).
// The token holds { id, email, role }.

interface DecodedToken extends JwtPayload {
  id: number;
  email: string;
  role: "tenant" | "manager";
}

declare global {
  namespace Express {
    interface Request {
      userId: number;
      email: string;
      role: "tenant" | "manager";
      // the exact bytes of the body (Paystack's webhook signature is checked against them)
      rawBody?: Buffer;
    }
  }
}

const getToken = (req: Request): string | undefined => {
  const cookieToken = req.cookies?.[SESSION_COOKIE];
  if (typeof cookieToken === "string" && cookieToken) return cookieToken;
  return req.headers.authorization?.split(" ")[1];
};

function readToken(req: Request): DecodedToken | null {
  const token = getToken(req);
  if (!token) return null;

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as DecodedToken;
    if (typeof decoded.id !== "number" || (decoded.role !== "tenant" && decoded.role !== "manager")) return null;
    return decoded;
  } catch {
    return null;
  }
}

// Signed-in users only.
export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  if (!getToken(req)) {
    res.status(401).json({ success: false, error: "Unauthorized" });
    return;
  }

  const decoded = readToken(req);
  if (!decoded) {
    res.status(401).json({ success: false, error: "Invalid token" });
    return;
  }

  req.userId = decoded.id;
  req.email = decoded.email;
  req.role = decoded.role;
  next();
};

// For pages anyone can see that show a bit more to a signed-in user (e.g. a property page).
// A missing or bad token just means "not signed in".
export const optionalAuthMiddleware = (req: Request, _res: Response, next: NextFunction) => {
  const decoded = readToken(req);
  if (decoded) {
    req.userId = decoded.id;
    req.email = decoded.email;
    req.role = decoded.role;
  }
  next();
};

// Use after authMiddleware: managerOnly / tenantOnly
const onlyRole = (role: "tenant" | "manager") => (req: Request, res: Response, next: NextFunction) => {
  if (req.role !== role) {
    res.status(403).json({ success: false, error: `Only ${role}s can do this` });
    return;
  }
  next();
};

export const managerOnly = onlyRole("manager");
export const tenantOnly = onlyRole("tenant");
