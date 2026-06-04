import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useAppContext } from '../store/AppContext';
import { calculateStreak } from '../utils/streakCalc';
import { getCompletionStats } from '../utils/completionCalc';
import { format, subDays, eachDayOfInterval } from 'date-fns';
import {
  BarChart, Bar, PieChart, Pie, Cell, RadarChart, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, Radar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area,
} from 'recharts';
import { motion } from 'framer-motion';

const DONUT_COLORS = ['#22C55E', '#FBBF24', '#EF4444', '#525252'];

/* ── Animated Counter ── */
function useCountUp(target: number, duration = 1000) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setValue(target); clearInterval(timer); }
      else setValue(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration]);
  return value;
}

export const Progress: React.FC = () => {
  const { state } = useAppContext();
  const { habits, logs } = state;
  const [range, setRange] = useState<7 | 30 | 90>(30);

  const activeHabits = habits.filter(h => !h.archived);

  const { lineData, barData, donutData, radarData, streakData } = useMemo(() => {
    const end   = new Date();
    const start = subDays(end, range - 1);
    const days  = eachDayOfInterval({ start, end });

    let totalDone = 0, totalSkipped = 0, totalFailed = 0, totalMissed = 0;

    const lineData = days.map(day => {
      const stats = getCompletionStats(day, activeHabits, logs);
      totalDone    += stats.done;
      totalSkipped += stats.skipped;
      totalFailed  += stats.failed;
      totalMissed  += stats.missed;
      return { date: format(day, 'MMM dd'), completion: stats.percentage, done: stats.done };
    });

    const donutData = [
      { name: 'Done',    value: totalDone    },
      { name: 'Skipped', value: totalSkipped },
      { name: 'Failed',  value: totalFailed  },
      { name: 'Missed',  value: totalMissed  },
    ].filter(d => d.value > 0);

    const categoryStats: Record<string, { done: number; total: number }> = {};
    logs.forEach(log => {
      const h = habits.find(x => x.id === log.habitId);
      if (!h || h.archived) return;
      if (!categoryStats[h.category]) categoryStats[h.category] = { done: 0, total: 0 };
      categoryStats[h.category].total++;
      if (log.status === 'done') categoryStats[h.category].done++;
    });

    const radarData = Object.keys(categoryStats).map(cat => ({
      category: cat,
      score: (categoryStats[cat].done / categoryStats[cat].total) * 100,
    }));

    const streakData = activeHabits.map(h => {
      const { bestStreak, currentStreak } = calculateStreak(h.id, logs);
      return { name: h.name.substring(0, 12), current: currentStreak, best: bestStreak };
    }).sort((a, b) => b.best - a.best).slice(0, 5);

    return { lineData, barData: lineData, donutData, radarData, streakData };
  }, [activeHabits, logs, range, habits]);

  // Heatmap
  const heatmapData = useMemo(() => {
    const end   = new Date();
    const start = subDays(end, 364);
    const days  = eachDayOfInterval({ start, end });
    return days.map(day => {
      const stats = getCompletionStats(day, activeHabits, logs);
      let cls = 'heatmap-empty';
      if (stats.percentage === 100) cls = 'heatmap-max';
      else if (stats.percentage >= 75) cls = 'heatmap-high';
      else if (stats.percentage >= 40) cls = 'heatmap-medium';
      else if (stats.percentage > 0)  cls = 'heatmap-low';
      return { date: format(day, 'yyyy-MM-dd'), cls };
    });
  }, [activeHabits, logs]);

  // Stat values
  const bestStreak    = streakData.length > 0 ? streakData[0].best : 0;
  const totalDoneVal  = donutData.find(d => d.name === 'Done')?.value || 0;
  const avgCompletion = Math.round(lineData.reduce((a, c) => a + c.completion, 0) / (lineData.length || 1));
  const mostConsistent = streakData.length > 0 ? streakData[0].name : 'N/A';

  const bestStreakCount  = useCountUp(bestStreak);
  const totalDoneCount   = useCountUp(totalDoneVal);
  const avgCount         = useCountUp(avgCompletion);

  const tooltipStyle = {
    backgroundColor: '#1A1A1A',
    border: '1px solid #2A2A2A',
    borderRadius: '12px',
    color: '#fff',
  };

  return (
    <div className="page-enter" style={{ padding: '24px 20px', maxWidth: '1100px', margin: '0 auto', paddingBottom: '100px' }}>

      {/* ── Header ── */}
      <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px', gap: '16px', flexWrap: 'wrap' }}>
        <div>
          <h1
            className="heading-accent"
            style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 'clamp(1.6rem, 4vw, 2.2rem)', letterSpacing: '-0.02em' }}
          >
            Progress & Analytics
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '10px' }}>
            Deep insights into your habits over time.
          </p>
        </div>

        {/* Time filter pills */}
        <div style={{ display: 'flex', gap: '6px', background: 'var(--bg-input)', borderRadius: '14px', padding: '4px' }}>
          {([7, 30, 90] as const).map(r => (
            <button
              key={r}
              onClick={() => setRange(r)}
              style={{
                padding: '8px 18px', borderRadius: '10px', border: 'none', cursor: 'pointer',
                fontSize: '0.85rem', fontWeight: 700, fontFamily: 'var(--font-display)',
                transition: 'all 0.2s ease',
                background: range === r ? '#F97316' : 'transparent',
                color:      range === r ? '#fff'    : 'var(--text-secondary)',
                boxShadow:  range === r ? '0 2px 8px rgba(249,115,22,0.3)' : 'none',
              }}
            >
              {r}d
            </button>
          ))}
        </div>
      </div>

      {/* ── Stat Cards ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px', marginBottom: '28px' }}>
        {[
          { label: 'Best Streak', value: `${bestStreakCount}🔥`, sub: 'days in a row' },
          { label: 'Total Done', value: totalDoneCount, sub: 'habits completed' },
          { label: 'Most Consistent', value: mostConsistent, sub: 'longest current streak', isText: true },
          { label: 'Avg Completion', value: `${avgCount}%`, sub: `over last ${range} days` },
        ].map((card, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            style={{
              background: 'var(--bg-surface)', borderRadius: '20px',
              border: '1px solid var(--border-default)', padding: '20px 24px',
              textAlign: 'center',
            }}
          >
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              {card.label}
            </p>
            <p
              className={card.isText ? '' : 'stat-number'}
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 900,
                fontSize: card.isText ? '1rem' : '2.2rem',
                lineHeight: 1.1,
                color: card.isText ? '#F97316' : undefined,
                marginBottom: '4px',
              }}
            >
              {card.value}
            </p>
            <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{card.sub}</p>
          </motion.div>
        ))}
      </div>

      {/* ── Line + Bar Charts ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(420px, 1fr))', gap: '20px', marginBottom: '20px' }}>
        {/* Completion Rate Line Chart */}
        <div style={{ background: 'var(--bg-surface)', borderRadius: '20px', border: '1px solid var(--border-default)', padding: '24px', height: '380px' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: '20px' }}>
            Completion Rate (%)
          </h3>
          <ResponsiveContainer width="100%" height="85%">
            <AreaChart data={lineData}>
              <defs>
                <linearGradient id="orangeArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#F97316" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#F97316" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="date" stroke="#525252" fontSize={11} tickMargin={8} />
              <YAxis stroke="#525252" fontSize={11} domain={[0, 100]} />
              <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: '#F97316' }} />
              <Area
                type="monotone"
                dataKey="completion"
                stroke="#F97316"
                strokeWidth={3}
                fill="url(#orangeArea)"
                dot={false}
                activeDot={{ r: 6, fill: '#F97316', stroke: '#FBBF24', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Daily Volume Bar Chart */}
        <div style={{ background: 'var(--bg-surface)', borderRadius: '20px', border: '1px solid var(--border-default)', padding: '24px', height: '380px' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: '20px' }}>
            Daily Volume
          </h3>
          <ResponsiveContainer width="100%" height="85%">
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="date" stroke="#525252" fontSize={11} tickMargin={8} />
              <YAxis stroke="#525252" fontSize={11} />
              <Tooltip
                cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                contentStyle={tooltipStyle}
              />
              <Bar dataKey="done" fill="#16A34A" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Donut + Radar + Top Streaks ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px', marginBottom: '20px' }}>
        {/* Status Distribution Donut */}
        <div style={{ background: 'var(--bg-surface)', borderRadius: '20px', border: '1px solid var(--border-default)', padding: '24px', height: '340px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: '8px' }}>
            Status Distribution
          </h3>
          <div style={{ flex: 1 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={donutData} innerRadius={55} outerRadius={95} paddingAngle={4} dataKey="value" stroke="none">
                  {donutData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={DONUT_COLORS[index % DONUT_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap', fontSize: '0.75rem' }}>
            {donutData.map((d, i) => (
              <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: DONUT_COLORS[i] }} />
                {d.name}
              </div>
            ))}
          </div>
        </div>

        {/* Category Radar */}
        <div style={{ background: 'var(--bg-surface)', borderRadius: '20px', border: '1px solid var(--border-default)', padding: '24px', height: '340px' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: '8px' }}>
            Category Performance
          </h3>
          <ResponsiveContainer width="100%" height="90%">
            <RadarChart outerRadius={85} data={radarData}>
              <PolarGrid stroke="rgba(255,255,255,0.08)" />
              <PolarAngleAxis dataKey="category" tick={{ fill: '#A3A3A3', fontSize: 10 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} />
              <Radar name="Completion %" dataKey="score" stroke="#F97316" fill="#F97316" fillOpacity={0.25} />
              <Tooltip contentStyle={tooltipStyle} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Top Streaks */}
        <div style={{ background: 'var(--bg-surface)', borderRadius: '20px', border: '1px solid var(--border-default)', padding: '24px', height: '340px' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: '20px' }}>
            Top Streaks
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {streakData.map((s, i) => (
              <div key={i}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '6px' }}>
                  <span style={{ color: 'var(--text-primary)' }}>{s.name}</span>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, color: '#FBBF24' }}>
                    {s.best} 🔥
                  </span>
                </div>
                <div className="progress-bar-track" style={{ height: '6px' }}>
                  <motion.div
                    className="progress-bar-fill"
                    style={{ height: '6px' }}
                    initial={{ width: '0%' }}
                    animate={{ width: `${Math.min((s.best / (streakData[0]?.best || 1)) * 100, 100)}%` }}
                    transition={{ duration: 0.8, delay: i * 0.1, ease: 'easeOut' }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Heatmap ── */}
      <div style={{ background: 'var(--bg-surface)', borderRadius: '20px', border: '1px solid var(--border-default)', padding: '24px', overflow: 'hidden' }}>
        <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: '16px' }}>
          Consistency Heatmap — Last 12 Months
        </h3>
        <div style={{ width: '100%', overflowX: 'auto' }} className="hide-scrollbar">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: '800px' }}>
            {[0, 1, 2, 3, 4, 5, 6].map(dayOfWeek => (
              <div key={dayOfWeek} style={{ display: 'flex', gap: '4px' }}>
                {heatmapData.filter((_, i) => i % 7 === dayOfWeek).map((day, j) => (
                  <div
                    key={j}
                    className={day.cls}
                    title={day.date}
                    style={{
                      width: '12px',
                      height: '12px',
                      borderRadius: '3px',
                      flexShrink: 0,
                      transition: 'transform 0.1s',
                      cursor: 'default',
                    }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '12px', fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
          <span>Less</span>
          {['heatmap-empty', 'heatmap-low', 'heatmap-medium', 'heatmap-high', 'heatmap-max'].map(cls => (
            <div
              key={cls}
              className={cls}
              style={{ width: '12px', height: '12px', borderRadius: '3px' }}
            />
          ))}
          <span>More</span>
        </div>
      </div>
    </div>
  );
};
