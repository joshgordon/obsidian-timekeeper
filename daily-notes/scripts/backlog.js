if (dv.current().file.name == "template" || dv.current().file.day.toFormat('yyyy-MM-dd') === dv.date('today').toFormat('yyyy-MM-dd')) {
  dv.paragraph("# Backlog")
  dv.taskList(dv.page("Backlog").file.tasks.where(t => !t.completed && t.section.subpath === "Short Backlog"), false)
}
