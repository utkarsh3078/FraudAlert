export const riskTone = (level) => {
  if (level === 'High') {
    return 'text-rose-300 border-rose-400/30 bg-rose-500/10';
  }

  if (level === 'Medium') {
    return 'text-amber-200 border-amber-400/30 bg-amber-500/10';
  }

  return 'text-mint border-emerald-400/30 bg-emerald-500/10';
};

export const formatNumber = (value) => new Intl.NumberFormat().format(value || 0);
