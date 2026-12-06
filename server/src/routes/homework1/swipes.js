import { Router } from 'express';
import mongoose from 'mongoose';
import Profile from '../../models/homework1/Profile.js';
import Swipe from '../../models/homework1/Swipe.js';

const router = Router();
const swipeActions = new Set(['LIKE', 'PASS', 'UP']);

router.post('/', async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database chưa sẵn sàng.' });
  }

  const { profileId, action, sessionId, targetSwipeId } = req.body || {};
  if (typeof profileId !== 'string' || !profileId.trim() || typeof sessionId !== 'string' || !sessionId.trim()) {
    return res.status(400).json({ message: 'profileId và sessionId là bắt buộc.' });
  }
  if (![...swipeActions, 'UNDO'].includes(action)) {
    return res.status(422).json({ message: 'Action phải là LIKE, PASS, UP hoặc UNDO.' });
  }

  try {
    const profile = await Profile.findOne({ profileId: profileId.trim(), isActive: true });
    if (!profile) return res.status(404).json({ message: 'Không tìm thấy profile đang hoạt động.' });

    if (action === 'UNDO') {
      if (!mongoose.isValidObjectId(targetSwipeId)) {
        return res.status(400).json({ message: 'targetSwipeId không hợp lệ.' });
      }

      const targetSwipe = await Swipe.findOne({
        _id: targetSwipeId,
        profileId: profile.profileId,
        sessionId: sessionId.trim(),
        action: { $in: [...swipeActions] },
        isUndone: false,
      });
      if (!targetSwipe) return res.status(409).json({ message: 'Swipe không tồn tại hoặc đã được undo.' });

      targetSwipe.isUndone = true;
      await targetSwipe.save();
      const undoEvent = await Swipe.create({
        profile: profile._id,
        profileId: profile.profileId,
        sessionId: sessionId.trim(),
        action: 'UNDO',
        targetSwipeId: targetSwipe._id,
      });
      return res.status(201).json({ data: { id: undoEvent.id, action: undoEvent.action, profileId: undoEvent.profileId } });
    }

    const swipe = await Swipe.create({
      profile: profile._id,
      profileId: profile.profileId,
      sessionId: sessionId.trim(),
      action,
    });
    return res.status(201).json({ data: { id: swipe.id, action: swipe.action, profileId: swipe.profileId } });
  } catch (error) {
    console.error('Không thể lưu swipe:', error.message);
    return res.status(500).json({ message: 'Không thể lưu thao tác lúc này.' });
  }
});

export default router;
