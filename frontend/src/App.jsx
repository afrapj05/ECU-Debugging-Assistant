import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, LayoutDashboard, Zap, Settings, ShieldCheck, AlertTriangle, Server, Bell, Share2, Cpu } from 'lucide-react';
import CanStream from './components/CanStream';
import SignalChart from './components/SignalChart';
import AIAlert from './components/AIAlert';
import StatusGauges from './components/StatusGauges';
import NetworkView from './components/NetworkView';
import SecurityView from './components/SecurityView';
import SettingsView from './components/SettingsView';

const ECU_IMG = "http://localhost:8000/assets/automotive_ecu_transparent_glow_1776961556714.png";
const CAR_IMG = "http://localhost:8000/assets/car_cybersecurity_blueprint_1776961581230.png";

function App() {
  const [messages, setMessages]           = useState([]);
  const [anomalies, setAnomalies]         = useState([]);
  const [status, setStatus]               = useState('offline');
  const [selectedAnomaly, setSelectedAnomaly] = useState(null);
  const [activeTab, setActiveTab]         = useState('dashboard');
  const [totalPackets, setTotalPackets]   = useState(0);
  const ws = useRef(null);

  useEffect(() => { connectWS(); return () => ws.current?.close(); }, []);

  const connectWS = () => {
    ws.current = new WebSocket('ws://localhost:8000/ws');
    ws.current.onopen  = () => setStatus('online');
    ws.current.onclose = () => { setStatus('offline'); setTimeout(connectWS, 3000); };
    ws.current.onmessage = (e) => {
      const msg = JSON.parse(e.data);
      setTotalPackets(p => p + 1);
      setMessages(prev => [msg, ...prev].slice(0, 50));
      if (msg.is_anomaly) {
        setAnomalies(prev => [msg, ...prev].slice(0, 20));
      }
    };
  };

  const tabs = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'network',   icon: Activity,        label: 'Network'   },
    { id: 'security',  icon: ShieldCheck,     label: 'Security'  },
    { id: 'settings',  icon: Settings,        label: 'Settings'  },
  ];

  return (
    <div className="dashboard-layout">
      {/* ── Sidebar ── */}
      <nav className="sidebar">
        <div style={{ marginBottom: '2rem' }}>
          <Zap size={30} style={{ color: 'var(--accent-cyan)', filter: 'drop-shadow(0 0 8px var(--accent-cyan))' }} />
        </div>
        {tabs.map(t => (
          <button key={t.id} title={t.label} onClick={() => setActiveTab(t.id)} className={`sidebar-btn ${activeTab === t.id ? 'active' : ''}`}>
            <t.icon size={22} />
          </button>
        ))}
        <div style={{ marginTop: 'auto', paddingBottom: '1rem' }}>
          <Bell size={20} style={{ color: 'var(--text-secondary)' }} />
        </div>
      </nav>

      {/* ── Main Content ── */}
      <main className="main-content">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div key="dashboard" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', height: '100%' }}>
              {/* Header */}
              <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: 800 }}>
                    AUTO<span style={{ color: 'var(--accent-cyan)', textShadow: '0 0 20px var(--accent-cyan)' }}>SENTINEL</span>
                  </h1>
                  <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.78rem', letterSpacing: '2px' }}>AI-DRIVEN VEHICLE DIAGNOSTICS & SECURITY</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                  <div className="glass-card" style={{ padding: '0.4rem 1rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <Server size={13} color="var(--accent-cyan)" />
                    <span style={{ fontSize: '0.72rem', fontWeight: 600 }}>FASTAPI NODE 01</span>
                    <div className={`status-dot ${status === 'online' ? 'dot-online' : 'dot-offline'}`} />
                    <span style={{ fontSize: '0.65rem', color: status === 'online' ? 'var(--accent-green)' : 'var(--accent-red)' }}>{status.toUpperCase()}</span>
                  </div>
                  <div className="glass-card" style={{ padding: '0.4rem 0.8rem', fontSize: '0.72rem' }}>
                    📦 {totalPackets.toLocaleString()} packets
                  </div>
                </div>
              </header>

              {/* Hero Row */}
              <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: '1.5rem' }}>
                <div className="glass-card" style={{ position: 'relative', overflow: 'hidden' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '0.85rem', letterSpacing: '1px' }}>NETWORK TELEMETRY</h3>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.72rem', margin: '2px 0 0' }}>Live CAN bus packet analysis</p>
                    </div>
                    <StatusGauges messages={messages} anomalies={anomalies} />
                  </div>
                  <div style={{ height: '200px', marginTop: '0.75rem' }}>
                    <SignalChart data={messages} />
                  </div>
                </div>

                <div className="glass-card" style={{ backgroundImage: `url(${CAR_IMG})`, backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative' }}>
                  <div style={{ background: 'rgba(5,7,10,0.75)', padding: '1.25rem', borderRadius: '12px', backdropFilter: 'blur(6px)', height: '100%', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                        <ShieldCheck size={16} color="var(--accent-green)" />
                        <span style={{ fontSize: '0.78rem', letterSpacing: '1px' }}>SYSTEM SECURITY</span>
                      </div>
                      <p style={{ fontSize: '1.3rem', fontWeight: 800, margin: '0.5rem 0', color: anomalies.length > 0 ? 'var(--accent-red)' : 'var(--accent-green)' }}>
                        {anomalies.length > 0 ? '⚠ ATTACK DETECTED' : '✓ SYSTEM SECURE'}
                      </p>
                      <span className={`status-badge severity-${anomalies.length > 0 ? 'CRITICAL' : 'SAFE'}`}>
                        {anomalies.length} THREAT{anomalies.length !== 1 ? 'S' : ''} DETECTED
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--accent-cyan)' }}>{messages.length}</div>
                        <div style={{ fontSize: '0.6rem', color: 'var(--text-secondary)' }}>PACKETS</div>
                      </div>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--accent-red)' }}>{anomalies.length}</div>
                        <div style={{ fontSize: '0.6rem', color: 'var(--text-secondary)' }}>ANOMALIES</div>
                      </div>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--accent-amber)' }}>
                          {messages.length > 0 ? ((anomalies.length / messages.length) * 100).toFixed(1) : 0}%
                        </div>
                        <div style={{ fontSize: '0.6rem', color: 'var(--text-secondary)' }}>ATTACK RATE</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Traffic Feed */}
              <div className="glass-card" style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', letterSpacing: '1px' }}>
                    <Activity size={16} color="var(--accent-cyan)" /> LIVE TRAFFIC MONITOR
                  </h3>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.65rem', color: 'var(--text-secondary)' }}>Click any row to analyse with AI →</span>
                    <span style={{ padding: '3px 10px', background: 'var(--accent-cyan)', color: '#000', borderRadius: '6px', fontSize: '0.65rem', fontWeight: 700 }}>● LIVE</span>
                  </div>
                </div>
                <CanStream messages={messages} onSelect={setSelectedAnomaly} selectedId={selectedAnomaly?.msg_id} />
              </div>
            </motion.div>
          )}

          {activeTab === 'network' && <NetworkView key="network" messages={messages} anomalies={anomalies} />}
          {activeTab === 'security' && <SecurityView key="security" anomalies={anomalies} onSelect={setSelectedAnomaly} selectedId={selectedAnomaly?.msg_id} />}
          {activeTab === 'settings' && <SettingsView key="settings" status={status} totalPackets={totalPackets} />}
        </AnimatePresence>
      </main>

      {/* ── AI Diagnostic Suite ── */}
      <aside className="ai-panel">
        {/* Anomaly Stack */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', maxHeight: '320px' }}>
          <h3 style={{ margin: '0 0 0.75rem 0', fontSize: '0.8rem', letterSpacing: '1px', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertTriangle size={15} color="var(--accent-amber)" /> ANOMALY STACK
            <span style={{ marginLeft: 'auto', background: 'var(--accent-red)', color: '#fff', borderRadius: '10px', padding: '1px 7px', fontSize: '0.65rem', fontWeight: 800 }}>{anomalies.length}</span>
          </h3>
          <div style={{ flex: 1, overflowY: 'auto' }} className="scroll-hide">
            <AnimatePresence>
              {anomalies.length === 0 && (
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', textAlign: 'center', padding: '1rem' }}>Monitoring… no anomalies yet.</p>
              )}
              {anomalies.map((a) => (
                <motion.div
                  key={a.msg_id}
                  initial={{ x: 40, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  className={`anomaly-card ${selectedAnomaly?.msg_id === a.msg_id ? 'anomaly-card-active' : ''}`}
                  style={{ borderLeft: `3px solid ${a.severity === 'CRITICAL' ? 'var(--accent-red)' : a.severity === 'HIGH' ? '#f97316' : 'var(--accent-amber)'}` }}
                  onClick={() => setSelectedAnomaly(a)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 800, fontSize: '0.85rem', fontFamily: 'monospace' }}>0x{a.can_id?.toUpperCase()}</span>
                    <span className={`status-badge severity-${a.severity}`} style={{ fontSize: '0.58rem' }}>{a.severity}</span>
                  </div>
                  <div style={{ color: 'var(--accent-cyan)', fontSize: '0.7rem', marginTop: '2px' }}>{a.system_name}</div>
                  <div style={{ color: 'var(--accent-amber)', fontSize: '0.65rem', marginTop: '2px' }}>{a.attack_type}</div>
                  <div style={{ fontSize: '0.62rem', color: 'var(--text-secondary)', marginTop: '4px', fontFamily: 'monospace', letterSpacing: '1px' }}>
                    {a.data?.slice(0, 4).join(' ')}…
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* AI Diagnostic */}
        <AIAlert anomaly={selectedAnomaly} />

        {/* ECU Hardware Card */}
        <div className="glass-card" style={{ background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <img
              src={ECU_IMG}
              alt="ECU Hardware"
              style={{ width: '72px', height: '72px', borderRadius: '8px', objectFit: 'cover', border: '1px solid var(--border)' }}
              onError={e => { e.target.style.display = 'none'; }}
            />
            <div>
              <p style={{ margin: 0, fontSize: '0.65rem', color: 'var(--accent-cyan)', letterSpacing: '1px' }}>HARDWARE STATUS</p>
              <p style={{ margin: '2px 0', fontSize: '0.85rem', fontWeight: 700 }}>ECU_MAIN_CTRL_01</p>
              <div style={{ display: 'flex', gap: '3px', marginTop: '4px' }}>
                {[1,2,3,4,5].map(i => (
                  <div key={i} style={{ width: '14px', height: '4px', background: i <= 4 ? 'var(--accent-green)' : 'rgba(255,255,255,0.1)', borderRadius: '2px' }} />
                ))}
              </div>
              <p style={{ margin: '4px 0 0', fontSize: '0.62rem', color: 'var(--accent-green)' }}>FIRMWARE v4.2.1 — OK</p>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}

export default App;
