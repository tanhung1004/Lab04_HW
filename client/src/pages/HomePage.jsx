import { Link } from 'react-router-dom';

const assignments = [
  {
    number: '01',
    title: 'Interactive Card-Swipe Deck',
    subtitle: '“Hẹn Hò Nhưng Không Yêu” Edition',
    description: 'Bộ thẻ tương tác với thao tác swipe, undo theo LIFO và điểm số tính từ trạng thái.',
    path: '/homework-1',
    tags: ['Pointer + Keyboard', 'Undo Stack', 'Express + Mongoose'],
  },
  {
    number: '02',
    title: 'Esports Fair-Play Appeal Tribunal',
    subtitle: 'Himass & TanVuu Case Study',
    description: 'Hồ sơ người chơi, form kháng nghị có kiểm tra dữ liệu và đồng hồ SLA.',
    path: '/homework-2',
    tags: ['Dynamic Dossier', 'Realtime Validation', 'SLA Timer'],
  },
  {
    number: '03',
    title: 'Accessible Photo Gallery',
    subtitle: 'PhotoGalleryLayout + Native Dialog',
    description: 'Gallery đồng bộ ảnh đang chọn với URL và hỗ trợ xem ảnh trong modal accessible.',
    path: '/gallery',
    tags: ['useSearchParams', 'HTML dialog', 'Keyboard focus'],
  },
];

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <p className="eyebrow">BÀI TẬP LẬP TRÌNH WEB · LAB 04</p>
        <h1>Hai bài tập,<br /><span>một nền tảng full-stack.</span></h1>
        <p className="hero-copy">Chọn bài để xem phạm vi và tiến độ. Mình sẽ triển khai từng task nhỏ, review rồi commit theo từng chặng.</p>
      </section>

      <section className="assignment-grid" aria-label="Danh sách bài tập">
        {assignments.map((assignment) => (
          <article className="assignment-card" key={assignment.number}>
            <div className="card-topline"><span className="assignment-number">{assignment.number}</span><span className="status-pill">Sẵn sàng</span></div>
            <p className="card-subtitle">{assignment.subtitle}</p>
            <h2>{assignment.title}</h2>
            <p className="card-description">{assignment.description}</p>
            <div className="tag-list">{assignment.tags.map((tag) => <span className="tag" key={tag}>{tag}</span>)}</div>
            <Link className="card-link" to={assignment.path}>Xem nội dung <span aria-hidden="true">↗</span></Link>
          </article>
        ))}
      </section>
      <p className="setup-note"><span className="setup-dot" /> Khung dự án đã sẵn sàng · Xem README để theo dõi các chặng triển khai</p>
    </>
  );
}
