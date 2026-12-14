import React from 'react';

export default function AboutSection({ t }) {
  return (
    <section id="about" style={{ padding: '4rem 0' }}>
      <div className="container">
        <div className="section-label">
          {t.about.badge}
        </div>
        
        <h2 style={{ fontSize: '2.2rem', letterSpacing: '-0.02em', marginBottom: '1.75rem' }}>
          {t.about.title}
        </h2>

        <div style={{
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--border-rule)',
          borderRadius: '12px',
          padding: '2.5rem',
          width: '100%',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.02)'
        }}>
          <p style={{
            fontSize: '1.15rem',
            lineHeight: '1.85',
            color: 'var(--text-ink)',
            fontFamily: 'var(--font-body)',
            margin: 0
          }}>
            {t.about.content_1}
          </p>
        </div>
      </div>
    </section>
  );
}
