import { riskTone } from '../lib/utils';

const DetectionResult = ({ result }) => {
  if (!result) {
    return (
      <div className="panel p-6">
        <p className="text-sm uppercase tracking-[0.25em] text-slate-400">Result</p>
        <p className="mt-4 text-slate-300">
          Run a scan to see the calculated risk score, flagged reasons, and URL reputation details.
        </p>
      </div>
    );
  }

  const { apiSourceResult, reasons, riskLevel, riskScore } = result;
  const isPending = apiSourceResult?.status === 'pending';

  return (
    <div className="panel space-y-6 p-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.25em] text-slate-400">Risk Score</p>
          <p className="mt-3 font-display text-6xl font-bold text-white">{riskScore}</p>
        </div>
        <div className={`badge ${isPending ? 'border-sky-400/30 bg-sky-500/10 text-sky-200' : riskTone(riskLevel)}`}>
          {isPending ? 'Reputation Pending' : `${riskLevel} Risk`}
        </div>
      </div>

      <div>
        <p className="text-sm uppercase tracking-[0.25em] text-slate-400">Reasons</p>
        <div className="mt-4 flex flex-wrap gap-3">
          {reasons.length ? (
            reasons.map((reason) => (
              <span key={reason} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-100">
                {reason}
              </span>
            ))
          ) : (
            <span className="text-slate-300">No suspicious indicators detected.</span>
          )}
        </div>
      </div>

      <div className="rounded-3xl border border-white/10 bg-slate-950/50 p-5">
        <p className="text-sm uppercase tracking-[0.25em] text-slate-400">API Source Result</p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Source</p>
            <p className="mt-2 font-semibold text-white">{apiSourceResult?.source || 'Unavailable'}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Status</p>
            <p className="mt-2 font-semibold text-white">{apiSourceResult?.status || 'Unknown'}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">API Risk Score</p>
            <p className="mt-2 font-semibold text-white">
              {typeof apiSourceResult?.riskScore === 'number' ? apiSourceResult.riskScore : 'N/A'}
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Fallback Reason</p>
            <p className="mt-2 text-sm text-slate-300">
              {apiSourceResult?.reason || 'Live score used in final calculation'}
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Analysis ID</p>
            <p className="mt-2 break-all text-sm text-slate-300">{apiSourceResult?.analysisId || 'N/A'}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Next Poll</p>
            <p className="mt-2 text-sm text-slate-300">
              {apiSourceResult?.pollAfterMs ? `${apiSourceResult.pollAfterMs} ms` : 'Not scheduled'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DetectionResult;
