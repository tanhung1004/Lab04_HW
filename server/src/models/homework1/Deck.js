import mongoose from 'mongoose';

const deckSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: '', trim: true },
    description: { type: String, default: '', trim: true },
    cards: [{ type: mongoose.Schema.Types.ObjectId, ref: 'HomeworkOneCard' }],
    isPublished: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export default mongoose.model('HomeworkOneDeck', deckSchema);
