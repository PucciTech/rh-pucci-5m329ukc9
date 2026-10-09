migrate(
  (app) => {
    const projects = app.findCollectionByNameOrId('projects')
    projects.createRule =
      "@request.auth.id != '' && (@request.auth.role = 'champion' || @request.auth.role = 'analyst')"
    projects.updateRule =
      "@request.auth.id != '' && (@request.auth.role = 'champion' || @request.auth.role = 'analyst')"
    projects.deleteRule = "@request.auth.id != '' && @request.auth.role = 'champion'"
    app.save(projects)
  },
  (app) => {
    const projects = app.findCollectionByNameOrId('projects')
    projects.createRule =
      "@request.auth.id != '' && (@request.auth.role = 'champion' || @request.auth.role = 'analyst' || @request.auth.role = 'finance')"
    projects.updateRule =
      "@request.auth.id != '' && (@request.auth.role = 'champion' || @request.auth.role = 'analyst' || @request.auth.role = 'finance')"
    projects.deleteRule = "@request.auth.id != '' && @request.auth.role = 'champion'"
    app.save(projects)
  },
)
