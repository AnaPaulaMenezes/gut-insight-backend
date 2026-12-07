import crypto from "crypto";
import { NextFunction, Request, Response } from "express";

export function createVerifyToken(apiToken: string | undefined) {
  if (!apiToken || apiToken.length < 32) {
    throw new Error("API_TOKEN must be set and have at least 32 characters");
  }

  const tokenHash = crypto.createHash("sha256").update(apiToken).digest();

  return function verifyToken(req: Request, res: Response, next: NextFunction) {
    const authHeader = req.headers["authorization"];
    if (typeof authHeader !== "string") {
      return res
        .status(401)
        .json({ error: "Unauthorized" });
    }

    const tokenArray = authHeader.trim().split(/\s+/);
    const [scheme, token] = tokenArray;
    if (tokenArray.length > 2 || scheme !== "Bearer" || !token ) {
      return res
        .status(401)
        .json({ error: "Unauthorized" });
    }
    const tokenReqHash = crypto.createHash("sha256").update(token).digest();
    
    if (!crypto.timingSafeEqual(tokenHash, tokenReqHash)) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    return next();
  };
}
