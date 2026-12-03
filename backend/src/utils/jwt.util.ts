import jwt, { Secret, SignOptions } from "jsonwebtoken";

const JWT_SECRET: Secret =
  process.env.JWT_SECRET || "your-secret-key-change-in-production";

const JWT_EXPIRES_IN = (process.env.JWT_EXPIRES_IN || "7d") as SignOptions["expiresIn"];

/**
 * Generate a JWT token for a user
 * @param payload - The data to embed in the token (e.g., { id, email, roles })
 * @returns The signed JWT string
 */
export const generateToken = (payload: object): string => {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
};

/**
 * Verify and decode a JWT token
 * @param token - The token to verify
 * @returns The decoded payload
 * @throws JsonWebTokenError if token is invalid or expired
 */
export const verifyToken = <T = any>(token: string): T => {
  return jwt.verify(token, JWT_SECRET) as T;
};