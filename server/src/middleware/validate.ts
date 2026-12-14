import type { NextFunction, Request, Response } from "express";
import { z } from "zod";

// validate({ body, params, query }) checks the request with the zod schemas in validations.ts
// and swaps in the cleaned values (trimmed, numbers converted).
// On a problem: 400 { success: false, error: "<first problem>", fieldErrors: { field: ["..."] } }
// (fieldErrors has the same shape the frontend forms already show under each input).
export const validate =
  ({ body, params, query }: { body?: z.ZodType; params?: z.ZodType; query?: z.ZodType }) =>
  (req: Request, res: Response, next: NextFunction) => {
    const fail = (error: z.ZodError) =>
      res.status(400).json({
        success: false,
        error: error.issues[0]?.message ?? "Invalid request",
        fieldErrors: z.flattenError(error).fieldErrors,
      });

    if (params) {
      const result = params.safeParse(req.params);
      if (!result.success) return fail(result.error);
      Object.assign(req.params, result.data);
    }

    if (query) {
      const result = query.safeParse(req.query);
      if (!result.success) return fail(result.error);
      // express 5 makes req.query read-only, so it's replaced this way
      Object.defineProperty(req, "query", { value: result.data, writable: true, configurable: true });
    }

    if (body) {
      const result = body.safeParse(req.body ?? {});
      if (!result.success) return fail(result.error);
      req.body = result.data;
    }

    next();
  };
