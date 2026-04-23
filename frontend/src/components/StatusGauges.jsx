import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

const StatusGauges = ({ messages }) => {
  const load = Math.min(100, messages.length * 2.5);
  const data = [
    { name: 'Load', value: load },
    { name: 'Remaining', value: 100 - load },
  ];

  return (
    <div style={{ display: 'flex', gap: '1.5rem' }}>
      <div style={{ width: '60px', height: '60px', position: 'relative' }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              innerRadius={20}
              outerRadius={28}
              paddingAngle={0}
              dataKey="value"
              startAngle={90}
              endAngle={450}
            >
              <Cell fill="var(--accent-cyan)" />
              <Cell fill="rgba(255,255,255,0.05)" />
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', fontSize: '0.6rem', fontWeight: 800 }}>
          {load}%
        </div>
        <p style={{ margin: '4px 0 0 0', fontSize: '0.55rem', textAlign: 'center', color: 'var(--text-secondary)' }}>LOAD</p>
      </div>

      <div style={{ width: '60px', height: '60px', position: 'relative' }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={[{value: 85}, {value: 15}]}
              innerRadius={20}
              outerRadius={28}
              paddingAngle={0}
              dataKey="value"
              startAngle={90}
              endAngle={450}
            >
              <Cell fill="var(--accent-amber)" />
              <Cell fill="rgba(255,255,255,0.05)" />
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', fontSize: '0.6rem', fontWeight: 800 }}>
          85%
        </div>
        <p style={{ margin: '4px 0 0 0', fontSize: '0.55rem', textAlign: 'center', color: 'var(--text-secondary)' }}>CPU</p>
      </div>
    </div>
  );
};

export default StatusGauges;
