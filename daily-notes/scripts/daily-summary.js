const tasks = [...dv.current().file.lists].filter(t => t.time !== undefined);
const projects = [...new Set([...dv.current().file.lists].map(t => t.proj))];
const day_total = tasks.reduce((sum, t) => sum + t.time.as('hours'), 0);
projects.forEach((project) => {
	const project_tasks = tasks.filter(t => t.proj === project)
	const project_total = project_tasks.reduce((sum, t) => sum + t.time.as('hours'), 0)
  if (project === undefined) {
      project = "No project"
  }
	if (project_tasks.length > 0){
    dv.paragraph(`### ${project} (${project_total}h)`)
    const cleanTasks = project_tasks.map(t => ({ ...t, text: t.text.replace(/\[[\w:]+::.*?\]/g, '').trim() }));
    dv.list(cleanTasks.map(t => `${t.time.as('hours')}h — ${t.text}`));
  }
})
dv.paragraph(`**Day Total: ${day_total}h**`);
if (dv.current().file.day.toFormat('yyyy-MM-dd') === dv.date('today').toFormat('yyyy-MM-dd')) {
  const start_time = dv.current().start_time;
  if (start_time) {
    const [hours, minutes] = start_time.split(':').map(Number)
    const now = dv.luxon.DateTime.now();
    const start = now.set({hour: hours, minute: minutes, second: 0})
    const elapsed = Number(now.diff(start).as('hours')).toFixed(2)
    dv.paragraph(`⏱ Elapsed: ${elapsed}h`);
    const diff = Number(elapsed - day_total).toFixed(2);
    if (diff > 0.3) {
      dv.paragraph(`Unaccounted: ${diff}`)
    } else if (diff < -0.3) {
      dv.paragraph(`Overaccounted ${-diff}`)
    }
  }
}
