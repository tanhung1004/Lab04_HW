import { useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

const photos = [
  {
    id: 'himass-tanvuu-case-study',
    src: 'https://cdn2.tuoitre.vn/thumb_w/730/471584752817336320/2026/11/12/himass-tanvuu-3-17944866581661721679261-0-26-411-684-crop-17944866754961539760585.jpg',
    alt: 'Hình Himass và Tấn Vũ trong case study fair-play',
    caption: 'Himass & TanVuu — case study',
    source: 'Tuổi Trẻ',
  },
];

export default function PhotoGalleryLayout() {
  const [searchParams, setSearchParams] = useSearchParams();
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);
  const galleryHeadingRef = useRef(null);
  const openTriggerRef = useRef(null);
  const selectedPhotoId = searchParams.get('photoId');
  const selectedPhoto = photos.find((photo) => photo.id === selectedPhotoId) || null;

  const selectPhoto = (photo, event) => {
    openTriggerRef.current = event.currentTarget;
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('photoId', photo.id);
    setSearchParams(nextParams, { preventScrollReset: true });
  };

  const closePhoto = () => {
    const dialog = dialogRef.current;
    if (dialog?.open) dialog.close();
  };

  const handleDialogClose = () => {
    const nextParams = new URLSearchParams(searchParams);
    if (nextParams.has('photoId')) {
      nextParams.delete('photoId');
      setSearchParams(nextParams, { preventScrollReset: true });
    }

    const trigger = openTriggerRef.current;
    window.requestAnimationFrame(() => {
      if (trigger?.isConnected) trigger.focus();
      else galleryHeadingRef.current?.focus();
      openTriggerRef.current = null;
    });
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (selectedPhoto && !dialog.open) {
      dialog.showModal();
      window.requestAnimationFrame(() => closeButtonRef.current?.focus());
    }
    else if (!selectedPhoto && dialog.open) dialog.close();
  }, [selectedPhoto]);

  return (
    <section className="detail-page photo-gallery-page">
      <Link className="back-link" to="/">← Tất cả bài tập</Link>
      <p className="eyebrow">HOMEWORK 3 · PHOTO GALLERY</p>
      <h1 ref={galleryHeadingRef} tabIndex={-1}>Photo Gallery</h1>
      <p className="detail-lead">Chọn ảnh để xem ở kích thước lớn.</p>

      <div className="photo-gallery-grid" aria-label="Thư viện ảnh">
        {photos.map((photo) => (
          <article className="photo-tile" key={photo.id}>
            <button
              className={`photo-trigger${selectedPhotoId === photo.id ? ' is-selected' : ''}`}
              type="button"
              onClick={(event) => selectPhoto(photo, event)}
              aria-label={`Chọn ảnh: ${photo.caption}`}
              aria-pressed={selectedPhotoId === photo.id}
            >
              <img src={photo.src} alt={photo.alt} loading="lazy" />
            </button>
            <div className="photo-tile-caption">
              <div><h2>{photo.caption}</h2><p>Nguồn: {photo.source}</p></div>
              <span className="photo-selected-label">{selectedPhotoId === photo.id ? 'Đang chọn' : 'Xem ảnh'}</span>
            </div>
          </article>
        ))}
      </div>
      {selectedPhotoId && !selectedPhoto && <p className="photo-selection-error" role="alert">Không tìm thấy ảnh có mã “{selectedPhotoId}”.</p>}

      <dialog
        className="photo-dialog"
        ref={dialogRef}
        aria-labelledby="photo-dialog-title"
        onClose={handleDialogClose}
        onClick={(event) => { if (event.target === event.currentTarget) closePhoto(); }}
      >
        {selectedPhoto && (
          <div className="photo-dialog-content">
            <div className="photo-dialog-heading">
              <div><p className="eyebrow">PHOTO DETAIL</p><h2 id="photo-dialog-title">{selectedPhoto.caption}</h2></div>
              <button ref={closeButtonRef} className="photo-dialog-close" type="button" onClick={closePhoto} aria-label="Đóng ảnh">Đóng <span aria-hidden="true">×</span></button>
            </div>
            <img className="photo-dialog-image" src={selectedPhoto.src} alt={selectedPhoto.alt} />
            <p className="photo-dialog-source">Nguồn: {selectedPhoto.source}</p>
          </div>
        )}
      </dialog>
    </section>
  );
}
