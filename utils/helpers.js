export const formatCurrency = (amount) => {
  return `₹${amount.toLocaleString('en-IN')}`;
};

export const getMonthlyEquivalent = (price, cycle) => {
  if (cycle === 'yearly') return Math.round(price / 12);
  return price;
};

export const getTotalMonthly = (subscriptions) => {
  return subscriptions.reduce((total, sub) => {
    return total + getMonthlyEquivalent(sub.price, sub.cycle);
  }, 0);
};

export const getTotalYearly = (subscriptions) => {
  return subscriptions.reduce((total, sub) => {
    if (sub.cycle === 'yearly') return total + sub.price;
    return total + sub.price * 12;
  }, 0);
};

export const getDaysUntilBilling = (dateStr) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const billing = new Date(dateStr);
  billing.setHours(0, 0, 0, 0);
  const diff = Math.ceil((billing - today) / (1000 * 60 * 60 * 24));
  return diff;
};

export const formatBillingDate = (dateStr) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const getBillingAlert = (subscriptions) => {
  const upcoming = subscriptions
    .filter((sub) => {
      const days = getDaysUntilBilling(sub.nextBilling);
      return days >= 0 && days <= 3;
    })
    .sort((a, b) => getDaysUntilBilling(a.nextBilling) - getDaysUntilBilling(b.nextBilling));

  if (upcoming.length === 0) return null;

  const first = upcoming[0];
  const days = getDaysUntilBilling(first.nextBilling);

  if (days === 0) return { sub: first, message: `${first.name} renews today!`, urgency: 'high' };
  if (days === 1) return { sub: first, message: `${first.name} renews tomorrow`, urgency: 'medium' };
  return { sub: first, message: `${first.name} renews in ${days} days`, urgency: 'low' };
};

export const getCategorySpend = (subscriptions) => {
  const map = {};
  subscriptions.forEach((sub) => {
    const monthly = getMonthlyEquivalent(sub.price, sub.cycle);
    map[sub.category] = (map[sub.category] || 0) + monthly;
  });
  return Object.entries(map)
    .map(([cat, amount]) => ({ category: cat, amount }))
    .sort((a, b) => b.amount - a.amount);
};

export const generateId = () => {
  return Date.now().toString() + Math.random().toString(36).substr(2, 5);
};
