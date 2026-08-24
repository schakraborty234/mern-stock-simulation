import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import { db } from '../db';
import { generateToken, authMiddleware, AuthRequest } from '../middleware/auth';

const router = Router();

// Helper to set cookie
const sendTokenResponse = (user: any, statusCode: number, res: Response, message: string) => {
  const token = generateToken(user);
  
  // Clean password before sending
  const safeUser = {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    balance: user.balance,
    isBlocked: user.isBlocked,
    createdAt: user.createdAt,
  };

  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  return res.status(statusCode).json({
    success: true,
    message,
    token,
    user: safeUser,
  });
};

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post('/register', async (req, res): Promise<void> => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      res.status(400).json({ success: false, message: 'Please provide name, email, and password.' });
      return;
    }

    if (password.length < 6) {
      res.status(400).json({ success: false, message: 'Password must be at least 6 characters long.' });
      return;
    }

    const existingUser = db.findUserByEmail(email);
    if (existingUser) {
      res.status(400).json({ success: false, message: 'An account with this email already exists.' });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = db.createUser({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: hashedPassword,
      role: 'user',
      balance: 100000, // Default ₹100,000 simulated balance
      isBlocked: false,
    });

    sendTokenResponse(newUser, 201, res, 'Registration successful! ₹1,00,000 demo trading balance credited.');
  } catch (error: any) {
    console.error('Register error:', error);
    res.status(500).json({ success: false, message: 'Internal server error during registration.' });
  }
});

// @route   POST /api/auth/login
// @desc    Login user or admin
// @access  Public
router.post('/login', async (req, res): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ success: false, message: 'Please provide both email and password.' });
      return;
    }

    const user = db.findUserByEmail(email);
    if (!user) {
      res.status(401).json({ success: false, message: 'Invalid email or password.' });
      return;
    }

    if (user.isBlocked) {
      res.status(403).json({ success: false, message: 'This account has been suspended by the administrator.' });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      res.status(401).json({ success: false, message: 'Invalid email or password.' });
      return;
    }

    sendTokenResponse(user, 200, res, `Welcome back, ${user.name}!`);
  } catch (error: any) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Internal server error during login.' });
  }
});

// @route   POST /api/auth/logout
// @desc    Logout user & clear cookie
// @access  Public
router.post('/logout', (req, res) => {
  res.cookie('token', '', {
    httpOnly: true,
    expires: new Date(0),
  });
  res.json({ success: true, message: 'Logged out successfully.' });
});

// @route   GET /api/auth/me
// @desc    Get current user profile
// @access  Private
router.get('/me', authMiddleware, (req: AuthRequest, res) => {
  const user = req.user!;
  res.json({
    success: true,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      balance: user.balance,
      isBlocked: user.isBlocked,
      createdAt: user.createdAt,
    },
  });
});

// @route   POST /api/auth/reset-balance
// @desc    Reset simulated balance back to ₹1,00,000 for practice
// @access  Private
router.post('/reset-balance', authMiddleware, (req: AuthRequest, res) => {
  const user = req.user!;
  const updated = db.updateUser(user._id, { balance: 100000 });
  res.json({
    success: true,
    message: 'Simulated practice balance reset to ₹1,00,000.',
    balance: updated?.balance || 100000,
  });
});

export default router;
