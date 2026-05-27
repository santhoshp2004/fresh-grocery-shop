import React from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * BackButton — fixed top-left corner, consistent design across all pages.
 * Props:
 *   to       — optional: navigate to a specific path instead of history back
 *   label    — optional: custom label (default "Back")
 *   variant  — 'fixed' (floating corner) | 'inline' (inside page flow)
 */
const BackButton = ({ to, label = 'Back', variant = 'fixed' }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    if (to) navigate(to);
    else navigate(-1);
  };

  if (variant === 'inline') {
    return (
      <button
        onClick={handleClick}
        className="btn d-inline-flex align-items-center gap-2 fw-semibold"
        style={{
          background: 'linear-gradient(135deg, #2e7d32, #4caf50)',
          color: 'white',
          border: 'none',
          borderRadius: '50px',
          padding: '10px 22px',
          fontSize: '0.9rem',
          boxShadow: '0 4px 15px rgba(46,125,50,0.3)',
          transition: 'all 0.25s ease',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.transform = 'translateX(-3px)';
          e.currentTarget.style.boxShadow = '0 6px 20px rgba(46,125,50,0.45)';
        }}
        onMouseLeave={e => {
          e.currentTarget.style.transform = 'translateX(0)';
          e.currentTarget.style.boxShadow = '0 4px 15px rgba(46,125,50,0.3)';
        }}
      >
        <i className="bi bi-arrow-left-circle-fill" style={{ fontSize: '1.1rem' }}></i>
        {label}
      </button>
    );
  }

  /* Fixed floating button — top-left corner */
  return (
    <button
      onClick={handleClick}
      title={label}
      style={{
        position: 'fixed',
        top: '80px',          /* below sticky navbar */
        left: '18px',
        zIndex: 1050,
        background: 'linear-gradient(135deg, #2e7d32, #4caf50)',
        color: 'white',
        border: 'none',
        borderRadius: '50px',
        padding: '10px 18px',
        fontSize: '0.85rem',
        fontWeight: 600,
        display: 'flex',
        alignItems: 'center',
        gap: '7px',
        boxShadow: '0 4px 18px rgba(46,125,50,0.4)',
        cursor: 'pointer',
        transition: 'all 0.25s ease',
        backdropFilter: 'blur(4px)',
        whiteSpace: 'nowrap',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateX(-4px) scale(1.04)';
        e.currentTarget.style.boxShadow = '0 8px 24px rgba(46,125,50,0.55)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'translateX(0) scale(1)';
        e.currentTarget.style.boxShadow = '0 4px 18px rgba(46,125,50,0.4)';
      }}
    >
      <i className="bi bi-arrow-left-circle-fill" style={{ fontSize: '1.1rem' }}></i>
      <span className="d-none d-sm-inline">{label}</span>
    </button>
  );
};

export default BackButton;
