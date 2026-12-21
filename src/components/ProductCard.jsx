import { useState } from 'react';

export default function ProductCard({ product, onSelect }) {
  const [imgError, setImgError] = useState(false);
  const showImage = Boolean(product.image) && !imgError;

  return (
    <button
      className="product-card"
      type="button"
      onClick={(e) => onSelect(product.id, e.currentTarget)}
      aria-label={`View details for ${product.title}`}
    >
      <div className="product-image">
        {showImage ? (
          <img
            src={product.image}
            width="600"
            height="600"
            loading="lazy"
            alt={product.title}
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="image-fallback">
            <strong>SR</strong>
            <span>{product.image ? `${product.title} — image unavailable` : 'Image coming soon'}</span>
          </div>
        )}
      </div>
      <div className="product-info">
        <span className="tag">{product.tag}</span>
        <h3>{product.title}</h3>
        <p>{product.description}</p>
        <div className="product-card-footer">
          <span>View specs</span>
          <span aria-hidden="true">↗</span>
        </div>
      </div>
    </button>
  );
}
