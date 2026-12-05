import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000';

function formatDate(value) {
  if (!value) return 'Chưa có thời hạn';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Thời hạn chưa hợp lệ';
  return new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

export default function HomeworkTwoPage() {
  const { playerID } = useParams();
  const [dossier, setDossier] = useState(null);
  const [status, setStatus] = useState(playerID ? 'loading' : 'idle');
  const [error, setError] = useState('');
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    if (!playerID) {
      setDossier(null);
      setStatus('idle');
      return undefined;
    }

    const controller = new AbortController();
    setStatus('loading');
    setError('');

    fetch(`${apiBaseUrl}/api/hw2/dossiers/${encodeURIComponent(playerID)}`, { signal: controller.signal })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || 'Không thể tải hồ sơ.');
        return result.data;
      })
      .then((data) => {
        setDossier(data);
        setStatus('ready');
      })
      .catch((loadError) => {
        if (loadError.name === 'AbortError') return;
        setError(loadError.message || 'Không kết nối được tới máy chủ.');
        setStatus('error');
      });

    return () => controller.abort();
  }, [playerID, reloadToken]);

  if (!playerID) {
    return (
      <section className="detail-page">
        <Link className="back-link" to="/">← Tất cả bài tập</Link>
        <p className="eyebrow">HOMEWORK 2 · FAIR-PLAY APPEAL TRIBUNAL</p>
        <h1>Esports Fair-Play Appeal Tribunal</h1>
        <p className="detail-lead">Himass &amp; TanVuu Case Study</p>
        <p className="tribunal-note">Chọn một hồ sơ minh họa để xem dossier. Nội dung bên dưới là dữ liệu trung tính, chờ thay bằng chi tiết chính thức của case study.</p>
        <div className="dossier-links">
          <Link to="/dossier/himass"><span>HIMASS</span><strong>Mở hồ sơ minh họa <b aria-hidden="true">↗</b></strong></Link>
          <Link to="/dossier/tanvuu"><span>TANVUU</span><strong>Mở hồ sơ minh họa <b aria-hidden="true">↗</b></strong></Link>
        </div>
        <div className="requirement-panel">
          <h2>Yêu cầu chính</h2>
          <ul>
            <li>Điều hướng dossier động qua <code>/dossier/:playerID</code>.</li>
            <li>Form theo ngữ cảnh có kiểm tra dữ liệu realtime.</li>
            <li>Hook <code>useAppealSlaTimer()</code> dựa trên system clock delta.</li>
            <li>Phân tích kiến trúc trong <code>AI_FAILURE_AUDIT.md</code>.</li>
          </ul>
        </div>
      </section>
    );
  }

  return (
    <section className="detail-page dossier-page">
      <Link className="back-link" to="/homework-2">← Danh sách dossier</Link>
      <p className="eyebrow">HOMEWORK 2 · PLAYER DOSSIER</p>

      {status === 'loading' && <div className="dossier-state" role="status"><span className="loading-indicator" aria-hidden="true" /><p>Đang tải hồ sơ…</p></div>}

      {status === 'error' && (
        <div className="dossier-state dossier-error" role="alert">
          <h1>Không mở được hồ sơ</h1>
          <p>{error}</p>
          <button className="secondary-button" type="button" onClick={() => setReloadToken((value) => value + 1)}>Thử lại</button>
        </div>
      )}

      {status === 'ready' && dossier && (
        <>
          <div className="dossier-title-row">
            <div>
              <p className="dossier-id">DOSSIER / {dossier.playerID}</p>
              <h1>{dossier.player.displayName}</h1>
              <p className="detail-lead">{[dossier.player.game, dossier.player.team].filter(Boolean).join(' · ') || 'Hồ sơ người chơi'}</p>
            </div>
            <span className="case-status">{dossier.case.status}</span>
          </div>

          <article className="case-card">
            <div className="case-card-topline"><span>{dossier.case.caseID}</span><span>HẠN KHÁNG NGHỊ · {formatDate(dossier.case.appealDeadlineAt)}</span></div>
            <h2>{dossier.case.title}</h2>
            {dossier.case.imageUrl && (
              <figure className="case-study-figure">
                <img src={dossier.case.imageUrl} alt="Himass và Tấn Vũ trong hình case study" />
                <figcaption><a href={dossier.case.imageUrl} target="_blank" rel="noreferrer">Nguồn ảnh: Tuổi Trẻ ↗</a></figcaption>
              </figure>
            )}
            <p>{dossier.case.summary || 'Chưa có phần tóm tắt cho hồ sơ này.'}</p>
            {dossier.case.decision && <div className="case-decision"><span>TRẠNG THÁI QUYẾT ĐỊNH</span><p>{dossier.case.decision}</p></div>}
          </article>

          <section className="evidence-section">
            <h2>Thông tin hồ sơ</h2>
            {dossier.case.evidence.length ? (
              <ul>{dossier.case.evidence.map((item) => <li key={`${item.label}-${item.url}`}><strong>{item.label}</strong><span>{item.description}</span>{item.url && <a href={item.url} target="_blank" rel="noreferrer">Mở liên kết ↗</a>}</li>)}</ul>
            ) : <p>Chưa có tài liệu đính kèm trong dữ liệu minh họa.</p>}
          </section>
        </>
      )}
    </section>
  );
}
