import { useRef } from 'react';

const CameraIcon = () => (
  <svg width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/>
    <circle cx="12" cy="13" r="4"/>
  </svg>
);

export default function PhotoCapture({ photo, onPhoto, error }) {
  const inputRef = useRef(null);

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => onPhoto(reader.result);
    reader.readAsDataURL(file);
  };

  return (
    <div>
      <label>Photo of Items</label>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        style={{ display: 'none' }}
        onChange={handleFile}
      />
      {photo ? (
        <div style={{ position: 'relative' }}>
          <img
            src={photo}
            alt="Order"
            style={{
              width: '100%',
              height: 180,
              objectFit: 'cover',
              borderRadius: 12,
              border: '2px solid var(--gray-200)',
            }}
          />
          <button
            type="button"
            onClick={() => inputRef.current.click()}
            style={{
              position: 'absolute',
              bottom: 8,
              right: 8,
              background: 'var(--primary)',
              color: 'white',
              border: 'none',
              borderRadius: 8,
              padding: '6px 12px',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Retake
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current.click()}
          style={{
            width: '100%',
            height: 140,
            border: `2px dashed ${error ? 'var(--danger)' : 'var(--gray-200)'}`,
            borderRadius: 12,
            background: 'var(--gray-100)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            cursor: 'pointer',
            color: 'var(--gray-400)',
            fontSize: 14,
            fontWeight: 600,
          }}
        >
          <CameraIcon />
          Take Photo
        </button>
      )}
      {error && <div className="error-text">{error}</div>}
    </div>
  );
}
