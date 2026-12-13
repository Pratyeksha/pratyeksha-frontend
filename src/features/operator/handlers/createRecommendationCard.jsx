// Operator portal handler "RecommendationCard", moved out of OperatorPortal.jsx unchanged. Call it on every render with the current values (as the inline
// definition used to see them); it returns the same function the inline code created.
import { ArrowUp } from 'lucide-react';

export function createRecommendationCard({

}) {
  const RecommendationCard = ({ rec, urgent = false, positive = false }) => (
  <div style={{
    background: urgent ? 'linear-gradient(165deg, rgba(211,191,162,0.07) 0%, rgba(211,191,162,0.02) 100%)' : 'linear-gradient(165deg, #121212 0%, #0f0f0f 100%)',
    border: `1px solid ${urgent ? 'rgba(211,191,162,0.22)' : 'rgba(211,191,162,0.08)'}`,
    borderLeft: `3px solid ${rec.color}`,
    borderRadius: '14px', padding: '18px 20px',
    display: 'flex', flexDirection: 'column', gap: '12px',
    boxShadow: urgent ? `0 8px 24px ${rec.color}0f, inset 0 1px 0 rgba(255,255,255,0.03)` : '0 6px 16px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.02)'
  }}>
    {/* Top row: icon + category + title */}
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
      <div style={{
        width: '32px', height: '32px', borderRadius: '9px', flexShrink: 0,
        background: `${rec.color}15`, border: `1px solid ${rec.color}35`,
        display: 'flex', alignItems: 'center', justifyContent: 'center', color: rec.color
      }}>
        {rec.icon}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: '0.5rem', fontWeight: '900', letterSpacing: '1.5px',
          color: rec.color, textTransform: 'uppercase', marginBottom: '4px'
        }}>
          {rec.category}
        </div>
        <div style={{ fontSize: '0.85rem', fontWeight: '800', color: '#fff', lineHeight: 1.35 }}>
          {rec.title}
        </div>
      </div>
    </div>

    {/* Stat highlight — the one number that matters */}
    {rec.stat && (
      <div style={{
        display: 'flex', alignItems: 'center', gap: '14px',
        background: 'linear-gradient(165deg, #070707 0%, #070707 100%)', borderRadius: '10px', padding: '12px 14px',
        border: '1px solid rgba(255,255,255,0.05)'
      }}>
        <div style={{
          fontSize: '1.6rem', fontWeight: '900', color: rec.color,
          fontFamily: 'monospace', lineHeight: 1, flexShrink: 0
        }}>
          {rec.stat.value}
        </div>
        <div style={{ fontSize: '0.6rem', color: '#c2c2c2', fontWeight: '700', lineHeight: 1.4 }}>
          {rec.stat.label}
        </div>
        {rec.stat.bar !== undefined && (
          <div style={{ marginLeft: 'auto', width: '70px', flexShrink: 0 }}>
            <div style={{ height: '5px', background: '#171717', borderRadius: '3px', overflow: 'hidden' }}>
              <div style={{
                height: '100%', width: `${Math.min(100, rec.stat.bar)}%`,
                background: rec.color, borderRadius: '3px'
              }} />
            </div>
          </div>
        )}
      </div>
    )}

    {/* Action — one line, imperative */}
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <ArrowUp size={11} color={rec.color} style={{ transform: 'rotate(45deg)', flexShrink: 0 }} />
      <span style={{ fontSize: '0.7rem', color: '#aaa', fontWeight: '600', lineHeight: 1.4 }}>
        {rec.tag}
      </span>
    </div>
  </div>
);
  return RecommendationCard;
}
