import mongoose from 'mongoose';

const cardSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    prompt: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    imageUrl: { type: String, default: '' },
    position: { type: Number, required: true, min: 0 },
    tags: { type: [String], default: [] },
  },
  { timestamps: true },
);

export default mongoose.model('HomeworkOneCard', cardSchema);
