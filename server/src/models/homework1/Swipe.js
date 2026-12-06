import mongoose from 'mongoose';

const swipeSchema = new mongoose.Schema(
  {
    profile: { type: mongoose.Schema.Types.ObjectId, ref: 'HomeworkOneProfile', required: true },
    profileId: { type: String, required: true, trim: true },
    sessionId: { type: String, required: true, trim: true, maxlength: 100 },
    action: { type: String, enum: ['LIKE', 'PASS', 'UP', 'UNDO'], required: true },
    targetSwipeId: { type: mongoose.Schema.Types.ObjectId, ref: 'HomeworkOneSwipe', default: null },
    isUndone: { type: Boolean, default: false },
    swipedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

swipeSchema.index({ sessionId: 1, swipedAt: 1 });

export default mongoose.model('HomeworkOneSwipe', swipeSchema);
