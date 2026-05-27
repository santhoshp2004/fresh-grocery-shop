import React from 'react';

const SkeletonCard = () => (
  <div className="card skeleton-card border-0 shadow-sm" style={{ borderRadius: '16px', overflow: 'hidden' }}>
    <div className="skeleton" style={{ height: '200px' }}></div>
    <div className="card-body">
      <div className="skeleton mb-2" style={{ height: '20px', width: '60%' }}></div>
      <div className="skeleton mb-2" style={{ height: '16px', width: '40%' }}></div>
      <div className="skeleton mb-2" style={{ height: '16px', width: '80%' }}></div>
      <div className="skeleton mb-3" style={{ height: '24px', width: '50%' }}></div>
      <div className="skeleton" style={{ height: '40px', borderRadius: '50px' }}></div>
    </div>
  </div>
);

export const SkeletonGrid = ({ count = 8 }) => (
  <div className="row g-4">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="col-6 col-md-4 col-lg-3">
        <SkeletonCard />
      </div>
    ))}
  </div>
);

export default SkeletonCard;
