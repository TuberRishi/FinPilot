import { SignJWT, jwtVerify } from 'jose';

// Secret key for signing the JWT (in a real app, this should be in .env)
// For this project, we'll use a hardcoded fallback if it's not in .env
const secretKey = process.env.JWT_SECRET || 'finpilot-super-secret-key-2026';
const key = new TextEncoder().encode(secretKey);

/**
 * Encrypts a payload into a JWT token
 */
export async function encrypt(payload) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d') // Session lasts 7 days
    .sign(key);
}

/**
 * Decrypts and verifies a JWT token
 */
export async function decrypt(input) {
  try {
    const { payload } = await jwtVerify(input, key, {
      algorithms: ['HS256'],
    });
    return payload;
  } catch (error) {
    return null; // Invalid or expired token
  }
}
