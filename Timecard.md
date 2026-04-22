
```dataviewjs
function countWeekdays(start, end, allTasks) {
  let count = 0;
  let current = start;
  const today = dv.date('today');
  const effectiveEnd = end > today ? today : end;
  const todayHours = allTasks
    .filter(t => t.date.toFormat('yyyy-MM-dd') === today.toFormat('yyyy-MM-dd'))
    .reduce((sum, t) => sum + t.hours, 0);
  const effectiveEndAdjusted = (effectiveEnd.toFormat('yyyy-MM-dd') === today.toFormat('yyyy-MM-dd') && todayHours === 0)
    ? today.minus({ days: 1 })
    : effectiveEnd;
  while (current <= effectiveEndAdjusted) {
    const dow = current.weekday; // 1=Mon, 7=Sun in Luxon
    if (dow <= 5) count++;
    current = current.plus({ days: 1 });
  }
  return count;
}

function getPayPeriod(date) {
  const day = date.day;
  const year = date.year;
  const month = date.month;
  if (day <= 15) {
    return { start: dv.date(`${year}-${String(month).padStart(2,'0')}-01`), end: dv.date(`${year}-${String(month).padStart(2,'0')}-15`) };
  } else {
    const lastDay = new Date(year, month, 0).getDate();
    return { start: dv.date(`${year}-${String(month).padStart(2,'0')}-16`), end: dv.date(`${year}-${String(month).padStart(2,'0')}-${lastDay}`) };
  }
}

function getPreviousPayPeriod(current) {
  const start = current.start;
  if (start.day === 1) {
    const prevMonth = start.minus({ months: 1 });
    const lastDay = new Date(prevMonth.year, prevMonth.month, 0).getDate();
    return { start: dv.date(`${prevMonth.year}-${String(prevMonth.month).padStart(2,'0')}-16`), end: dv.date(`${prevMonth.year}-${String(prevMonth.month).padStart(2,'0')}-${lastDay}`) };
  } else {
    return { start: dv.date(`${start.year}-${String(start.month).padStart(2,'0')}-01`), end: dv.date(`${start.year}-${String(start.month).padStart(2,'0')}-15`) };
  }
}

function renderPeriod(label, period) {
  const pages = dv.pages('"daily-notes"')
    .where(p => p.file.day >= period.start && p.file.day <= period.end)
    .sort(p => p.file.day, 'asc');

  const allTasks = [...pages].flatMap(p =>
    [...p.file.lists]
      .filter(t => t.time && t.proj)
      .map(t => ({ date: p.file.day, proj: t.proj, hours: t.time.as('hours'), text: t.text }))
  );

  const dates = [...new Set(allTasks.map(t => t.date.toFormat('MM-dd')))];
  const projects = [...new Set(allTasks.map(t => t.proj))];

  const periodTotal = allTasks.reduce((sum, t) => sum + t.hours, 0);
  const expectedHours = countWeekdays(period.start, period.end, allTasks) * 8;
  const diff = periodTotal - expectedHours;
  const diffStr = diff >= 0 ? `+${diff}h` : `${diff}h`;

  dv.paragraph(`## ${label} (${period.start.toFormat('MMM d')} – ${period.end.toFormat('MMM d')}) — ${periodTotal}h / ${expectedHours}h (${diffStr})`);

  // Build table
  const headers = ['Project', ...dates, 'Total'];
  const rows = projects.map(project => {
    const cells = dates.map(date => {
      const total = allTasks
        .filter(t => t.proj === project && t.date.toFormat('MM-dd') === date)
        .reduce((sum, t) => sum + t.hours, 0);
      return total > 0 ? `${total}h` : '';
    });
    const projectTotal = allTasks
      .filter(t => t.proj === project)
      .reduce((sum, t) => sum + t.hours, 0);
    return [project, ...cells, `**${projectTotal}h**`];
  });

  // Daily totals row
  const dailyTotals = dates.map(date =>
    `**${allTasks.filter(t => t.date.toFormat('MM-dd') === date).reduce((sum, t) => sum + t.hours, 0)}h**`
  );
  rows.push(['**Total**', ...dailyTotals, `**${periodTotal}h**`]);

  dv.table(headers, rows);

  // Breakdown by date then project
  dates.forEach(date => {
    const page = [...pages].find(p => p.file.day.toFormat('MM-dd') === date);
    dv.paragraph(`### [[${page.file.name}|${date}]]`);
    projects.forEach(project => {
      const tasks = allTasks.filter(t => t.date.toFormat('MM-dd') === date && t.proj === project);
      if (tasks.length === 0) return;
      const projectTotal = tasks.reduce((sum, t) => sum + t.hours, 0);
      const cleanTasks = tasks.map(t => ({
        ...t,
        text: t.text.replace(/\[[\w:]+::.*?\]/g, '').trim()
      }));
      dv.paragraph(`**${project} (${projectTotal}h)**`);
      dv.list(cleanTasks.map(t => `${t.hours}h — ${t.text}`));
    });
  });
}

const today = dv.date('today');
const current = getPayPeriod(today);
const previous = getPreviousPayPeriod(current);

renderPeriod('Current Pay Period', current);
renderPeriod('Previous Pay Period', previous);
```
