import express from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { AuthSession } from '../models/AuthSession.js';
import { authenticate } from '../middleware/auth.js';
import { signAuthToken } from '../utils/token.js';

const router = express.Router();

function sanitizeUser(user) {
  return {
    _id: user._id,
    full_name: user.full_name,
    email: user.email,
    role: user.role,
    department: user.department,
    is_active: user.is_active,
    created_at: user.created_at,
  };
}

router.post('/register', async (req, res, next) => {
  try {
    const { full_name, email, password, role, department } = req.body;

    if (!full_name || !email || !password || !department) {
      return res.status(400).json({
        message: 'full_name, email, password, and department are required',
      });
    }

    if (typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({
        message: 'Password must be at least 6 characters long',
      });
    }

    const normalizedRole = role ? String(role).toUpperCase() : 'EMPLOYEE';
    if (!['EMPLOYEE', 'TRAINER'].includes(normalizedRole)) {
      return res.status(400).json({
        message: 'Role must be either EMPLOYEE or TRAINER',
      });
    }

    const existing = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const user = await User.create({
      full_name: String(full_name).trim(),
      email: String(email).toLowerCase().trim(),
      password_hash,
      role: normalizedRole,
      department: String(department).trim(),
    });

    const { token, tokenHash, expiresAt } = signAuthToken(user);
    await AuthSession.create({
      user_id: user._id,
      token_hash: tokenHash,
      expires_at: expiresAt,
    });

    return res.status(201).json({
      token,
      role: user.role,
      user: sanitizeUser(user),
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select(
      '+password_hash'
    );

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (!user.is_active) {
      return res.status(403).json({ message: 'Account is deactivated. Contact your administrator.' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const { token, tokenHash, expiresAt } = signAuthToken(user);
    await AuthSession.create({
      user_id: user._id,
      token_hash: tokenHash,
      expires_at: expiresAt,
    });

    return res.status(200).json({
      token,
      role: user.role,
      user: sanitizeUser(user),
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/logout', authenticate, async (req, res, next) => {
  try {
    await AuthSession.updateOne(
      { token_hash: req.tokenHash },
      { $set: { is_revoked: true } }
    );
    return res.status(200).json({ message: 'Logged out successfully' });
  } catch (err) {
    return next(err);
  }
});

router.get('/me', authenticate, async (req, res) => {
  return res.status(200).json({ user: sanitizeUser(req.user) });
});

export default router;
