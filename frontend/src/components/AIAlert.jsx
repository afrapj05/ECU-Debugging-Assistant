import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BrainCircuit, Loader2, Sparkles, Terminal, AlertCircle } from 'lucide-react';

const SECTION_COLORS = {
  '🔍': '#22d3ee',
  '⚙️': '#fbbf24',
  '🛠️': '#10b981',
};

function formatExplanation(text) {
  if (!text) return null;
  const lines = text.split('\n').filter(l => l.trim());
  return lines.map((line, i) => {
    const emoji = Object.keys(SECTION_COLORS).find(e => line.startsWith(e));
    if (emoji) {
      return (
        <div key={i} style={{ marginTop: i > 0 ? '1rem' : 0 }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 800, color: SECTION_COLORS[emoji], letterSpacing: '1px', borderBottom: `1px solid ${SECTION_COLORS[emoji]}33`, paddingBottom: '4px', marginBottom: '6px' }}>
            {line}
          </div>
        </div>
      );
    }
    if (line.match(/^\d\./)) {
      return (
        <div key={i} style={{ display: 'flex', gap: '8px', margin: '4px 0', fontSize: '0.78rem', color: '#cbd5e1' }}>
          <span style={{ color: 'var(--accent-cyan)', flexShrink: 0 }}>▸</span>
          <span>{line.replace(/^\d\./, '').trim()}</span>
        </div>
      );
    }
    if (line.startsWith('•')) {
      return (
        <div key={i} style={{ display: 'flex', gap: '8px', margin: '3px 0', fontSize: '0.78rem', color: '#cbd5e1' }}>
          <span style={{ color: '#64748b', flexShrink: 0 }}>•</span>
          <span>{line.replace(/^•/, '').trim()}</span>
        </div>
      );
    }
    return <p key={i} style={{ margin: '4px 0', fontSize: '0.78rem', color: '#cbd5e1', lineHeight: 1.6 }}>{line}</p>;
  });
}

const AIAlert = ({ anomaly }) => {
  const [explanation, setExplanation] = useState(null);
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState(null);
  const [lastId, setLastId]           = useState(null);

  useEffect(() => {
    if (anomaly && anomaly.msg_id !== lastId) {
      setLastId(anomaly.msg_id);
      fetchExplanation(anomaly);
    }
  }, [anomaly]);

  const fetchExplanation = async (a) => {
    setLoading(true);
    setExplanation(null);
    setError(null);
    try {
      const params = new URLSearchParams({
        data:         (a.data || []).join(','),
        attack_type:  a.attack_type  || 'Unknown',
        system_name:  a.system_name  || 'Unknown ECU',
        severity:     a.severity     || 'WARNING',
        byte_entropy: a.byte_entropy ?? 0,
        max_byte:     a.max_byte     ?? 0,
      });
      const resp = await fetch(`http://localhost:8000/explain/${a.can_id}?${params}`);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const json = await resp.json();
      setExplanation(json.explanation);
    } catch (err) {
      setError(`Failed to fetch explanation: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card ai-diagnostic-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, border: '1px solid rgba(34,211,238,0.25)', boxShadow: '0 0 20px rgba(34,211,238,0.08)' }}>
      {/* Panel Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border)' }}>
        <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.82rem', letterSpacing: '1px', color: 'var(--accent-cyan)' }}>
          <BrainCircuit size={17} /> AI DIAGNOSTIC ENGINE
        </h3>
        {loading && <Loader2 size={14} className="animate-spin" color="var(--accent-cyan)" />}
        {!loading && explanation && <span style={{ fontSize: '0.6rem', color: 'var(--accent-green)', background: 'rgba(16,185,129,0.1)', padding: '2px 8px', borderRadius: '10px' }}>● ANALYSIS COMPLETE</span>}
      </div>

      {/* Empty State */}
      {!anomaly && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', color: 'var(--text-secondary)', textAlign: 'center', padding: '1rem' }}>
          <motion.div animate={{ scale: [1, 1.08, 1] }} transition={{ repeat: Infinity, duration: 3 }}>
            <Sparkles size={40} style={{ opacity: 0.2 }} />
          </motion.div>
          <p style={{ fontSize: '0.78rem', maxWidth: '180px', lineHeight: 1.5 }}>
            Click any packet in the stream or anomaly stack to run deep AI analysis.
          </p>
        </div>
      )}

      {/* Target Info */}
      {anomaly && (
        <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: '8px', padding: '0.6rem 0.75rem', marginBottom: '0.75rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.4rem' }}>
          <div>
            <div style={{ fontSize: '0.58rem', color: 'var(--text-secondary)', letterSpacing: '1px' }}>SYSTEM</div>
            <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--accent-cyan)' }}>{anomaly.system_name}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.58rem', color: 'var(--text-secondary)', letterSpacing: '1px' }}>CAN ID</div>
            <div style={{ fontSize: '0.72rem', fontWeight: 700, fontFamily: 'monospace' }}>0x{anomaly.can_id?.toUpperCase()}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.58rem', color: 'var(--text-secondary)', letterSpacing: '1px' }}>ATTACK TYPE</div>
            <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--accent-amber)' }}>{anomaly.attack_type}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.58rem', color: 'var(--text-secondary)', letterSpacing: '1px' }}>SEVERITY</div>
            <span className={`status-badge severity-${anomaly.severity}`} style={{ fontSize: '0.58rem' }}>{anomaly.severity}</span>
          </div>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem' }}>
          <Loader2 size={28} className="animate-spin" color="var(--accent-cyan)" />
          <div style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)', textAlign: 'center', lineHeight: 1.6 }}>
            <div>Neural engine processing binary patterns…</div>
            <div style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Correlating with attack database</div>
          </div>
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start', padding: '0.75rem', background: 'rgba(239,68,68,0.1)', borderRadius: '8px', border: '1px solid rgba(239,68,68,0.3)' }}>
          <AlertCircle size={14} color="var(--accent-red)" style={{ flexShrink: 0, marginTop: '2px' }} />
          <p style={{ margin: 0, fontSize: '0.72rem', color: '#fca5a5' }}>{error}</p>
        </div>
      )}

      {/* Explanation */}
      {explanation && !loading && (
        <AnimatePresence>
          <motion.div
            key={anomaly?.msg_id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ flex: 1, overflowY: 'auto', paddingRight: '4px' }}
            className="scroll-hide"
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.5rem' }}>
              <Terminal size={12} color="var(--accent-amber)" />
              <span style={{ fontSize: '0.65rem', color: 'var(--accent-amber)', letterSpacing: '1px' }}>AI ANALYSIS OUTPUT</span>
            </div>
            <div style={{ fontFamily: 'system-ui, sans-serif', lineHeight: 1.6 }}>
              {formatExplanation(explanation)}
            </div>
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
};

export default AIAlert;
