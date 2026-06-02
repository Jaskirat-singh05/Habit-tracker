import React, { useState, useMemo } from 'react';
import { useAppContext } from '../store/AppContext';
import { calculateStreak } from '../utils/streakCalc';
import { getCompletionStats } from '../utils/completionCalc';
import { format, subDays, eachDayOfInterval } from 'date-fns';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, RadarChart, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, Radar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

const COLORS = ['#10b981', '#f59e0b', '#f43f5e', '#4b6080']; // Done, Skipped, Failed, Missed

export const Progress: React.FC = () => {
  const { state } = useAppContext();
  const { habits, logs } = state;
  const [range, setRange] = useState<7 | 30 | 90>(30);

  const activeHabits = habits.filter(h => !h.archived);

  // Stats computation
  const { lineData, barData, donutData, radarData, streakData } = useMemo(() => {
    const end = new Date();
    const start = subDays(end, range - 1);
    const days = eachDayOfInterval({ start, end });

    // 1. Line & Bar Data (Completion rate over time)
    let totalDoneAllTime = 0;
    let totalSkippedAllTime = 0;
    let totalFailedAllTime = 0;
    let totalMissedAllTime = 0;

    const lineData = days.map(day => {
      const stats = getCompletionStats(day, activeHabits, logs);
      totalDoneAllTime += stats.done;
      totalSkippedAllTime += stats.skipped;
      totalFailedAllTime += stats.failed;
      totalMissedAllTime += stats.missed;

      return {
        date: format(day, 'MMM dd'),
        completion: stats.percentage,
        done: stats.done
      };
    });

    const donutData = [
      { name: 'Done', value: totalDoneAllTime },
      { name: 'Skipped', value: totalSkippedAllTime },
      { name: 'Failed', value: totalFailedAllTime },
      { name: 'Missed', value: totalMissedAllTime },
    ].filter(d => d.value > 0);

    // 4. Radar Data (Category performance)
    const categoryStats: Record<string, { done: number, total: number }> = {};
    logs.forEach(log => {
      const h = habits.find(x => x.id === log.habitId);
      if (!h || h.archived) return;
      if (!categoryStats[h.category]) categoryStats[h.category] = { done: 0, total: 0 };
      categoryStats[h.category].total++;
      if (log.status === 'done') categoryStats[h.category].done++;
    });

    const radarData = Object.keys(categoryStats).map(cat => ({
      category: cat,
      score: (categoryStats[cat].done / categoryStats[cat].total) * 100
    }));

    // 5. Streak Data
    const streakData = activeHabits.map(h => {
      const { bestStreak, currentStreak } = calculateStreak(h.id, logs);
      return {
        name: h.name.substring(0, 10) + '...',
        current: currentStreak,
        best: bestStreak
      };
    }).sort((a, b) => b.best - a.best).slice(0, 5);

    return { lineData, barData: lineData, donutData, radarData, streakData };
  }, [activeHabits, logs, range, habits]);

  // Heatmap Data
  const heatmapData = useMemo(() => {
    const end = new Date();
    const start = subDays(end, 364);
    const days = eachDayOfInterval({ start, end });
    return days.map(day => {
      const stats = getCompletionStats(day, activeHabits, logs);
      let color = 'bg-[var(--bg-input)]';
      if (stats.percentage === 100) color = 'bg-[var(--accent-emerald)] shadow-[var(--shadow-glow)]';
      else if (stats.percentage >= 50) color = 'bg-[var(--accent-emerald)]/60';
      else if (stats.percentage > 0) color = 'bg-[var(--accent-emerald)]/30';
      return { date: format(day, 'yyyy-MM-dd'), color };
    });
  }, [activeHabits, logs]);

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold font-display">Progress & Analytics</h1>
          <p className="text-[var(--text-secondary)] mt-1">Deep insights into your habits over time.</p>
        </div>
        
        <div className="flex bg-[var(--bg-input)] rounded-xl p-1">
          {[7, 30, 90].map(r => (
            <button
              key={r}
              onClick={() => setRange(r as any)}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${range === r ? 'bg-[var(--accent-indigo)] text-white shadow' : 'text-[var(--text-secondary)] hover:text-white'}`}
            >
              {r} Days
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-4 flex flex-col items-center text-center justify-center">
          <p className="text-[var(--text-secondary)] text-sm mb-1">Best Overall Streak</p>
          <p className="text-3xl font-bold font-mono text-[var(--accent-amber)]">{streakData.length > 0 ? streakData[0].best : 0}🔥</p>
        </div>
        <div className="glass-card p-4 flex flex-col items-center text-center justify-center">
          <p className="text-[var(--text-secondary)] text-sm mb-1">Total Habits Done</p>
          <p className="text-3xl font-bold font-mono text-[var(--accent-emerald)]">{donutData.find(d => d.name === 'Done')?.value || 0}</p>
        </div>
        <div className="glass-card p-4 flex flex-col items-center text-center justify-center">
          <p className="text-[var(--text-secondary)] text-sm mb-1">Most Consistent</p>
          <p className="text-xl font-bold font-display text-[var(--accent-sky)]">{streakData.length > 0 ? streakData[0].name : 'N/A'}</p>
        </div>
        <div className="glass-card p-4 flex flex-col items-center text-center justify-center">
          <p className="text-[var(--text-secondary)] text-sm mb-1">Average Completion</p>
          <p className="text-3xl font-bold font-mono">{Math.round((lineData.reduce((acc, curr) => acc + curr.completion, 0) / (lineData.length || 1)))}%</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6 h-[400px]">
          <h3 className="text-lg font-bold mb-6 font-display">Completion Rate (%)</h3>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={lineData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" stroke="var(--text-secondary)" fontSize={12} tickMargin={10} />
              <YAxis stroke="var(--text-secondary)" fontSize={12} domain={[0, 100]} />
              <Tooltip 
                contentStyle={{ backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border-default)', borderRadius: '12px' }}
                itemStyle={{ color: 'var(--text-primary)' }}
              />
              <Line type="monotone" dataKey="completion" stroke="var(--accent-indigo)" strokeWidth={3} dot={false} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card p-6 h-[400px]">
          <h3 className="text-lg font-bold mb-6 font-display">Daily Volume</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" stroke="var(--text-secondary)" fontSize={12} tickMargin={10} />
              <YAxis stroke="var(--text-secondary)" fontSize={12} />
              <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} contentStyle={{ backgroundColor: 'var(--bg-elevated)', border: 'none', borderRadius: '12px' }} />
              <Bar dataKey="done" fill="var(--accent-emerald)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-card p-6 h-[350px] flex flex-col">
          <h3 className="text-lg font-bold mb-2 font-display">Status Distribution</h3>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={donutData} innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value" stroke="none">
                  {donutData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-elevated)', border: 'none', borderRadius: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 text-xs">
            {donutData.map((d, i) => (
              <div key={d.name} className="flex items-center gap-1">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i] }} /> {d.name}
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card p-6 h-[350px]">
          <h3 className="text-lg font-bold mb-2 font-display">Category Performance</h3>
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart outerRadius={90} data={radarData}>
              <PolarGrid stroke="rgba(255,255,255,0.1)" />
              <PolarAngleAxis dataKey="category" tick={{ fill: 'var(--text-secondary)', fontSize: 10 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} />
              <Radar name="Completion %" dataKey="score" stroke="var(--accent-sky)" fill="var(--accent-sky)" fillOpacity={0.4} />
              <Tooltip contentStyle={{ backgroundColor: 'var(--bg-elevated)', border: 'none', borderRadius: '12px' }} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card p-6 h-[350px]">
          <h3 className="text-lg font-bold mb-4 font-display">Top Streaks</h3>
          <div className="space-y-4">
            {streakData.map((s, i) => (
              <div key={i}>
                <div className="flex justify-between text-sm mb-1">
                  <span>{s.name}</span>
                  <span className="font-mono text-[var(--accent-amber)]">{s.best}🔥</span>
                </div>
                <div className="w-full bg-[var(--bg-input)] rounded-full h-2">
                  <div className="bg-[var(--accent-amber)] h-2 rounded-full" style={{ width: `${Math.min((s.best / 100) * 100, 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="glass-card p-6 overflow-hidden">
        <h3 className="text-lg font-bold mb-4 font-display">Consistency Heatmap (Last 12 Months)</h3>
        <div className="w-full overflow-x-auto hide-scrollbar">
          <div className="flex flex-col gap-1 min-w-[800px]">
            {/* Split 365 days into 7 rows (weeks) */}
            {[0, 1, 2, 3, 4, 5, 6].map(dayOfWeek => (
              <div key={dayOfWeek} className="flex gap-1">
                {heatmapData.filter((_, i) => i % 7 === dayOfWeek).map((day, j) => (
                  <div 
                    key={j} 
                    className={`w-3 h-3 rounded-sm ${day.color}`} 
                    title={day.date}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
