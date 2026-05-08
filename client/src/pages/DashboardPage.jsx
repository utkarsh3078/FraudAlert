import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';

import StatCard from '../components/StatCard';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';
import { formatNumber } from '../lib/utils';

const palette = ['#ff6b2c', '#facc15', '#6ee7b7', '#60a5fa', '#c084fc'];

const DashboardPage = () => {
  const { isAdmin } = useAuth();
  const [overview, setOverview] = useState(null);
  const [trends, setTrends] = useState([]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isAdmin) {
      setIsLoading(false);
      return;
    }

    const loadAnalytics = async () => {
      setError('');
      setIsLoading(true);

      try {
        const [overviewResponse, trendsResponse] = await Promise.all([
          api.get('/analytics/overview'),
          api.get('/analytics/trends')
        ]);

        setOverview(overviewResponse.data.data);
        setTrends(trendsResponse.data.data.dailyDetectionStats || []);
      } catch (requestError) {
        setError(
          requestError.response?.data?.message ||
            'Analytics are only available to admin accounts connected to the backend.'
        );
      } finally {
        setIsLoading(false);
      }
    };

    loadAnalytics();
  }, [isAdmin]);

  if (!isAdmin) {
    return (
      <div className="panel p-8">
        <p className="text-sm uppercase tracking-[0.25em] text-slate-400">Admin Only</p>
        <h1 className="mt-4 font-display text-3xl font-bold text-white">Analytics dashboard is restricted to admins.</h1>
        <p className="mt-4 max-w-2xl text-slate-300">
          Sign in with an admin account to view scan volume, high-risk patterns, and keyword trends.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="panel p-8">
        <p className="text-sm uppercase tracking-[0.25em] text-slate-400">Analytics</p>
        <h1 className="mt-4 font-display text-4xl font-bold text-white">Operational fraud intelligence at a glance.</h1>
        <p className="mt-4 max-w-3xl text-slate-300">
          Track detection volume, high-risk concentration, dominant scam language, and daily scan behavior from live report data.
        </p>
      </div>

      {error ? <div className="panel p-6 text-rose-300">{error}</div> : null}

      <div className="grid gap-5 md:grid-cols-3">
        <StatCard label="Total Scans" value={isLoading ? '...' : formatNumber(overview?.totalScans)} accent="text-white" />
        <StatCard label="High Risk Count" value={isLoading ? '...' : formatNumber(overview?.highRiskCount)} accent="text-rose-300" />
        <StatCard
          label="Tracked Keywords"
          value={isLoading ? '...' : formatNumber(overview?.mostCommonKeywords?.length)}
          accent="text-sun"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="panel p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.25em] text-slate-400">Daily Detection Stats</p>
              <h2 className="mt-2 font-display text-2xl font-semibold text-white">Scan activity over time</h2>
            </div>
          </div>

          <div className="mt-6 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trends}>
                <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
                <XAxis dataKey="date" stroke="#94a3b8" tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: '#081120', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '16px' }} />
                <Line type="monotone" dataKey="totalScans" stroke="#ff6b2c" strokeWidth={3} dot={{ fill: '#ff6b2c' }} />
                <Line type="monotone" dataKey="highRiskCount" stroke="#facc15" strokeWidth={3} dot={{ fill: '#facc15' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel p-6">
          <p className="text-sm uppercase tracking-[0.25em] text-slate-400">Most Common Keywords</p>
          <h2 className="mt-2 font-display text-2xl font-semibold text-white">Frequent scam markers</h2>

          <div className="mt-6 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={overview?.mostCommonKeywords || []}>
                <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
                <XAxis dataKey="keyword" stroke="#94a3b8" tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip contentStyle={{ background: '#081120', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '16px' }} />
                <Bar dataKey="count" radius={[12, 12, 0, 0]}>
                  {(overview?.mostCommonKeywords || []).map((entry, index) => (
                    <Cell key={entry.keyword} fill={palette[index % palette.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
