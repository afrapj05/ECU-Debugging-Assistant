import React from 'react';

const SEVERITY_COLOR = {
  CRITICAL: 'var(--accent-red)',
  HIGH:     '#f97316',
  WARNING:  'var(--accent-amber)',
  SAFE:     'var(--accent-green)',
};

const CanStream = ({ messages, onSelect, selectedId }) => (
  <div style={{ flex: 1, overflowY: 'auto', minHeight: 0 }} className="scroll-hide">
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.72rem' }}>
      <thead>
        <tr style={{ color: 'var(--text-secondary)', textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
          <th style={{ padding: '6px 10px', fontWeight: 600, letterSpacing: '1px' }}>TIME</th>
          <th style={{ padding: '6px 10px', fontWeight: 600, letterSpacing: '1px' }}>SYSTEM</th>
          <th style={{ padding: '6px 10px', fontWeight: 600, letterSpacing: '1px' }}>CAN ID</th>
          <th style={{ padding: '6px 10px', fontWeight: 600, letterSpacing: '1px' }}>TYPE</th>
          <th style={{ padding: '6px 10px', fontWeight: 600, letterSpacing: '1px' }}>DATA BYTES</th>
          <th style={{ padding: '6px 10px', fontWeight: 600, letterSpacing: '1px' }}>STATUS</th>
        </tr>
      </thead>
      <tbody>
        {messages.map((m) => {
          const isSelected = selectedId === m.msg_id;
          const isAnomaly  = m.is_anomaly;
          return (
            <tr
              key={m.msg_id}
              onClick={() => onSelect(m)}
              style={{
                cursor: 'pointer',
                background: isSelected
                  ? 'rgba(34,211,238,0.12)'
                  : isAnomaly
                  ? 'rgba(239,68,68,0.05)'
                  : 'transparent',
                borderLeft: isAnomaly ? `3px solid ${SEVERITY_COLOR[m.severity] || 'var(--accent-red)'}` : '3px solid transparent',
                transition: 'background 0.15s',
              }}
              onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; }}
              onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = isAnomaly ? 'rgba(239,68,68,0.05)' : 'transparent'; }}
            >
              <td style={{ padding: '6px 10px', color: 'var(--text-secondary)', fontFamily: 'monospace' }}>
                {typeof m.timestamp === 'number' ? m.timestamp.toFixed(3) : m.timestamp}
              </td>
              <td style={{ padding: '6px 10px', fontWeight: 600, color: isAnomaly ? '#f1f5f9' : 'var(--text-secondary)' }}>
                {m.system_name}
              </td>
              <td style={{ padding: '6px 10px', fontFamily: 'monospace', color: 'var(--accent-cyan)', fontWeight: 700 }}>
                0x{m.can_id?.toUpperCase()}
              </td>
              <td style={{ padding: '6px 10px', color: isAnomaly ? 'var(--accent-amber)' : 'var(--text-secondary)' }}>
                {m.attack_type}
              </td>
              <td style={{ padding: '6px 10px', fontFamily: 'monospace', letterSpacing: '1px', color: 'var(--text-secondary)' }}>
                {(m.data || []).join(' ')}
              </td>
              <td style={{ padding: '6px 10px' }}>
                <span className={`status-badge severity-${m.severity}`}>{m.severity}</span>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
    {messages.length === 0 && (
      <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
        Waiting for CAN bus data…
      </div>
    )}
  </div>
);

export default CanStream;
