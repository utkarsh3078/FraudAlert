import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

import DetectionResult from '../components/DetectionResult';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';

const sampleText =
  'Urgent! Verify your bank OTP immediately and claim your free lottery reward at http://192.168.10.25/claim123456';

const HomePage = () => {
  const { isAuthenticated } = useAuth();
  const [text, setText] = useState(sampleText);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const pollTimeoutRef = useRef(null);

  useEffect(() => {
    return () => {
      if (pollTimeoutRef.current) {
        clearTimeout(pollTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (pollTimeoutRef.current) {
      clearTimeout(pollTimeoutRef.current);
    }

    if (!result?.apiSourceResult?.pending || !result?.apiSourceResult?.analysisId) {
      return undefined;
    }

    const pollForStatus = async () => {
      try {
        const { data } = await api.post('/detect/status', {
          text,
          analysisId: result.apiSourceResult.analysisId
        });

        setResult(data.data);
      } catch (requestError) {
        setError(requestError.response?.data?.message || 'Unable to refresh URL reputation status.');
      }
    };

    pollTimeoutRef.current = setTimeout(
      pollForStatus,
      result.apiSourceResult.pollAfterMs || 1500
    );

    return () => {
      if (pollTimeoutRef.current) {
        clearTimeout(pollTimeoutRef.current);
      }
    };
  }, [result, text]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (pollTimeoutRef.current) {
      clearTimeout(pollTimeoutRef.current);
    }
    setIsSubmitting(true);

    try {
      const { data } = await api.post('/detect', { text });
      setResult(data.data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to analyze the content right now.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
      <section className="space-y-6">
        <div className="panel overflow-hidden p-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className="badge border-sun/30 bg-sun/10 text-sun">Live Detection</span>
            <span className="badge border-mint/30 bg-emerald-500/10 text-mint">URL Reputation Aware</span>
          </div>
          <h1 className="mt-6 max-w-2xl font-display text-5xl font-bold leading-tight text-white sm:text-6xl">
            Spot suspicious messages before they become incidents.
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-slate-300">
            Paste a message or URL to score fraud risk, inspect reasons, and review the external reputation signal in one place.
          </p>

          {!isAuthenticated ? (
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Link to="/auth" className="button-primary">
                Login To Scan
              </Link>
              <p className="text-sm text-slate-400">
                The detection API is protected, so you&apos;ll need an account before sending scans.
              </p>
            </div>
          ) : null}
        </div>

        <form onSubmit={handleSubmit} className="panel p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.25em] text-slate-400">Input</p>
              <h2 className="mt-2 font-display text-2xl font-semibold text-white">Message Or URL Scanner</h2>
            </div>
            <button type="button" onClick={() => setText(sampleText)} className="button-secondary">
              Load Sample
            </button>
          </div>

          <textarea
            className="input mt-6 min-h-64 resize-y"
            placeholder="Paste suspicious content here"
            value={text}
            onChange={(event) => setText(event.target.value)}
          />

          {error ? <p className="mt-4 text-sm text-rose-300">{error}</p> : null}

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button type="submit" disabled={!isAuthenticated || isSubmitting} className="button-primary">
              {isSubmitting ? 'Analyzing...' : 'Analyze Risk'}
            </button>
            <p className="text-sm text-slate-400">Supports message, phishing text, and URL-heavy content.</p>
          </div>
        </form>
      </section>

      <section className="space-y-6">
        <DetectionResult result={result} />

        <div className="panel p-6">
          <p className="text-sm uppercase tracking-[0.25em] text-slate-400">Workflow</p>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {[
              'Text and URL heuristics produce the local score.',
              'External reputation adds a weighted network signal.',
              'High-risk content can be escalated into reports.'
            ].map((item) => (
              <div key={item} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200">
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
