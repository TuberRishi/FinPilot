const PATTERNS = {
  currency: /(?:(?:₹|rs\.?|rupees?)\s*)?([\d,]+(?:\.\d+)?)(?:\s*(k|lakh|cr|m|b|l)\b)?/i,
};

function parseCurrency(str) {
  if (!str) return null;
  let numStr = str.replace(/[,₹a-z\s]/gi, '').trim();
  let multiplier = 1;
  if (str.toLowerCase().includes('k')) multiplier = 1000;
  if (str.toLowerCase().includes('lakh') || str.toLowerCase().includes('l')) multiplier = 100000;
  if (str.toLowerCase().includes('cr')) multiplier = 10000000;
  
  const num = parseFloat(numStr);
  return isNaN(num) ? null : num * multiplier;
}

const query = 'Calculate my EMI for a 2000000 loan';
const currMatch = query.match(PATTERNS.currency);
console.log('Match:', currMatch);
console.log('Parsed:', parseCurrency(currMatch[0]));
