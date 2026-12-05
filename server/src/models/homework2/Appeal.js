import mongoose from 'mongoose';

const answerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    value: { type: String, default: '', trim: true },
  },
  { _id: false },
);

const appealSchema = new mongoose.Schema(
  {
    dossier: { type: mongoose.Schema.Types.ObjectId, ref: 'HomeworkTwoDossier', required: true, unique: true },
    playerID: { type: String, required: true, lowercase: true, trim: true },
    caseID: { type: String, required: true, trim: true },
    answers: { type: [answerSchema], default: [] },
    status: { type: String, enum: ['submitted', 'under-review'], default: 'submitted' },
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

export default mongoose.model('HomeworkTwoAppeal', appealSchema);
