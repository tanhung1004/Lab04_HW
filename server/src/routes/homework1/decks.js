import { Router } from 'express';
import mongoose from 'mongoose';
import Card from '../../models/homework1/Card.js';
import Deck from '../../models/homework1/Deck.js';

const router = Router();

router.get('/:slug', async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database chưa sẵn sàng.' });
  }

  try {
    const deck = await Deck.findOne({ slug: req.params.slug, isPublished: true })
      .populate({
        path: 'cards',
        model: Card,
        select: 'slug prompt description imageUrl position tags',
        options: { sort: { position: 1 } },
      })
      .lean();

    if (!deck) {
      return res.status(404).json({ message: 'Không tìm thấy bộ thẻ.' });
    }

    return res.json({ data: deck });
  } catch (error) {
    console.error('Không thể đọc deck:', error.message);
    return res.status(500).json({ message: 'Không thể tải bộ thẻ lúc này.' });
  }
});

export default router;
