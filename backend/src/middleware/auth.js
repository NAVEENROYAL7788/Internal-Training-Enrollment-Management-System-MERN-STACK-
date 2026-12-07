import jwt from 'jsonwebtoken';
import { AuthSession } from '../models/AuthSession.js';
import { User } from '../models/User.js';
import { hashToken } from '../utils/token.js';

export async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return res.status(401).json({ message: 'Authentication token missing' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const tokenHash = hashToken(token);

    const session = await AuthSession.findOne({
      token_hash: tokenHash,
      is_revoked: false,
      expires_at: { $gt: new Date() },
    });

    if (!session) {
      return res.status(401).json({ message: 'Session expired or revoked' });
    }

    const user = await User.findById(decoded.sub);
    if (!user || !user.is_active) {
      return res.status(401).json({ message: 'User account is inactive or not found' });
    }

    req.user = user;
    req.tokenHash = tokenHash;
    return next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired authentication token' });
  }
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Access denied. Required role: ${allowedRoles.join(' or ')}`,
      });
    }
    return next();
  };
}
