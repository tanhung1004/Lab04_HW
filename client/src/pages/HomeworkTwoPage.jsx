import { Link, useParams } from 'react-router-dom';

const tasks = [
  'Model hồ sơ người chơi/appeal và API dossier',
  'Route động /dossier/:playerID',
  'Form kháng nghị theo ngữ cảnh và validate realtime',
  'Hook useAppealSlaTimer() dựa trên system clock delta',
  'Lưu appeal và viết AI_FAILURE_AUDIT.md',
];

export default function HomeworkTwoPage() {
  const { playerID } = useParams();

  return (
    <section className="detail-page">
      <Link className="back-link" to="/">← Tất cả bài tập</Link>
      <p className="eyebrow">HOMEWORK 2 · FAIR-PLAY APPEAL TRIBUNAL</p>
      <h1>Esports Fair-Play Appeal Tribunal</h1>
      <p className="detail-lead">Himass &amp; TanVuu Case Study Specification</p>
      {playerID && <p className="route-preview">Dossier route đang chọn: <code>/dossier/{playerID}</code></p>}
      <div className="requirement-panel">
        <h2>Yêu cầu chính</h2>
        <ul>
          <li>Điều hướng hồ sơ người chơi qua route động <code>/dossier/:playerID</code>.</li>
          <li>Form kháng nghị theo ngữ cảnh với kiểm tra trường dữ liệu realtime.</li>
          <li>Hook <code>useAppealSlaTimer()</code> đồng bộ theo chênh lệch system clock.</li>
          <li>Nộp phân tích kiến trúc <code>AI_FAILURE_AUDIT.md</code>.</li>
        </ul>
      </div>
      <div className="task-panel">
        <h2>Các task dự kiến</h2>
        <ol>{tasks.map((task) => <li key={task}>{task}</li>)}</ol>
      </div>
    </section>
  );
}
