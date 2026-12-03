import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload, JsonWebTokenError, TokenExpiredError } from "jsonwebtoken";
import { UserFriendlyException } from "../dtos/common/UserFriendlyException";

export const verifyToken = (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      throw new UserFriendlyException("Authorization header is missing", 401);
    }

    if (!authHeader.startsWith("Bearer ")) {
      throw new UserFriendlyException("Authorization header must start with 'Bearer '", 401);
    }

    const token = authHeader.split(" ")[1];

    if (!token || token === "null" || token === "undefined") {
      throw new UserFriendlyException("Token is missing or invalid", 401);
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as JwtPayload;
    (req as any).user = {
      id: decoded.id,
  email: decoded.email,  
  roles: decoded.roles
    }
    // console.log(decoded)
    next();
  } catch (error) {
    if (error instanceof JsonWebTokenError || error instanceof TokenExpiredError) {
      return next(error);
    }
    next(error);
  }
};