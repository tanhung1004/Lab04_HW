import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import useAppealSlaTimer from '../hooks/useAppealSlaTimer.js';
import deriveDossierMatrix from '../utils/deriveDossierMatrix.js';

const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000';

function validateField(field, value) {
  const text = String(value || '').trim();
  if (field.required && !text) return `${field.label} là bắt buộc.`;
  if (!text) return '';
  if (field.minLength && text.length < field.minLength) return `Nhập ít nhất ${field.minLength} ký tự.`;
  if (field.maxLength && text.length > field.maxLength) return `Không nhập quá ${field.maxLength} ký tự.`;
  if (field.type === 'url') {
    try {
      const parsed = new URL(text);
      if (!['http:', 'https:'].includes(parsed.protocol)) return 'Đường dẫn phải bắt đầu bằng http:// hoặc https://.';
    } catch {
      return 'Nhập một đường dẫn hợp lệ.';
    }
  }
  if (field.type === 'select' && field.options?.length && !field.options.some((option) => option.value === text)) {
    return 'Hãy chọn một giá trị trong danh sách.';
  }
  return '';
}

function formatDate(value) {
  if (!value) return 'Chưa có thời hạn';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Thời hạn chưa hợp lệ';
  return new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

function formatCaseStatus(status, hasSubmission) {
  if (hasSubmission) return 'Đã gửi kháng nghị';
  const labels = {
    'appeal-open': 'Đang mở kháng nghị',
    'under-review': 'Đang xem xét',
    resolved: 'Đã có kết quả',
  };
  return labels[status] || status || 'Chưa rõ trạng thái';
}

export default function FairPlayAppealPortal({ playerID: dossierID }) {
  const { playerID: routePlayerID } = useParams();
  const playerID = dossierID || routePlayerID;
  const [dossier, setDossier] = useState(null);
  const [comparisonDossier, setComparisonDossier] = useState(null);
  const [comparisonStatus, setComparisonStatus] = useState('idle');
  const [status, setStatus] = useState(playerID ? 'loading' : 'idle');
  const [error, setError] = useState('');
  const [reloadToken, setReloadToken] = useState(0);
  const [formValues, setFormValues] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});
  const [touchedFields, setTouchedFields] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState('');
  const [submission, setSubmission] = useState(null);
  const slaTimer = useAppealSlaTimer(dossier?.case?.appealDeadlineAt);
  const matrix = useMemo(
    () => (dossier && comparisonDossier ? deriveDossierMatrix([dossier, comparisonDossier]) : null),
    [dossier, comparisonDossier],
  );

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
        setFormValues({});
        setFieldErrors({});
        setTouchedFields({});
        setIsSubmitting(false);
        setSubmissionError('');
        setSubmission(data.existingAppeal || null);
        setStatus('ready');
      })
      .catch((loadError) => {
        if (loadError.name === 'AbortError') return;
        setError(loadError.message || 'Không kết nối được tới máy chủ.');
        setStatus('error');
      });

    return () => controller.abort();
  }, [playerID, reloadToken]);

  useEffect(() => {
    const comparisonPlayerID = { himass: 'tanvuu', tanvuu: 'himass' }[playerID?.toLowerCase()];
    setComparisonDossier(null);
    if (!comparisonPlayerID) {
      setComparisonStatus('unavailable');
      return undefined;
    }

    const controller = new AbortController();
    setComparisonStatus('loading');
    fetch(`${apiBaseUrl}/api/hw2/dossiers/${comparisonPlayerID}`, { signal: controller.signal })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || 'Không thể tải dossier đối chiếu.');
        return result.data;
      })
      .then((data) => {
        setComparisonDossier(data);
        setComparisonStatus('ready');
      })
      .catch((loadError) => {
        if (loadError.name === 'AbortError') return;
        setComparisonStatus('error');
      });

    return () => controller.abort();
  }, [playerID, reloadToken]);

  const handleFieldChange = (field, value) => {
    setFormValues((current) => ({ ...current, [field.name]: value }));
    setTouchedFields((current) => ({ ...current, [field.name]: true }));
    setFieldErrors((current) => ({ ...current, [field.name]: validateField(field, value) }));
    setSubmissionError('');
  };

  const handleAppealSubmit = async (event) => {
    event.preventDefault();
    const fields = dossier.appealForm || [];
    const nextErrors = Object.fromEntries(fields.map((field) => [field.name, validateField(field, formValues[field.name])]).filter(([, message]) => message));
    setFieldErrors(nextErrors);
    setTouchedFields(Object.fromEntries(fields.map((field) => [field.name, true])));
    setSubmissionError('');
    if (Object.keys(nextErrors).length) return;

    setIsSubmitting(true);
    try {
      const response = await fetch(`${apiBaseUrl}/api/hw2/dossiers/${encodeURIComponent(playerID)}/appeals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers: formValues }),
      });
      const result = await response.json();
      if (!response.ok) {
        if (result.errors) setFieldErrors(result.errors);
        throw new Error(result.message || 'Không thể gửi kháng nghị.');
      }
      setSubmission(result.data);
    } catch (submitError) {
      setSubmissionError(submitError.message || 'Không kết nối được tới máy chủ.');
    } finally {
      setIsSubmitting(false);
    }
  };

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
            <span className="case-status">{formatCaseStatus(dossier.case.status, Boolean(submission))}</span>
          </div>

          <article className="case-card">
            <div className="case-card-topline"><span>{dossier.case.caseID}</span><span>HẠN KHÁNG NGHỊ · {formatDate(dossier.case.appealDeadlineAt)}</span></div>
            <h2>{dossier.case.title}</h2>
            <div className={`sla-clock${slaTimer.isExpired ? ' sla-clock-expired' : ''}`}>
              <span>{slaTimer.isExpired ? 'ĐÃ HẾT HẠN KHÁNG NGHỊ' : 'THỜI GIAN CÒN LẠI'}</span>
              <strong role="timer" aria-label={slaTimer.isExpired ? 'Đã hết hạn' : `Còn ${slaTimer.formatted}`}>
                {slaTimer.formatted}
              </strong>
            </div>
            <p className={`sla-clock-sync${slaTimer.isClockSynced ? '' : ' sla-clock-sync-fallback'}`} role="status">
              {slaTimer.clockStatus === 'syncing' ? 'Đang đồng bộ giờ với máy chủ…' : slaTimer.isClockSynced ? 'Đồng bộ giờ với máy chủ' : 'Không đồng bộ được; đang dùng giờ thiết bị.'}
            </p>
            {dossier.case.imageUrl && (
              <figure className="case-study-figure">
                <img src={dossier.case.imageUrl} alt="Himass và Tấn Vũ trong hình case study" onError={(event) => { event.currentTarget.closest('figure').hidden = true; }} />
                <figcaption><a href={dossier.case.imageUrl} target="_blank" rel="noreferrer">Nguồn ảnh: Tuổi Trẻ ↗</a></figcaption>
              </figure>
            )}
            <p>{dossier.case.summary || 'Chưa có phần tóm tắt cho hồ sơ này.'}</p>
            {dossier.case.decision && <div className="case-decision"><span>TRẠNG THÁI QUYẾT ĐỊNH</span><p>{dossier.case.decision}</p></div>}
          </article>

          <section className="evidence-section">
            <h2>Thông tin hồ sơ</h2>
            {dossier.case.evidence?.length ? (
              <ul>{dossier.case.evidence.map((item) => <li key={`${item.label}-${item.url}`}><strong>{item.label}</strong>{item.description && <span>{item.description}</span>}{item.url && <a href={item.url} target="_blank" rel="noreferrer">Mở liên kết ↗</a>}</li>)}</ul>
            ) : <p>Chưa có tài liệu đính kèm trong dữ liệu minh họa.</p>}
          </section>

          <section className="dossier-matrix" aria-labelledby="dossier-matrix-title">
            <p className="eyebrow">DERIVED DOSSIER COMPARISON</p>
            <h2 id="dossier-matrix-title">Ma trận so sánh dữ liệu hồ sơ</h2>
            <p className="dossier-matrix-note">Ma trận chỉ đối chiếu dữ liệu đã có trong hai dossier, không tự thêm trọng số.</p>
            {comparisonStatus === 'loading' && <p role="status">Đang tải hồ sơ đối chiếu…</p>}
            {comparisonStatus === 'error' && <p role="status">Chưa tải được hồ sơ đối chiếu.</p>}
            {matrix && (
              <div className="dossier-matrix-scroll">
                <table>
                  <caption>So sánh status, evidence, decision và deadline</caption>
                  <thead><tr><th scope="col">Trường</th>{matrix.rows.map((row) => <th scope="col" key={row.playerID}>{row.displayName}</th>)}<th scope="col">Chênh lệch suy ra</th></tr></thead>
                  <tbody>
                    <tr><th scope="row">Trạng thái case</th>{matrix.rows.map((row) => <td key={row.playerID}>{formatCaseStatus(row.caseStatus, false)}</td>)}<td>{matrix.comparison.caseStatusMatches ? 'Giống nhau' : 'Khác nhau'}</td></tr>
                    <tr><th scope="row">Số evidence</th>{matrix.rows.map((row) => <td key={row.playerID}>{row.evidenceCount}</td>)}<td>Δ {matrix.comparison.evidenceCountDelta}</td></tr>
                    <tr><th scope="row">Decision có dữ liệu</th>{matrix.rows.map((row) => <td key={row.playerID}>{row.hasDecision ? 'Có' : 'Chưa có'}</td>)}<td>{matrix.comparison.decisionAvailabilityMatches ? 'Giống nhau' : 'Khác nhau'}</td></tr>
                    <tr><th scope="row">Deadline</th>{matrix.rows.map((row) => <td key={row.playerID}>{formatDate(row.deadlineMs)}</td>)}<td>{matrix.comparison.deadlineDeltaHours === null ? 'Thiếu dữ liệu' : `Δ ${matrix.comparison.deadlineDeltaHours} giờ`}</td></tr>
                  </tbody>
                </table>
              </div>
            )}
            {comparisonStatus === 'unavailable' && <p>Chưa có dossier đối chiếu được cấu hình cho hồ sơ này.</p>}
            <p className="dossier-matrix-caveat">Nguồn hiện chưa có trường thời lượng/mức phạt, nên bảng không kết luận mức độ tương xứng của quyết định.</p>
          </section>

          <section className="appeal-form-section">
            <div className="appeal-form-heading">
              <p className="eyebrow">APPEAL / {dossier.case.caseID}</p>
              <h2>Gửi nội dung kháng nghị</h2>
              <p>Các trường được cấu hình theo dossier hiện tại của {dossier.player.displayName}.</p>
            </div>
            <form className="appeal-form" onSubmit={handleAppealSubmit} noValidate>
              {slaTimer.isExpired && <p className="appeal-expired-note" role="status">Đã quá hạn kháng nghị. Form đã khóa.</p>}
              {(dossier.appealForm || []).map((field) => {
                const fieldId = `appeal-${field.name}`;
                const errorId = `${fieldId}-error`;
                const value = formValues[field.name] || '';
                const invalid = Boolean(touchedFields[field.name] && fieldErrors[field.name]);
                const commonProps = {
                  id: fieldId,
                  name: field.name,
                  value,
                  required: field.required,
                  maxLength: field.maxLength,
                  disabled: isSubmitting || Boolean(submission) || slaTimer.isExpired,
                  'aria-invalid': invalid,
                  'aria-describedby': `${fieldId}-help${invalid ? ` ${errorId}` : ''}`,
                  onChange: (event) => handleFieldChange(field, event.target.value),
                  onBlur: () => {
                    setTouchedFields((current) => ({ ...current, [field.name]: true }));
                    setFieldErrors((current) => ({ ...current, [field.name]: validateField(field, formValues[field.name]) }));
                  },
                };

                return (
                  <div className="appeal-field" key={field.name}>
                    <label htmlFor={fieldId}>{field.label}{field.required && <span aria-hidden="true"> *</span>}</label>
                    {field.type === 'textarea' ? (
                      <textarea {...commonProps} rows={5} placeholder={field.placeholder} />
                    ) : field.type === 'select' ? (
                      <select {...commonProps}>
                        <option value="">Chọn một giá trị</option>
                        {(field.options || []).map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                      </select>
                    ) : (
                      <input {...commonProps} type={field.type === 'url' ? 'url' : 'text'} placeholder={field.placeholder} />
                    )}
                    <span className="appeal-field-help" id={`${fieldId}-help`}>
                      {field.helpText}{field.minLength ? ` Tối thiểu ${field.minLength} ký tự.` : ''}
                    </span>
                    {invalid && <span className="appeal-field-error" id={errorId} role="alert">{fieldErrors[field.name]}</span>}
                    {field.maxLength && <span className="appeal-field-count">{value.length} / {field.maxLength}</span>}
                  </div>
                );
              })}
              <div className="appeal-form-footer">
                <button className="secondary-button" type="submit" disabled={isSubmitting || Boolean(submission) || slaTimer.isExpired}>
                  {isSubmitting ? 'Đang gửi…' : submission ? 'Đã gửi kháng nghị' : slaTimer.isExpired ? 'Đã hết hạn' : 'Gửi kháng nghị'}
                </button>
                {submission && <p className="appeal-submit-success" role="status">Đã lưu kháng nghị lúc {formatDate(submission.submittedAt)}.</p>}
                {submissionError && <p className="appeal-submit-error" role="alert">{submissionError}</p>}
              </div>
            </form>
          </section>
        </>
      )}
    </section>
  );
}
