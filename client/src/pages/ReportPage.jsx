import { useEffect, useState } from 'react';

import { useAuth } from '../context/AuthContext';
import api from '../lib/api';

const ReportPage = () => {
  const { isAdmin } = useAuth();
  const [formData, setFormData] = useState({
    type: 'message',
    content: '',
    riskScore: 50
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [reports, setReports] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadReports = async () => {
    if (!isAdmin) {
      return;
    }

    try {
      const { data } = await api.get('/report');
      setReports(data.data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to load reports.');
    }
  };

  useEffect(() => {
    loadReports();
  }, [isAdmin]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setIsSubmitting(true);

    try {
      await api.post('/report', {
        ...formData,
        riskScore: Number(formData.riskScore)
      });

      setMessage('Report submitted successfully.');
      setFormData({
        type: 'message',
        content: '',
        riskScore: 50
      });
      await loadReports();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to submit the report.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid gap-8 xl:grid-cols-[0.9fr_1.1fr]">
      <section className="panel p-8">
        <p className="text-sm uppercase tracking-[0.25em] text-slate-400">Report Incident</p>
        <h1 className="mt-4 font-display text-4xl font-bold text-white">Escalate suspicious content into the case queue.</h1>
        <p className="mt-4 text-slate-300">
          Capture the content type, original message or URL, and the estimated risk score for later investigation.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <select className="input" name="type" value={formData.type} onChange={handleChange}>
            <option value="message">Message</option>
            <option value="url">URL</option>
            <option value="phone">Phone</option>
          </select>

          <textarea
            className="input min-h-48 resize-y"
            name="content"
            placeholder="Enter the suspicious message, URL, or phone details"
            value={formData.content}
            onChange={handleChange}
          />

          <div>
            <div className="flex items-center justify-between text-sm text-slate-300">
              <span>Risk Score</span>
              <span>{formData.riskScore}</span>
            </div>
            <input
              className="mt-3 w-full accent-signal"
              type="range"
              min="0"
              max="100"
              name="riskScore"
              value={formData.riskScore}
              onChange={handleChange}
            />
          </div>

          {message ? <p className="text-sm text-mint">{message}</p> : null}
          {error ? <p className="text-sm text-rose-300">{error}</p> : null}

          <button type="submit" disabled={isSubmitting} className="button-primary w-full">
            {isSubmitting ? 'Submitting...' : 'Submit Report'}
          </button>
        </form>
      </section>

      <section className="panel p-8">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-slate-400">Review Queue</p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-white">Recent reports</h2>
          </div>
          <span className="badge border-white/10 bg-white/5 text-slate-200">{isAdmin ? 'Admin View' : 'User View'}</span>
        </div>

        {isAdmin ? (
          <div className="mt-6 space-y-4">
            {reports.length ? (
              reports.map((report) => (
                <div key={report._id} className="rounded-3xl border border-white/10 bg-white/5 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-white">{report.type.toUpperCase()}</p>
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                        Submitted by {report.userId?.name || 'Unknown'}
                      </p>
                    </div>
                    <span className="badge border-signal/30 bg-signal/10 text-orange-200">{report.riskScore}</span>
                  </div>
                  <p className="mt-4 text-sm text-slate-200">{report.content}</p>
                  <p className="mt-4 text-xs uppercase tracking-[0.2em] text-slate-500">
                    {new Date(report.createdAt).toLocaleString()}
                  </p>
                </div>
              ))
            ) : (
              <p className="mt-6 text-slate-300">No reports available yet.</p>
            )}
          </div>
        ) : (
          <div className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-6 text-slate-300">
            Reports can be submitted by any authenticated user. Listing all reports is currently restricted to admins.
          </div>
        )}
      </section>
    </div>
  );
};

export default ReportPage;
