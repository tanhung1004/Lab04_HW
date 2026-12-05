import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const deckSlug = 'hen-ho-nhung-khong-yeu';
const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export default function HomeworkOnePage() {
  const [deck, setDeck] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');

  const loadDeck = useCallback(async (signal) => {
    setStatus('loading');
    setError('');

    try {
      const response = await fetch(`${apiBaseUrl}/api/hw1/decks/${deckSlug}`, { signal });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Không thể tải bộ thẻ.');
      }

      setDeck(result.data);
      setStatus(result.data.cards?.length ? 'ready' : 'empty');
    } catch (loadError) {
      if (loadError.name === 'AbortError') return;
      setError(loadError.message || 'Không kết nối được tới máy chủ.');
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadDeck(controller.signal);
    return () => controller.abort();
  }, [loadDeck]);

  const retryLoad = () => loadDeck(undefined);
  const firstCard = deck?.cards?.[0];

  return (
    <section className="detail-page homework-one-page">
      <Link className="back-link" to="/">← Tất cả bài tập</Link>
      <p className="eyebrow">HOMEWORK 1 · CARD SWIPE DECK</p>
      <h1>Interactive Card-Swipe Deck</h1>
      <p className="detail-lead">“Hẹn Hò Nhưng Không Yêu” Edition</p>

      <section className="deck-section" aria-labelledby="deck-title" aria-live="polite">
        <div className="deck-heading">
          <div>
            <p className="deck-kicker">BỘ THẺ ĐANG CHƠI</p>
            <h2 id="deck-title">{deck?.title || 'Hẹn Hò Nhưng Không Yêu'}</h2>
          </div>
          {status === 'ready' && <span className="deck-count">01 / {deck.cards.length.toString().padStart(2, '0')}</span>}
        </div>

        {status === 'loading' && (
          <div className="deck-message" role="status">
            <span className="loading-indicator" aria-hidden="true" />
            <p>Đang tải bộ thẻ…</p>
          </div>
        )}

        {status === 'error' && (
          <div className="deck-message deck-error" role="alert">
            <h3>Chưa tải được bộ thẻ</h3>
            <p>{error}</p>
            <button className="secondary-button" type="button" onClick={retryLoad}>Thử tải lại</button>
          </div>
        )}

        {status === 'empty' && (
          <div className="deck-message">
            <h3>Bộ thẻ chưa có nội dung</h3>
            <p>Hãy seed dữ liệu Homework 1 rồi tải lại trang.</p>
          </div>
        )}

        {status === 'ready' && firstCard && (
          <article className="prompt-card">
            <div className="prompt-card-topline">
              <span className="prompt-card-index">CARD 01</span>
              {firstCard.tags?.length > 0 && <span className="prompt-card-tag">{firstCard.tags[0]}</span>}
            </div>
            {firstCard.imageUrl && <img className="prompt-card-image" src={firstCard.imageUrl} alt="" />}
            <p className="prompt-card-label">CÂU HỎI MỞ ĐẦU</p>
            <h3>{firstCard.prompt}</h3>
            {firstCard.description && <p className="prompt-card-description">{firstCard.description}</p>}
          </article>
        )}
      </section>
    </section>
  );
}
