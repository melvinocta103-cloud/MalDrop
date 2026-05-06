

export const formatCurrency = (amount) => {
  const n = Number(amount);
  if (!Number.isFinite(n)) return 'SSP—';
  return 'SSP\u202f' + n.toLocaleString('en-SS');
};
