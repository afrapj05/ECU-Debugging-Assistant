import React from 'react';
import { motion } from 'framer-motion';
import { Settings, Server, Cpu, Database, Wifi } from 'lucide-react';

const Row = ({ label, value, color }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem 0', borderBottom: '1px solid var(--border)' }}>
    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{label}</span>
    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: color || 'var(--text-primary)' }}>{value}</span>
  </div>
);

const SettingsView = ({ status, totalPackets }) => (
  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
    <header>
      <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 800 }}>
        <span style={{ color: 'var(--text-secondary)' }}>SYSTEM</span> SETTINGS
      </h1>
      <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.75rem', letterSpacing: '2px' }}>CONFIGURATION & DIAGNOSTICS</p>
    </header>

    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
      <div className="glass-card">
        <h3 style={{ margin: '0 0 1rem', fontSize: '0.82rem', letterSpacing: '1px', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Server size={15} color="var(--accent-cyan)" /> BACKEND NODE</h3>
        <Row label="Status"     value={status.toUpperCase()} color={status === 'online' ? 'var(--accent-green)' : 'var(--accent-red)'} />
        <Row label="Endpoint"   value="ws://localhost:8000/ws" />
        <Row label="API"        value="http://localhost:8000" />
        <Row label="Framework"  value="FastAPI + Uvicorn" />
        <Row label="Total Recv" value={`${totalPackets.toLocaleString()} packets`} color="var(--accent-cyan)" />
      </div>

      <div className="glass-card">
        <h3 style={{ margin: '0 0 1rem', fontSize: '0.82rem', letterSpacing: '1px', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Cpu size={15} color="var(--accent-amber)" /> ML ENGINE</h3>
        <Row label="Model"         value="Isolation Forest" />
        <Row label="Training Set"  value="5,000 normal samples" />
        <Row label="Contamination" value="1%" />
        <Row label="Features"      value="CAN ID + 8 data bytes" />
        <Row label="Prediction"    value="+1 Normal / -1 Anomaly" color="var(--accent-amber)" />
      </div>

      <div className="glass-card">
        <h3 style={{ margin: '0 0 1rem', fontSize: '0.82rem', letterSpacing: '1px', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Database size={15} color="var(--accent-green)" /> DATASET</h3>
        <Row label="Source"  value="Car Hacking Dataset (Kaggle)" />
        <Row label="File"    value="DoS_dataset.csv" />
        <Row label="Labels"  value="R · T · F · S · G · RPM" />
        <Row label="Speed"   value="1.0× real-time" />
      </div>

      <div className="glass-card">
        <h3 style={{ margin: '0 0 1rem', fontSize: '0.82rem', letterSpacing: '1px', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Wifi size={15} color="var(--accent-cyan)" /> AI ENGINE</h3>
        <Row label="Provider" value="Ollama (local)" />
        <Row label="Model"    value="LLaMA 3" />
        <Row label="Fallback" value="Smart rule-based engine" color="var(--accent-green)" />
        <Row label="Timeout"  value="20 seconds" />
        <Row label="Endpoint" value="http://localhost:11434" />
      </div>
    </div>

    <div className="glass-card" style={{ background: 'rgba(34,211,238,0.05)', border: '1px solid rgba(34,211,238,0.2)' }}>
      <h3 style={{ margin: '0 0 0.75rem', fontSize: '0.82rem', color: 'var(--accent-cyan)' }}>HOW IT WORKS — SIMPLE EXPLANATION</h3>
      {[
        ['1. Data Stream', 'The car\'s CAN bus CSV dataset is replayed in real-time, simulating live traffic from all vehicle ECUs.'],
        ['2. ML Detection', 'Every packet is scored by an Isolation Forest model. Packets that look "unusual" compared to normal traffic get flagged.'],
        ['3. Enrichment', 'Flagged packets get labeled with the system name (e.g., "Brake System"), attack type, and severity level.'],
        ['4. AI Diagnosis', 'Clicking an anomaly sends the full context to an LLM (LLaMA 3) which explains: WHAT happened, WHY it\'s dangerous, and WHAT to do.'],
      ].map(([title, desc]) => (
        <div key={title} style={{ display: 'flex', gap: '1rem', marginBottom: '0.75rem' }}>
          <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--accent-cyan)', minWidth: '100px' }}>{title}</span>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{desc}</span>
        </div>
      ))}
    </div>
  </motion.div>
);

export default SettingsView;
