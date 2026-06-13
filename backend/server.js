import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './db.js';
import { registerUser, loginUser, googleLogin, getProfile } from './controllers/authController.js';
import { createCarbonLog, getCarbonHistory } from './controllers/carbonController.js';
import { getCampaigns, offsetCarbon, getLeaderboard } from './controllers/offsetController.js';
import { chatAssistant, getRoadmap, getPredictions, getWeeklyReport } from './controllers/aiController.js';
import { authMiddleware } from './middleware/auth.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// CORS - allow the deployed Vercel frontend + localhost for development
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:5173',
  process.env.FRONTEND_URL || 'https://ecotrack-ai.vercel.app'
];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (server-to-server, mobile apps, Postman)
    if (!origin || allowedOrigins.some(o => origin.startsWith(o))) {
      callback(null, true);
    } else {
      callback(new Error('CORS: Origin not allowed - ' + origin));
    }
  },
  credentials: true
}));
app.use(express.json());

// Routes
// Authentication
app.post('/api/auth/register', registerUser);
app.post('/api/auth/login', loginUser);
app.post('/api/auth/google-login', googleLogin);
app.get('/api/auth/profile', authMiddleware, getProfile);

// Carbon Footprint logs & analytics
app.post('/api/carbon/log', authMiddleware, createCarbonLog);
app.get('/api/carbon/history', authMiddleware, getCarbonHistory);

// Carbon Offsetting & Community
app.get('/api/offset/campaigns', authMiddleware, getCampaigns);
app.post('/api/offset/buy', authMiddleware, offsetCarbon);
app.get('/api/offset/leaderboard', getLeaderboard);

// AI Features
app.post('/api/ai/chat', authMiddleware, chatAssistant);
app.get('/api/ai/roadmap', authMiddleware, getRoadmap);
app.get('/api/ai/predictions', authMiddleware, getPredictions);
app.get('/api/ai/report', authMiddleware, getWeeklyReport);

// Health check
app.get('/', (req, res) => {
  res.send('EcoTrack AI Server is running.');
});

// Connect DB and Start Server
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 EcoTrack AI Server running on http://localhost:${PORT}`);
  });
}).catch(err => {
  console.error("Database connection failed. Server not started.", err);
});
