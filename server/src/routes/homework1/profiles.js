import { Router } from 'express';
import mongoose from 'mongoose';
import Profile from '../../models/homework1/Profile.js';

const router = Router();

router.get('/', async (_req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database chưa sẵn sàng.' });
  }

  try {
    const profiles = await Profile.find({ isActive: true })
      .sort({ position: 1 })
      .lean();
    return res.json({ data: profiles });
  } catch (error) {
    console.error('Không thể đọc profiles:', error.message);
    return res.status(500).json({ message: 'Không thể tải profiles lúc này.' });
  }
});

export default router;
