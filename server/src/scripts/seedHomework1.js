import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/database.js';
import Card from '../models/homework1/Card.js';
import Deck from '../models/homework1/Deck.js';
import Profile from '../models/homework1/Profile.js';

const deckSlug = 'hen-ho-nhung-khong-yeu';

const starterCards = [
  {
    slug: 'buoi-hen-ly-tuong',
    prompt: 'Một buổi hẹn lý tưởng của bạn trông như thế nào?',
    description: 'Chia sẻ một hoạt động khiến bạn thấy thoải mái khi gặp người mới.',
    position: 0,
    tags: ['làm quen'],
  },
  {
    slug: 'cuoi-tuan-ranh',
    prompt: 'Nếu có một ngày cuối tuần rảnh, bạn muốn dành thời gian làm gì?',
    description: 'Một buổi đi chơi ngoài trời, ở nhà nghỉ ngơi hay thử điều gì mới?',
    position: 1,
    tags: ['sở thích'],
  },
  {
    slug: 'chuyen-tro-vui',
    prompt: 'Chủ đề nào có thể khiến bạn trò chuyện hàng giờ?',
    description: 'Bắt đầu bằng điều bạn yêu thích và muốn kể cho người khác nghe.',
    position: 2,
    tags: ['trò chuyện'],
  },
];

try {
  await connectDatabase();

  if (mongoose.connection.readyState !== 1) {
    throw new Error('Cần cấu hình MONGODB_URI để seed dữ liệu.');
  }

  const cards = await Promise.all(
    starterCards.map(({ slug, ...fields }) =>
      Card.findOneAndUpdate(
        { slug },
        { $set: fields, $setOnInsert: { slug } },
        { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
      ),
    ),
  );

  await Promise.all(
    starterCards.map(({ slug, ...fields }) =>
      Profile.findOneAndUpdate(
        { profileId: slug },
        { $set: { ...fields, isActive: true }, $setOnInsert: { profileId: slug } },
        { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
      ),
    ),
  );

  await Deck.findOneAndUpdate(
    { slug: deckSlug },
    {
      $set: {
        title: 'Hẹn Hò Nhưng Không Yêu',
        subtitle: 'Edition',
        description: 'Bộ thẻ mở đầu để làm quen qua những câu hỏi ngắn.',
        cards: cards.map((card) => card._id),
        isPublished: true,
      },
      $setOnInsert: { slug: deckSlug },
    },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  );

  console.log(`Đã seed ${cards.length} thẻ vào deck "${deckSlug}".`);
} catch (error) {
  console.error('Seed Homework 1 thất bại:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
