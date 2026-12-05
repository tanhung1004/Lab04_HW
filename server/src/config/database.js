import mongoose from 'mongoose';

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.warn('MONGODB_URI chưa được cấu hình; API sẽ chạy ở chế độ không kết nối database.');
    return;
  }

  await mongoose.connect(uri);
  console.log('Đã kết nối MongoDB.');
}
