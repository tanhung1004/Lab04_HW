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
  const selectedPhotoId = searchParams.get('photoId');
  const selectedPhoto = photos.find((photo) => photo.id === selectedPhotoId) || null;

  const selectPhoto = (photo) => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('photoId', photo.id);
    setSearchParams(nextParams, { preventScrollReset: true });
  };

  return (
    <section className="detail-page photo-gallery-page">
      <Link className="back-link" to="/">← Tất cả bài tập</Link>
      <p className="eyebrow">HOMEWORK 3 · PHOTO GALLERY</p>
      <h1>Photo Gallery</h1>
      <p className="detail-lead">Chọn ảnh để xem ở kích thước lớn.</p>

      <div className="photo-gallery-grid" aria-label="Thư viện ảnh">
        {photos.map((photo) => (
          <article className="photo-tile" key={photo.id}>
            <button
              className={`photo-trigger${selectedPhotoId === photo.id ? ' is-selected' : ''}`}
              type="button"
              onClick={() => selectPhoto(photo)}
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
      {selectedPhoto && <p className="photo-selection-status" role="status">Đang chọn ảnh <strong>{selectedPhoto.caption}</strong> · URL có `photoId={selectedPhoto.id}`.</p>}
      {selectedPhotoId && !selectedPhoto && <p className="photo-selection-error" role="alert">Không tìm thấy ảnh có mã “{selectedPhotoId}”.</p>}
    </section>
  );
}
