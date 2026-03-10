function isValidMonth(month) {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(month);
}

function generateDatesInMonth(month) {
  if (!isValidMonth(month)) {
    throw new Error('Invalid month format. Expected YYYY-MM');
  }

  const [year, monthNumber] = month.split('-').map(Number);
  const firstDate = new Date(Date.UTC(year, monthNumber - 1, 1));
  const dates = [];

  for (let current = new Date(firstDate); current.getUTCMonth() === firstDate.getUTCMonth(); current.setUTCDate(current.getUTCDate() + 1)) {
    dates.push(current.toISOString().slice(0, 10));
  }

  return dates;
}

module.exports = {
  isValidMonth,
  generateDatesInMonth
};
