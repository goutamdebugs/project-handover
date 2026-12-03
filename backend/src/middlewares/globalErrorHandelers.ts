import { Request, Response, NextFunction } from "express";
import { UserFriendlyException } from "../dtos/common/UserFriendlyException";
import { BaseError as SequelizeBaseError } from "sequelize";
import { JsonWebTokenError, TokenExpiredError } from "jsonwebtoken";
import logger from "../utils/logger";

export const globalErrorHandler = (
  err: any,
  req: any,
  res: Response,
  next: NextFunction
) => {
  let statusCode = 500;
  let message = "Internal Server Error";
  let errors: any = null;

  // 1. Handle Custom UserFriendlyException
  if (err instanceof UserFriendlyException) {
    statusCode = err.statusCode;
    message = err.message;
  } 
  // 2. Handle JWT Errors (using instanceof for better detection)
  else if (err instanceof JsonWebTokenError) {
    statusCode = 401;
    message = "Invalid Token";
  } 
  else if (err instanceof TokenExpiredError) {
    statusCode = 401;
    message = "Token Expired";
  }
  // 3. Handle Sequelize Database Errors
  else if (err instanceof SequelizeBaseError) {
    statusCode = 400;
    message = "Database Error";
    errors = err.message;
  } 
  // 4. Handle Standard HTTP Errors
  else if (err.statusCode || err.status) {
    statusCode = err.statusCode || err.status;
    message = err.message;
  } 
  // 5. Fallback for unhandled errors
  else {
    message = err.message || message;
  }

  // Extract User Info
  const userId = req.user?.id || null; 
  const userEmail = req.user?.email || "unknown";
  
  const duration = req.startTime ? Date.now() - req.startTime : 0;

  // Log Context
  const logContext = {
    userId,
    userEmail,
    request: {
      url: req.originalUrl,
      method: req.method,
      ip: req.ip || req.headers['x-forwarded-for'],
      userAgent: req.headers['user-agent']
    },
    error: {
      name: err.name || "Error",
      message: err.message,
      stack: statusCode >= 500 ? err.stack : undefined,
      details: errors 
    },
    duration
  };

  if (statusCode >= 500) {
    logger.error(message, logContext);
  } else {
    logger.warn(message, logContext);
  }

  return res.status(statusCode).json({
    success: false,
    message: message,
    errors: errors || undefined
  });
};