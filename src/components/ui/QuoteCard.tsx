import React from 'react';
import { getDailyQuote } from '../../utils/xpEngine';

export const QuoteCard: React.FC = () => {
  const quote = getDailyQuote();

  return (
    <div
      style={{
        background: 'var(--bg-surface)',
        borderRadius: '16px',
        border: '1px solid var(--border-default)',
        borderLeft: '4px solid #F97316',
        padding: '16px 20px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Subtle quote mark */}
      <div
        style={{
          position: 'absolute',
          top: '-8px',
          left: '16px',
          fontSize: '5rem',
          color: 'rgba(249,115,22,0.08)',
          fontFamily: 'Georgia, serif',
          lineHeight: 1,
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      >
        "
      </div>

      <p
        style={{
          fontStyle: 'italic',
          fontSize: '0.875rem',
          color: '#D4D4D4',
          lineHeight: 1.6,
          marginBottom: '8px',
          position: 'relative',
        }}
      >
        "{quote.text}"
      </p>
      <p
        style={{
          fontSize: '0.75rem',
          color: '#F97316',
          fontFamily: 'var(--font-display)',
          fontWeight: 700,
        }}
      >
        — {quote.author}
      </p>
    </div>
  );
};
