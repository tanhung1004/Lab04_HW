import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/database.js';
import Dossier from '../models/homework2/Dossier.js';

const threeDaysFromNow = () => new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
const caseStudyImageUrl = 'https://cdn2.tuoitre.vn/thumb_w/730/471584752817336320/2026/11/12/himass-tanvuu-3-17944866581661721679261-0-26-411-684-crop-17944866754961539760585.jpg';

const makeDossier = (playerID, displayName, caseID) => ({
  playerID,
  player: { displayName, game: 'Esports' },
  case: {
    caseID,
    title: 'Fair-play review',
    status: 'appeal-open',
    summary: 'Hồ sơ minh họa trung tính; nội dung vụ việc cần được thay bằng dữ liệu chính thức của case study.',
    decision: 'Chưa có kết luận trong dữ liệu minh họa.',
    imageUrl: caseStudyImageUrl,
    issuedAt: new Date(),
    appealDeadlineAt: threeDaysFromNow(),
    evidence: [],
  },
  appealForm: [
    {
      name: 'appealStatement',
      label: 'Nội dung kháng nghị',
      type: 'textarea',
      required: true,
      placeholder: 'Trình bày nội dung bạn muốn hội đồng xem xét.',
      helpText: 'Dữ liệu minh họa: thay quy tắc theo case study chính thức.',
      minLength: 20,
      maxLength: 1000,
    },
    {
      name: 'supportingEvidenceUrl',
      label: 'Đường dẫn chứng cứ bổ sung',
      type: 'url',
      required: false,
      placeholder: 'https://…',
      helpText: 'Có thể để trống nếu chưa có liên kết bổ sung.',
      maxLength: 500,
    },
  ],
});

const sampleDossiers = [
  makeDossier('himass', 'Himass', 'SAMPLE-HIMASS'),
  makeDossier('tanvuu', 'TanVuu', 'SAMPLE-TANVUU'),
];

try {
  await connectDatabase();

  if (mongoose.connection.readyState !== 1) {
    throw new Error('Cần cấu hình MONGODB_URI để seed dữ liệu.');
  }

  await Promise.all(
    sampleDossiers.map(({ playerID, ...fields }) =>
      Dossier.findOneAndUpdate(
        { playerID },
        { $set: fields, $setOnInsert: { playerID } },
        { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
      ),
    ),
  );

  console.log(`Đã seed ${sampleDossiers.length} dossier minh họa trung tính.`);
} catch (error) {
  console.error('Seed Homework 2 thất bại:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
