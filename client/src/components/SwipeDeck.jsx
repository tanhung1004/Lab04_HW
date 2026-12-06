import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import UndoStack from '../utils/UndoStack.js';

const deckSlug = 'hen-ho-nhung-khong-yeu';
const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000';
const createSessionId = () => globalThis.crypto?.randomUUID?.() || `session-${Date.now()}-${Math.random().toString(36).slice(2)}`;

export default function SwipeDeck() {
  const [deck, setDeck] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [persistenceError, setPersistenceError] = useState('');
  const [remainingCards, setRemainingCards] = useState([]);
  const [swipeActions, setSwipeActions] = useState([]);
  const [dragX, setDragX] = useState(0);
  const [swipeDirection, setSwipeDirection] = useState('');
  const [undoDepth, setUndoDepth] = useState(0);
  const pointerStart = useRef(null);
  const transitionLock = useRef(false);
  const transitionTimer = useRef(null);
  const undoStack = useRef(new UndoStack());
  const cardElement = useRef(null);
  const focusAfterChange = useRef(false);
  const sessionId = useRef('');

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
      sessionId.current = createSessionId();
      const cards = result.data.cards || [];
      setRemainingCards(cards);
      setSwipeActions([]);
      setPersistenceError('');
      undoStack.current.clear();
      setUndoDepth(0);
      setStatus(cards.length ? 'ready' : 'empty');
    } catch (loadError) {
      if (loadError.name === 'AbortError') return;
      setError(loadError.message || 'Không kết nối được tới máy chủ.');
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadDeck(controller.signal);
    return () => {
      controller.abort();
      window.clearTimeout(transitionTimer.current);
    };
  }, [loadDeck]);

  const retryLoad = () => loadDeck(undefined);
  const firstCard = remainingCards[0];
  const completedCount = (deck?.cards?.length || 0) - remainingCards.length;
  const metrics = useMemo(() => {
    const chosen = swipeActions.filter((action) => action.type === 'LIKE').length;
    const passed = swipeActions.filter((action) => action.type === 'PASS').length;
    const wentUp = swipeActions.filter((action) => action.type === 'UP').length;
    const score = swipeActions.reduce((total, action) => total + (action.type === 'LIKE' ? 10 : -5), 0);
    return { chosen, passed, wentUp, score };
  }, [swipeActions]);

  useEffect(() => {
    if (focusAfterChange.current && firstCard) {
      cardElement.current?.focus({ preventScroll: true });
      focusAfterChange.current = false;
    }
  }, [firstCard]);

  const swipeCard = (direction) => {
    if (!firstCard || transitionLock.current) return;

    transitionLock.current = true;
    setPersistenceError('');
    setSwipeDirection(direction);
    transitionTimer.current = window.setTimeout(async () => {
      const type = direction === 'right' ? 'LIKE' : direction === 'up' ? 'UP' : 'PASS';
      try {
        const response = await fetch(`${apiBaseUrl}/api/swipe`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ profileId: firstCard.slug, action: type, sessionId: sessionId.current }),
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || 'Không thể lưu thao tác swipe.');

        const swipeId = result.data.id;
        const nextUndoDepth = undoStack.current.push({ card: firstCard, direction, type, swipeId });
        setUndoDepth(nextUndoDepth);
        setSwipeActions((actions) => [...actions, { cardId: firstCard._id, direction, type, swipeId }]);
        focusAfterChange.current = true;
        setRemainingCards((cards) => cards.slice(1));
      } catch (saveError) {
        setPersistenceError(saveError.message || 'Không thể lưu thao tác swipe.');
      } finally {
        setDragX(0);
        setSwipeDirection('');
        transitionLock.current = false;
      }
    }, 220);
  };

  const undoSwipe = async () => {
    if (transitionLock.current || undoStack.current.isEmpty) return;

    transitionLock.current = true;
    setPersistenceError('');
    const previousSwipe = undoStack.current.peek();
    try {
      const response = await fetch(`${apiBaseUrl}/api/swipe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profileId: previousSwipe.card.slug,
          action: 'UNDO',
          targetSwipeId: previousSwipe.swipeId,
          sessionId: sessionId.current,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Không thể lưu thao tác undo.');

      undoStack.current.pop();
      setUndoDepth(undoStack.current.size);
      setSwipeActions((actions) => actions.slice(0, -1));
      focusAfterChange.current = true;
      setRemainingCards((cards) => [previousSwipe.card, ...cards]);
    } catch (undoError) {
      setPersistenceError(undoError.message || 'Không thể lưu thao tác undo.');
    } finally {
      transitionLock.current = false;
    }
  };

  const handlePointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    pointerStart.current = { x: event.clientX, pointerId: event.pointerId };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event) => {
    if (pointerStart.current?.pointerId !== event.pointerId || transitionLock.current) return;
    setDragX(event.clientX - pointerStart.current.x);
  };

  const handlePointerUp = (event) => {
    if (pointerStart.current?.pointerId !== event.pointerId) return;
    const distance = event.clientX - pointerStart.current.x;
    pointerStart.current = null;
    if (Math.abs(distance) >= 50) {
      swipeCard(distance > 0 ? 'right' : 'left');
    } else {
      setDragX(0);
    }
  };

  const handleKeyDown = (event) => {
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(event.target.tagName) || event.target.isContentEditable) return;

    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      event.preventDefault();
      const direction = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up' }[event.key];
      swipeCard(direction);
    } else if (event.key === 'Backspace') {
      event.preventDefault();
      undoSwipe();
    }
  };

  return (
    <section className="detail-page homework-one-page">
      <Link className="back-link" to="/">← Tất cả bài tập</Link>
      <p className="eyebrow">HOMEWORK 1 · CARD SWIPE DECK</p>
      <h1>Interactive Card-Swipe Deck</h1>
      <p className="detail-lead">“Hẹn Hò Nhưng Không Yêu” Edition</p>

      <section className="deck-section" aria-labelledby="deck-title" aria-live="polite" onKeyDown={handleKeyDown}>
        <div className="deck-heading">
          <div>
            <p className="deck-kicker">BỘ THẺ ĐANG CHƠI</p>
            <h2 id="deck-title">{deck?.title || 'Hẹn Hò Nhưng Không Yêu'}</h2>
          </div>
          {status === 'ready' && firstCard && <span className="deck-count">{String(completedCount + 1).padStart(2, '0')} / {String(deck.cards.length).padStart(2, '0')}</span>}
        </div>

        {status === 'ready' && (
          <div className="deck-metrics" aria-label="Thống kê lượt chơi">
            <div className="metric-score"><span>ĐIỂM</span><strong>{metrics.score > 0 ? `+${metrics.score}` : metrics.score}</strong></div>
            <div className="metric-item"><span>LIKE</span><strong>{metrics.chosen}</strong></div>
            <div className="metric-item"><span>PASS</span><strong>{metrics.passed}</strong></div>
            <div className="metric-item"><span>UP</span><strong>{metrics.wentUp}</strong></div>
            <p>LIKE +10 · PASS/UP −5</p>
          </div>
        )}

        {persistenceError && <p className="deck-persistence-error" role="alert">{persistenceError}</p>}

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
          <article
            className={`prompt-card${swipeDirection ? ` is-swiping-${swipeDirection}` : ''}`}
            ref={cardElement}
            style={!swipeDirection ? {
              transform: `translate3d(${dragX}px, 0, 0) rotate(${dragX / 22}deg)`,
              transition: dragX ? 'none' : undefined,
            } : undefined}
            tabIndex={0}
            aria-label={`${firstCard.prompt}. Dùng phím trái, phải hoặc lên để chọn; Backspace để hoàn tác.`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={() => { pointerStart.current = null; setDragX(0); }}
          >
            <div className="prompt-card-topline">
              <span className="prompt-card-index">CARD {String(completedCount + 1).padStart(2, '0')}</span>
              {firstCard.tags?.length > 0 && <span className="prompt-card-tag">{firstCard.tags[0]}</span>}
            </div>
            {firstCard.imageUrl && <img className="prompt-card-image" src={firstCard.imageUrl} alt="" onError={(event) => { event.currentTarget.hidden = true; }} />}
            <p className="prompt-card-label">CÂU HỎI MỞ ĐẦU</p>
            <h3>{firstCard.prompt}</h3>
            {firstCard.description && <p className="prompt-card-description">{firstCard.description}</p>}
          </article>
        )}

        {status === 'ready' && !firstCard && (
          <div className="deck-message" role="status">
            <h3>Bạn đã xem hết bộ thẻ</h3>
            <p>Đã chọn {swipeActions.length} thẻ. Có thể tải lại bộ thẻ để bắt đầu lượt mới.</p>
            {undoDepth > 0 && <button className="undo-button" type="button" onClick={undoSwipe}>↶ Hoàn tác thẻ cuối</button>}
            <button className="secondary-button" type="button" onClick={retryLoad}>Chơi lại</button>
          </div>
        )}

        {status === 'ready' && firstCard && (
          <div className="deck-actions">
            <div className="swipe-controls" role="group" aria-label="Chọn hướng cho thẻ">
              <button className="swipe-button swipe-button-left" type="button" onClick={() => swipeCard('left')} aria-label="Bỏ qua thẻ">
                <span aria-hidden="true">←</span> Bỏ qua
              </button>
              <p>Dùng phím ← → ↑ hoặc kéo thẻ</p>
              <button className="swipe-button swipe-button-right" type="button" onClick={() => swipeCard('right')} aria-label="Chọn thẻ">
                Chọn <span aria-hidden="true">→</span>
              </button>
            </div>
            <button className="undo-button" type="button" onClick={undoSwipe} disabled={undoDepth === 0}>
              ↶ Undo <span>({undoDepth})</span>
            </button>
          </div>
        )}
      </section>
    </section>
  );
}
