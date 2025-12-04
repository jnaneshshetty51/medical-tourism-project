'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import styles from './SpecializedCharts.module.css';

// Interactive Timeline Chart
export function TimelineChart({ data, title }: { data: any[]; title?: string }) {
  return (
    <div className={styles.timelineContainer}>
      {title && <h3 className={styles.title}>{title}</h3>}
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 10 }}>
          <defs>
            <linearGradient id="timelineGradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#11766e" />
              <stop offset="100%" stopColor="#14b8a6" />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="date" stroke="#6b7280" style={{ fontSize: '12px' }} />
          <YAxis stroke="#6b7280" style={{ fontSize: '12px' }} />
          <Tooltip
            contentStyle={{
              background: 'rgba(0, 0, 0, 0.9)',
              border: 'none',
              borderRadius: '8px',
              color: 'white',
            }}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke="url(#timelineGradient)"
            strokeWidth={3}
            dot={{ fill: '#11766e', r: 6 }}
            activeDot={{ r: 8, fill: '#14b8a6' }}
            animationDuration={1500}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

// Heat Map Chart
export function HeatMapChart({ data, title }: { data: any[][]; title?: string }) {
  const getColor = (value: number) => {
    const intensity = value / 100;
    if (intensity > 0.7) return '#11766e';
    if (intensity > 0.4) return '#14b8a6';
    if (intensity > 0.2) return '#5eead4';
    return '#ccfbf1';
  };

  return (
    <div className={styles.heatMapContainer}>
      {title && <h3 className={styles.title}>{title}</h3>}
      <div className={styles.heatMap}>
        {data.map((row, rowIndex) => (
          <div key={rowIndex} className={styles.heatMapRow}>
            {row.map((cell, cellIndex) => (
              <div
                key={cellIndex}
                className={styles.heatMapCell}
                style={{ background: getColor(cell.value) }}
                title={`${cell.label}: ${cell.value}`}
              >
                <span className={styles.heatMapValue}>{cell.value}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className={styles.heatMapLegend}>
        <span>Low</span>
        <div className={styles.legendGradient} />
        <span>High</span>
      </div>
    </div>
  );
}

// Comparison Chart (Side-by-Side)
export function ComparisonChart({ data, title }: { data: any[]; title?: string }) {
  return (
    <div className={styles.comparisonContainer}>
      {title && <h3 className={styles.title}>{title}</h3>}
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="category" stroke="#6b7280" />
          <YAxis stroke="#6b7280" />
          <Tooltip
            contentStyle={{
              background: 'white',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
            }}
          />
          <Bar dataKey="current" fill="#11766e" radius={[8, 8, 0, 0]} name="Current Year" />
          <Bar dataKey="previous" fill="#14b8a6" radius={[8, 8, 0, 0]} name="Previous Year" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// Progress Ring Chart
export function ProgressRing({ value, max, label, color = '#11766e' }: { 
  value: number; 
  max: number; 
  label?: string;
  color?: string;
}) {
  const percentage = (value / max) * 100;
  const circumference = 2 * Math.PI * 45;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className={styles.progressRing}>
      <svg width="120" height="120">
        <circle
          cx="60"
          cy="60"
          r="45"
          fill="none"
          stroke="#e5e7eb"
          strokeWidth="10"
        />
        <circle
          cx="60"
          cy="60"
          r="45"
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform="rotate(-90 60 60)"
          style={{ transition: 'stroke-dashoffset 1s ease' }}
        />
        <text
          x="60"
          y="65"
          textAnchor="middle"
          fontSize="24"
          fontWeight="bold"
          fill={color}
        >
          {Math.round(percentage)}%
        </text>
      </svg>
      {label && <div className={styles.ringLabel}>{label}</div>}
    </div>
  );
}

