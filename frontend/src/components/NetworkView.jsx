import React from 'react';
import { motion } from 'framer-motion';
import { Activity, Wifi, Database } from 'lucide-react';
import SignalChart from './SignalChart';

const NetworkView = ({ messages, anomalies }) => {
  // Count packets per CAN ID
  const idCounts = messages.reduce((acc, m) => {
    acc[m.can_id] = (acc[m.can_id] || 0) + 1;
    return acc;
  }, {});
  const topIds = Object.entries(idCounts).sort((a, b) => b[1] - a[1]).slice(0, 8);

  // Count by attack type
  const typeCounts = anomalies.reduce((acc, a) => {
    acc[a.attack_type] = (acc[a.attack_type] || 0) + 1;
    return acc;
  }, {});

  return (
    <motion.div key="network" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', height: '100%' }}>
      <header>
        <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 800 }}>
          <span style={{ color: 'var(--accent-cyan)' }}>NETWORK</span> ANALYSIS
        </h1>
        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.75rem', letterSpacing: '2px' }}>REAL-TIME CAN BUS TRAFFIC INTELLIGENCE</p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
        {[
          { label: 'Total Packets', value: messages.length, icon: Database, color: 'var(--accent-cyan)' },
          { label: 'Anomaly Events', value: anomalies.length, icon: Activity, color: 'var(--accent-red)' },
          { label: 'Unique CAN IDs', value: Object.keys(idCounts).length, icon: Wifi, color: 'var(--accent-amber)' },
        ].map(s => (
          <div key={s.label} className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <s.icon size={28} color={s.color} />
            <div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem', flex: 1 }}>
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ margin: '0 0 1rem', fontSize: '0.82rem', letterSpacing: '1px' }}>PACKET RATE OVER TIME</h3>
          <div style={{ flex: 1, minHeight: '200px' }}>
            <SignalChart data={messages} />
          </div>
        </div>

        <div className="glass-card">
          <h3 style={{ margin: '0 0 1rem', fontSize: '0.82rem', letterSpacing: '1px' }}>TOP CAN IDs BY VOLUME</h3>
          {topIds.map(([id, count], i) => {
            const max = topIds[0]?.[1] || 1;
            return (
              <div key={id} style={{ marginBottom: '0.6rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', marginBottom: '3px' }}>
                  <span style={{ fontFamily: 'monospace', color: 'var(--accent-cyan)' }}>0x{id?.toUpperCase()}</span>
                  <span style={{ color: 'var(--text-secondary)' }}>{count}</span>
                </div>
                <div style={{ height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '2px' }}>
                  <div style={{ height: '100%', width: `${(count / max) * 100}%`, background: `hsl(${200 - i * 15}, 80%, 60%)`, borderRadius: '2px', transition: 'width 0.5s' }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="glass-card">
        <h3 style={{ margin: '0 0 1rem', fontSize: '0.82rem', letterSpacing: '1px' }}>ATTACK TYPE DISTRIBUTION</h3>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          {Object.entries(typeCounts).length === 0
            ? <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>No attack events detected yet.</p>
            : Object.entries(typeCounts).map(([type, count]) => (
              <div key={type} className="glass-card" style={{ padding: '0.75rem 1.25rem', background: 'rgba(239,68,68,0.1)', borderLeft: '3px solid var(--accent-red)' }}>
                <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--accent-red)' }}>{count}</div>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{type}</div>
              </div>
            ))
          }
        </div>
      </div>
    </motion.div>
  );
};

export default NetworkView;
