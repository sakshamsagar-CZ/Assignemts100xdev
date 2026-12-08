function calculateTotalSpentByCategory(transactions) {
  const totals = new Map();
  for (const transaction of transactions || []) {
    if (!transaction || typeof transaction.category !== 'string' || !Number.isFinite(Number(transaction.price))) continue;
    totals.set(transaction.category, (totals.get(transaction.category) || 0) + Number(transaction.price));
  }
  return [...totals].map(([category, totalSpent]) => ({ category, totalSpent }));
}
module.exports = calculateTotalSpentByCategory;
