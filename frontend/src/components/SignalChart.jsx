import React from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, LineChart, Line, CartesianGrid } from 'recharts';

const SignalChart = ({ data, title, type }) => {
  // Aggregate data for distribution
  const chartData = React.useMemo(() => {
    if (type === 'bar') {
      const counts = {};
      data.forEach(m => {
        counts[m.can_id] = (counts[m.can_id] || 0) + 1;
      });
      return Object.entries(counts).map(([id, count]) => ({ id, count })).slice(0, 10);
    } else {
      return data.slice(0, 20).reverse().map((m, i) => ({
        time: i,
        value: parseInt(m.data[0] || '0', 16)
      }));
    }
  }, [data, type]);

  return (
    <div className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
      <h4 style={{ margin: '0 0 1rem 0', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{title}</h4>
      <div style={{ flex: 1, minHeight: 0 }}>
        <ResponsiveContainer width="100%" height="100%">
          {type === 'bar' ? (
            <BarChart data={chartData}>
              <XAxis dataKey="id" stroke="#475569" fontSize={10} />
              <YAxis stroke="#475569" fontSize={10} />
              <Tooltip 
                contentStyle={{ backgroundColor: 'var(--bg-dark)', border: '1px solid var(--border)' }}
                itemStyle={{ color: 'var(--accent-cyan)' }}
              />
              <Bar dataKey="count" fill="var(--accent-cyan)" radius={[4, 4, 0, 0]} />
            </BarChart>
          ) : (
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="time" hide />
              <YAxis stroke="#475569" fontSize={10} domain={[0, 255]} />
              <Tooltip 
                contentStyle={{ backgroundColor: 'var(--bg-dark)', border: '1px solid var(--border)' }}
                itemStyle={{ color: 'var(--accent-cyan)' }}
              />
              <Line type="monotone" dataKey="value" stroke="var(--accent-cyan)" strokeWidth={2} dot={false} />
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default SignalChart;
