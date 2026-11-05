migrate(
  (app) => {
    const read =
      "@request.auth.id != '' && (@request.auth.role = 'champion' || @request.auth.role = 'analyst' || @request.auth.role = 'finance')"
    const write =
      "@request.auth.id != '' && (@request.auth.role = 'champion' || @request.auth.role = 'analyst')"
    const deleteChampion = "@request.auth.id != '' && @request.auth.role = 'champion'"

    const employeesCollection = app.findCollectionByNameOrId('employees')
    const projectsCollection = app.findCollectionByNameOrId('projects')

    const allocations = new Collection({
      name: 'allocations',
      type: 'base',
      listRule: read,
      viewRule: read,
      createRule: write,
      updateRule: write,
      deleteRule: deleteChampion,
      fields: [
        { name: 'competency', type: 'text', required: true, max: 7 },
        {
          name: 'employee_id',
          type: 'relation',
          required: true,
          maxSelect: 1,
          collectionId: employeesCollection.id,
        },
        {
          name: 'project_id',
          type: 'relation',
          required: true,
          maxSelect: 1,
          collectionId: projectsCollection.id,
        },
        { name: 'days', type: 'number', required: true },
        {
          name: 'source',
          type: 'select',
          required: true,
          values: ['flipchart_import', 'manual', 'synthetic'],
          maxSelect: 1,
        },
        { name: 'import_batch', type: 'text', max: 40 },
        { name: 'last_write_actor', type: 'text', hidden: true, max: 15 },
        { name: 'last_write_fields', type: 'text', hidden: true, max: 255 },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: [
        'CREATE UNIQUE INDEX idx_allocations_competency_employee_project ON allocations (competency, employee_id, project_id)',
      ],
    })
    app.save(allocations)
  },
  (app) => {
    app.delete(app.findCollectionByNameOrId('allocations'))
  },
)
