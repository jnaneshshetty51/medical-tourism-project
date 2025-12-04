'use client';

import { useState, useRef } from 'react';
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadialBarChart, RadialBar, FunnelChart, Funnel, LabelList
} from 'recharts';
import html2canvas from 'html2canvas';
import { Download, ZoomIn, Maximize2 } from 'lucide-react';
import styles from './InteractiveChart.module.css';

interface ChartProps {
  type: 'line' | 'bar' | 'area' | 'pie' | 'funnel' | 'radial' | 'comparison';
  data: any[];
  title?: string;
  subtitle?: string;
  xKey?: string;
  yKey?: string;
  color?: string;
  colors?: string[];
  height?: number;
  onDrillDown?: (data: any) => void;
  showExport?: boolean;
  animated?: boolean;
  realTime?: boolean;
}

const BRAND_COLORS = ['#11766e', '#14b8a6', '#5eead4', '#99f6e4', '#ccfbf1'];

export default function InteractiveChart({
  type,
  data,
  title,
  subtitle,
  xKey = 'name',
  yKey = 'value',
  color = '#11766e',
  colors = BRAND_COLORS,
  height = 300,
  onDrillDown,
  showExport = true,
  animated = true,
  realTime = false,
}: ChartProps) {
  const [selectedData, setSelectedData] = useState<any>(null);
  const chartRef = useRef<HTMLDivElement>(null);

  const handleExportImage = async () => {
    if (!chartRef.current) return;

    try {
      const canvas = await html2canvas(chartRef.current, {
        backgroundColor: '#ffffff',
        scale: 2,
      });

      const link = document.createElement('a');
      link.download = `chart-${title || 'export'}-${Date.now()}.png`;
      link.href = canvas.toDataURL();
      link.click();
    } catch (error) {
      console.error('Error exporting chart:', error);
      alert('Failed to export chart');
    }
  };

  const handleChartClick = (data: any) => {
    setSelectedData(data);
    if (onDrillDown) {
      onDrillDown(data);
    }
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload || !payload.length) return null;

    return (
      <div className={styles.customTooltip}>
        <p className={styles.tooltipLabel}>{label}</p>
        {payload.map((entry: any, index: number) => (
          <p key={index} className={styles.tooltipValue} style={{ color: entry.color }}>
            <span className={styles.tooltipName}>{entry.name}:</span>
            <span className={styles.tooltipAmount}>
              {typeof entry.value === 'number' 
                ? entry.value.toLocaleString()
                : entry.value
              }
            </span>
          </p>
        ))}
      </div>
    );
  };

  const renderChart = () => {
    const commonProps = {
      data,
      margin: { top: 20, right: 30, left: 20, bottom: 20 },
    };

    switch (type) {
      case 'line':
        return (
          <ResponsiveContainer width="100%" height={height}>
            <LineChart {...commonProps} onClick={handleChartClick}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey={xKey} stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line
                type="monotone"
                dataKey={yKey}
                stroke={color}
                strokeWidth={3}
                dot={{ fill: color, r: 5 }}
                activeDot={{ r: 8 }}
                animationDuration={animated ? 1000 : 0}
              />
            </LineChart>
          </ResponsiveContainer>
        );

      case 'bar':
        return (
          <ResponsiveContainer width="100%" height={height}>
            <BarChart {...commonProps} onClick={handleChartClick}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey={xKey} stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar
                dataKey={yKey}
                fill={color}
                radius={[8, 8, 0, 0]}
                animationDuration={animated ? 1000 : 0}
              />
            </BarChart>
          </ResponsiveContainer>
        );

      case 'area':
        return (
          <ResponsiveContainer width="100%" height={height}>
            <AreaChart {...commonProps} onClick={handleChartClick}>
              <defs>
                <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={color} stopOpacity={0.8} />
                  <stop offset="95%" stopColor={color} stopOpacity={0.1} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey={xKey} stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Area
                type="monotone"
                dataKey={yKey}
                stroke={color}
                strokeWidth={2}
                fill="url(#colorGradient)"
                animationDuration={animated ? 1000 : 0}
              />
            </AreaChart>
          </ResponsiveContainer>
        );

      case 'pie':
        return (
          <ResponsiveContainer width="100%" height={height}>
            <PieChart onClick={handleChartClick}>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={(entry) => `${entry.name} (${entry.value}%)`}
                outerRadius={100}
                fill="#8884d8"
                dataKey={yKey}
                animationDuration={animated ? 1000 : 0}
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        );

      case 'funnel':
        return (
          <ResponsiveContainer width="100%" height={height}>
            <FunnelChart>
              <Tooltip content={<CustomTooltip />} />
              <Funnel
                dataKey={yKey}
                data={data}
                isAnimationActive={animated}
                animationDuration={1000}
              >
                <LabelList position="right" fill="#000" stroke="none" dataKey="name" />
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                ))}
              </Funnel>
            </FunnelChart>
          </ResponsiveContainer>
        );

      case 'radial':
        return (
          <ResponsiveContainer width="100%" height={height}>
            <RadialBarChart
              cx="50%"
              cy="50%"
              innerRadius="10%"
              outerRadius="80%"
              barSize={15}
              data={data}
            >
              <RadialBar
                minAngle={15}
                background
                clockWise
                dataKey={yKey}
                animationDuration={animated ? 1000 : 0}
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                ))}
              </RadialBar>
              <Legend iconSize={10} layout="vertical" verticalAlign="middle" align="right" />
              <Tooltip content={<CustomTooltip />} />
            </RadialBarChart>
          </ResponsiveContainer>
        );

      case 'comparison':
        return (
          <ResponsiveContainer width="100%" height={height}>
            <BarChart {...commonProps} onClick={handleChartClick}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey={xKey} stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar dataKey="value1" fill={colors[0]} radius={[8, 8, 0, 0]} animationDuration={animated ? 1000 : 0} />
              <Bar dataKey="value2" fill={colors[1]} radius={[8, 8, 0, 0]} animationDuration={animated ? 1000 : 0} />
            </BarChart>
          </ResponsiveContainer>
        );

      default:
        return null;
    }
  };

  return (
    <div className={styles.chartContainer} ref={chartRef}>
      {/* Header */}
      {(title || showExport) && (
        <div className={styles.chartHeader}>
          <div className={styles.chartTitleSection}>
            {title && <h3 className={styles.chartTitle}>{title}</h3>}
            {subtitle && <p className={styles.chartSubtitle}>{subtitle}</p>}
          </div>
          {showExport && (
            <div className={styles.chartActions}>
              {onDrillDown && (
                <button className={styles.actionButton} title="Drill down">
                  <ZoomIn size={16} />
                </button>
              )}
              <button onClick={handleExportImage} className={styles.actionButton} title="Export as image">
                <Download size={16} />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Chart */}
      <div className={styles.chartBody}>
        {renderChart()}
      </div>

      {/* Selected Data Info */}
      {selectedData && onDrillDown && (
        <div className={styles.drillDownInfo}>
          <strong>Selected:</strong> {selectedData.name || selectedData[xKey]}
          <button onClick={() => setSelectedData(null)} className={styles.closeInfo}>×</button>
        </div>
      )}

      {/* Real-time Indicator */}
      {realTime && (
        <div className={styles.realTimeIndicator}>
          <span className={styles.liveDot} />
          Live Data
        </div>
      )}
    </div>
  );
}

