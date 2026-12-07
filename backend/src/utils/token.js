import crypto from 'crypto';
import jwt from 'jsonwebtoken';

const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function signAuthToken(user) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured in environment variables');
  }

  const token = jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
      email: user.email,
    },
    secret,
    { expiresIn: TOKEN_TTL_SECONDS }
  );

  const expiresAt = new Date(Date.now() + TOKEN_TTL_SECONDS * 1000);
  return { token, tokenHash: hashToken(token), expiresAt };
}
