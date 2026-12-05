import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <section className="not-found">
      <p className="eyebrow">404 · KHÔNG TÌM THẤY TRANG</p>
      <h1>Đường dẫn này chưa có.</h1>
      <Link className="card-link" to="/">Quay về tổng quan <span aria-hidden="true">↗</span></Link>
    </section>
  );
}
