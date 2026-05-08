const StatCard = ({ label, value, accent }) => (
  <div className="panel p-5">
    <p className="text-sm uppercase tracking-[0.25em] text-slate-400">{label}</p>
    <p className={`mt-4 font-display text-4xl font-bold ${accent}`}>{value}</p>
  </div>
);

export default StatCard;
