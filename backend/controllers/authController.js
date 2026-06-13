import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../db.js';

const JWT_SECRET = process.env.JWT_SECRET || 'ecotrack_secret_key_12345';

export const registerUser = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists with this email.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await User.create({
      username,
      email,
      password: hashedPassword,
      points: 100, // Welcome points!
      level: 'Beginner',
      badges: ['Eco Rookie'],
      dailyStreak: 1,
      lastActive: new Date().toISOString()
    });

    const token = jwt.sign({ id: newUser._id }, JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      token,
      user: {
        id: newUser._id,
        username: newUser.username,
        email: newUser.email,
        points: newUser.points,
        level: newUser.level,
        badges: newUser.badges,
        dailyStreak: newUser.dailyStreak
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error during registration.', error: err.message });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials.' });
    }

    // Check/update daily streak
    const now = new Date();
    const lastActiveDate = new Date(user.lastActive);
    let streak = user.dailyStreak || 1;

    const diffTime = Math.abs(now - lastActiveDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      streak += 1;
    } else if (diffDays > 1) {
      streak = 1; // Reset streak
    }

    const updatedUser = await User.findByIdAndUpdate(user._id, {
      lastActive: now.toISOString(),
      dailyStreak: streak
    }, { new: true });

    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      token,
      user: {
        id: updatedUser._id,
        username: updatedUser.username,
        email: updatedUser.email,
        points: updatedUser.points,
        level: updatedUser.level,
        badges: updatedUser.badges,
        dailyStreak: updatedUser.dailyStreak
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error during login.', error: err.message });
  }
};

export const googleLogin = async (req, res) => {
  try {
    const { email, name, googleId } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'Email from Google authentication is required.' });
    }

    let user = await User.findOne({ email });
    
    if (!user) {
      // Create user if not exists
      const dummyPassword = Math.random().toString(36).substring(2, 12);
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(dummyPassword, salt);

      user = await User.create({
        username: name || email.split('@')[0],
        email,
        password: hashedPassword,
        points: 150, // Google sign-in bonus
        level: 'Beginner',
        badges: ['Eco Rookie', 'Google Connect'],
        dailyStreak: 1,
        lastActive: new Date().toISOString()
      });
    }

    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        points: user.points,
        level: user.level,
        badges: user.badges,
        dailyStreak: user.dailyStreak
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error during Google auth.', error: err.message });
  }
};

export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    res.json({
      id: user._id,
      username: user.username,
      email: user.email,
      points: user.points,
      level: user.level,
      badges: user.badges,
      dailyStreak: user.dailyStreak,
      createdAt: user.createdAt
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error retrieving profile.', error: err.message });
  }
};
