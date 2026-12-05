import mongoose from 'mongoose';

const evidenceSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    url: { type: String, default: '', trim: true },
  },
  { _id: false },
);

const appealFormFieldSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
    type: { type: String, enum: ['text', 'textarea', 'url', 'select'], default: 'text' },
    required: { type: Boolean, default: false },
    placeholder: { type: String, default: '' },
    helpText: { type: String, default: '' },
    minLength: { type: Number, min: 0 },
    maxLength: { type: Number, min: 1 },
    options: [{ label: { type: String, trim: true }, value: { type: String, trim: true } }],
  },
  { _id: false },
);

const dossierSchema = new mongoose.Schema(
  {
    playerID: { type: String, required: true, unique: true, lowercase: true, trim: true },
    player: {
      displayName: { type: String, required: true, trim: true },
      game: { type: String, default: '', trim: true },
      team: { type: String, default: '', trim: true },
      avatarUrl: { type: String, default: '' },
    },
    case: {
      caseID: { type: String, required: true, trim: true },
      title: { type: String, required: true, trim: true },
      status: { type: String, default: 'appeal-open', trim: true },
      summary: { type: String, default: '', trim: true },
      decision: { type: String, default: '', trim: true },
      imageUrl: { type: String, default: '', trim: true },
      issuedAt: { type: Date },
      appealDeadlineAt: { type: Date },
      evidence: { type: [evidenceSchema], default: [] },
    },
    appealForm: { type: [appealFormFieldSchema], default: [] },
  },
  { timestamps: true, minimize: false },
);

export default mongoose.model('HomeworkTwoDossier', dossierSchema);
