const escapeRegex = (value) => {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

const isSafeHttpUrl = (value) => {
  if (!value || typeof value !== 'string') return true;
  const trimmed = value.trim();
  if (!trimmed) return true;
  return /^https?:\/\/.+/i.test(trimmed);
};

module.exports = { escapeRegex, isSafeHttpUrl };
