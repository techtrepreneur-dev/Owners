import type { NextFunction, Request, Response } from "express";

// The last middleware in index.ts. Errors thrown in a controller end up here
// (Express 5 passes on errors from async functions by itself, so controllers don't need try/catch).
//   createError(404, "Property not found")  ->  404 { success: false, error: "Property not found" }
//   anything else                            ->  500 { success: false, error: "Something went wrong! Try again" }
export const errorHandler = (error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  let status =
    typeof error === "object" && error !== null && "status" in error && typeof error.status === "number"
      ? error.status
      : 500;

  // a body that isn't valid JSON
  if (error instanceof SyntaxError && status === 400) {
    res.status(400).json({ success: false, error: "Invalid JSON body" });
    return;
  }

  // Prisma: P2002 = a unique value already exists (e.g. two sign-ups with one email at once),
  // P2025 = the record to update or delete wasn't found
  const prismaCode = typeof error === "object" && error !== null && "code" in error ? error.code : undefined;
  if (prismaCode === "P2002") {
    res.status(409).json({ success: false, error: "This already exists" });
    return;
  }
  if (prismaCode === "P2025") {
    res.status(404).json({ success: false, error: "Not found" });
    return;
  }

  if (status < 400 || status > 599) status = 500;
  if (status >= 500) console.log(error);

  res.status(status).json({
    success: false,
    // 500 = something unexpected: the details stay in the log. Other codes come from createError
    // (e.g. 503 "Google sign-in isn't set up yet") and their message is meant for the user.
    error: status === 500 || !(error instanceof Error) ? "Something went wrong! Try again" : error.message,
  });
};
