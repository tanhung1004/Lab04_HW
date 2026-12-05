import { Router } from 'express';
import mongoose from 'mongoose';
import Dossier from '../../models/homework2/Dossier.js';

const router = Router();

router.get('/:playerID', async (req, res) => {
  const playerID = req.params.playerID.trim().toLowerCase();

  if (!/^[a-z0-9-]+$/.test(playerID)) {
    return res.status(400).json({ message: 'Mã người chơi không hợp lệ.' });
  }

  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database chưa sẵn sàng.' });
  }

  try {
    const dossier = await Dossier.findOne({ playerID }).lean();

    if (!dossier) {
      return res.status(404).json({ message: 'Không tìm thấy hồ sơ người chơi.' });
    }

    return res.json({ data: dossier });
  } catch (error) {
    console.error('Không thể đọc dossier:', error.message);
    return res.status(500).json({ message: 'Không thể tải hồ sơ lúc này.' });
  }
});

export default router;
