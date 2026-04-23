import React from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert, Clock, Hash } from 'lucide-react';

const SEVERITY_COLOR = { CRITICAL: 'var(--accent-red)', HIGH: '#f97316', WARNING: 'var(--accent-amber)', SAFE: 'var(--accent-green)' };

const SecurityView = ({ anomalies, onSelect, selectedId }) => {
  const critCount = anomalies.filter(a => a.severity === 'CRITICAL').length;
  const highCount  = anomalies.filter(a => a.severity === 'HIGH').length;
  const warnCount  = anomalies.filter(a => a.severity === 'WARNING').length;
  const threatLevel = critCount > 0 ? 'CRITICAL' : highCount > 0 ? 'HIGH' : warnCount > 0 ? 'ELEVATED' : 'NOMINAL';
  const tlColor = critCount > 0 ? 'var(--accent-red)' : highCount > 0 ? '#f97316' : warnCount > 0 ? 'var(--accent-amber)' : 'var(--accent-green)';

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', height: '100%' }}>
      <header>
        <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 800 }}>
          <span style={{ color: 'var(--accent-red)' }}>SECURITY</span> CENTER
        </h1>
        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.75rem', letterSpacing: '2px' }}>THREAT DETECTION & INCIDENT LOG</p>
      </header>

      {/* Threat Level Banner */}
      <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '1.25rem', border: `1px solid ${tlColor}55`, boxShadow: `0 0 20px ${tlColor}22` }}>
        <ShieldAlert size={40} color={tlColor} />
        <div>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', letterSpacing: '2px' }}>CURRENT THREAT LEVEL</div>
          <div style={{ fontSize: '2rem', fontWeight: 900, color: tlColor, lineHeight: 1 }}>{threatLevel}</div>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: '1.5rem' }}>
          {[
            { label: 'Critical', count: critCount, color: 'var(--accent-red)' },
            { label: 'High',     count: highCount,  color: '#f97316' },
            { label: 'Warning',  count: warnCount,  color: 'var(--accent-amber)' },
          ].map(s => (
            <div key={s.label} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: s.color }}>{s.count}</div>
              <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Incident Log */}
      <div className="glass-card" style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        <h3 style={{ margin: '0 0 0.75rem', fontSize: '0.82rem', letterSpacing: '1px' }}>FULL INCIDENT LOG — {anomalies.length} EVENTS</h3>
        <div style={{ flex: 1, overflowY: 'auto' }} className="scroll-hide">
          {anomalies.length === 0 && (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
              ✓ No security incidents detected. System nominal.
            </div>
          )}
          {anomalies.map((a, i) => (
            <motion.div
              key={a.msg_id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03 }}
              onClick={() => onSelect(a)}
              style={{
                display: 'grid', gridTemplateColumns: '3px 1fr 1fr 1fr auto',
                gap: '1rem', alignItems: 'center',
                padding: '0.75rem 1rem', marginBottom: '0.5rem',
                background: selectedId === a.msg_id ? 'rgba(34,211,238,0.1)' : 'rgba(255,255,255,0.03)',
                borderRadius: '8px', cursor: 'pointer',
                border: selectedId === a.msg_id ? '1px solid rgba(34,211,238,0.3)' : '1px solid transparent',
                transition: 'all 0.2s',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = selectedId === a.msg_id ? 'rgba(34,211,238,0.1)' : 'rgba(255,255,255,0.03)'; }}
            >
              <div style={{ width: '3px', height: '100%', background: SEVERITY_COLOR[a.severity] || 'gray', borderRadius: '2px' }} />
              <div>
                <div style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--accent-cyan)', fontSize: '0.8rem' }}>0x{a.can_id?.toUpperCase()}</div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{a.system_name}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.72rem', color: 'var(--accent-amber)' }}>{a.attack_type}</div>
                <div style={{ fontSize: '0.62rem', color: 'var(--text-secondary)', fontFamily: 'monospace', marginTop: '2px' }}>{(a.data || []).slice(0, 4).join(' ')}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.65rem', color: 'var(--text-secondary)' }}>
                <Clock size={11} /> {typeof a.timestamp === 'number' ? a.timestamp.toFixed(3) : a.timestamp}
              </div>
              <span className={`status-badge severity-${a.severity}`} style={{ fontSize: '0.6rem' }}>{a.severity}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export default SecurityView;
