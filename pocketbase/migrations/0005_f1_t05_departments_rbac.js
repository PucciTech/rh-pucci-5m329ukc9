migrate(
  (app) => {
    const departments = app.findCollectionByNameOrId('departments')
    departments.listRule =
      "@request.auth.id != '' && (@request.auth.role = 'champion' || @request.auth.role = 'analyst' || @request.auth.role = 'finance')"
    departments.viewRule =
      "@request.auth.id != '' && (@request.auth.role = 'champion' || @request.auth.role = 'analyst' || @request.auth.role = 'finance')"
    departments.createRule =
      "@request.auth.id != '' && (@request.auth.role = 'champion' || @request.auth.role = 'analyst')"
    departments.updateRule =
      "@request.auth.id != '' && (@request.auth.role = 'champion' || @request.auth.role = 'analyst')"
    departments.deleteRule = "@request.auth.id != '' && @request.auth.role = 'champion'"
    app.save(departments)
  },
  (app) => {
    const departments = app.findCollectionByNameOrId('departments')
    departments.listRule = null
    departments.viewRule = null
    departments.createRule = null
    departments.updateRule = null
    departments.deleteRule = null
    app.save(departments)
  },
)
