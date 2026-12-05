import { Link } from 'react-router-dom';

const tasks = [
  'Model deck/card và API đọc dữ liệu',
  'Giao diện hiển thị thẻ và trạng thái deck',
  'Swipe bằng pointer/touch và bàn phím',
  'Undo theo stack LIFO',
  'Tính score từ derived state',
];

export default function HomeworkOnePage() {
  return (
    <section className="detail-page">
      <Link className="back-link" to="/">← Tất cả bài tập</Link>
      <p className="eyebrow">HOMEWORK 1 · CARD SWIPE DECK</p>
      <h1>Interactive Card-Swipe Deck</h1>
      <p className="detail-lead">“Hẹn Hò Nhưng Không Yêu” Edition</p>
      <div className="requirement-panel">
        <h2>Yêu cầu chính</h2>
        <ul>
          <li>Nhận thao tác swipe bằng bàn phím và pointer trên nhiều thiết bị.</li>
          <li>Dùng stack LIFO riêng để hoàn tác các thẻ đã swipe theo đúng thứ tự.</li>
          <li>Tính metrics động từ derived state, tránh lưu điểm trùng với dữ liệu nguồn.</li>
          <li>Dùng Express và Mongoose với các model async/await.</li>
        </ul>
      </div>
      <div className="task-panel">
        <h2>Các task dự kiến</h2>
        <ol>{tasks.map((task) => <li key={task}>{task}</li>)}</ol>
      </div>
    </section>
  );
}
