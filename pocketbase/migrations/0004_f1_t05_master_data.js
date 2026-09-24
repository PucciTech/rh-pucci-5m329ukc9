migrate(
  (app) => {
    const masterRead =
      "@request.auth.id != '' && (@request.auth.role = 'champion' || @request.auth.role = 'analyst' || @request.auth.role = 'finance')"
    const masterWrite =
      "@request.auth.id != '' && (@request.auth.role = 'champion' || @request.auth.role = 'analyst')"
    const masterDelete = "@request.auth.id != '' && @request.auth.role = 'champion'"

    const departments = new Collection({
      name: 'departments',
      type: 'base',
      listRule: masterRead,
      viewRule: masterRead,
      createRule: masterWrite,
      updateRule: masterWrite,
      deleteRule: masterDelete,
      fields: [
        { name: 'name', type: 'text', required: true, max: 120 },
        { name: 'code', type: 'text', required: true, max: 32 },
        { name: 'description', type: 'text', max: 500 },
        { name: 'color', type: 'text', max: 20 },
        { name: 'last_write_actor', type: 'text', hidden: true, max: 15 },
        { name: 'last_write_fields', type: 'text', hidden: true, max: 255 },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ['CREATE UNIQUE INDEX idx_departments_code ON departments (code)'],
    })
    app.save(departments)

    const tomadores = new Collection({
      name: 'tomadores',
      type: 'base',
      listRule: masterRead,
      viewRule: masterRead,
      createRule: masterWrite,
      updateRule: masterWrite,
      deleteRule: masterDelete,
      fields: [
        { name: 'legal_name', type: 'text', required: true, max: 160 },
        { name: 'trade_name', type: 'text', max: 160 },
        { name: 'cnpj', type: 'text', required: true, max: 40 },
        {
          name: 'status',
          type: 'select',
          required: true,
          values: ['active', 'inactive'],
          maxSelect: 1,
        },
        { name: 'last_write_actor', type: 'text', hidden: true, max: 15 },
        { name: 'last_write_fields', type: 'text', hidden: true, max: 255 },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ['CREATE UNIQUE INDEX idx_tomadores_cnpj ON tomadores (cnpj)'],
    })
    app.save(tomadores)

    const projects = new Collection({
      name: 'projects',
      type: 'base',
      listRule: masterRead,
      viewRule: masterRead,
      createRule: masterWrite,
      updateRule: masterWrite,
      deleteRule: masterDelete,
      fields: [
        { name: 'name', type: 'text', required: true, max: 160 },
        { name: 'code', type: 'text', required: true, max: 40 },
        {
          name: 'kind',
          type: 'select',
          required: true,
          values: ['project', 'work'],
          maxSelect: 1,
        },
        {
          name: 'status',
          type: 'select',
          required: true,
          values: ['active', 'inactive', 'closed'],
          maxSelect: 1,
        },
        { name: 'description', type: 'text', max: 500 },
        { name: 'start_date', type: 'date' },
        { name: 'end_date', type: 'date' },
        { name: 'last_write_actor', type: 'text', hidden: true, max: 15 },
        { name: 'last_write_fields', type: 'text', hidden: true, max: 255 },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ['CREATE UNIQUE INDEX idx_projects_code ON projects (code)'],
    })
    app.save(projects)

    const employees = new Collection({
      name: 'employees',
      type: 'base',
      listRule: masterRead,
      viewRule: masterRead,
      createRule: masterWrite,
      updateRule: masterWrite,
      deleteRule: masterDelete,
      fields: [
        { name: 'name', type: 'text', required: true, max: 160 },
        { name: 'email', type: 'email', required: true },
        { name: 'role_title', type: 'text', required: true, max: 120 },
        {
          name: 'status',
          type: 'select',
          required: true,
          values: ['active', 'inactive', 'on_leave'],
          maxSelect: 1,
        },
        { name: 'admission_date', type: 'date', required: true },
        { name: 'last_write_actor', type: 'text', hidden: true, max: 15 },
        { name: 'last_write_fields', type: 'text', hidden: true, max: 255 },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: [
        'CREATE UNIQUE INDEX idx_employees_email ON employees (email)',
        'CREATE INDEX idx_employees_status ON employees (status)',
      ],
    })
    app.save(employees)

    const contracts = new Collection({
      name: 'contracts',
      type: 'base',
      listRule: masterRead,
      viewRule: masterRead,
      createRule: masterWrite,
      updateRule: masterWrite,
      deleteRule: masterDelete,
      fields: [
        { name: 'contract_number', type: 'text', required: true, max: 80 },
        {
          name: 'status',
          type: 'select',
          required: true,
          values: ['draft', 'active', 'closed'],
          maxSelect: 1,
        },
        { name: 'start_date', type: 'date' },
        { name: 'end_date', type: 'date' },
        { name: 'notes', type: 'text', max: 500 },
        { name: 'last_write_actor', type: 'text', hidden: true, max: 15 },
        { name: 'last_write_fields', type: 'text', hidden: true, max: 255 },
        { name: 'created', type: 'autodate', onCreate: true, onUpdate: false },
        { name: 'updated', type: 'autodate', onCreate: true, onUpdate: true },
      ],
      indexes: ['CREATE UNIQUE INDEX idx_contracts_number ON contracts (contract_number)'],
    })
    app.save(contracts)
  },
  (app) => {
    app.delete(app.findCollectionByNameOrId('contracts'))
    app.delete(app.findCollectionByNameOrId('employees'))
    app.delete(app.findCollectionByNameOrId('projects'))
    app.delete(app.findCollectionByNameOrId('tomadores'))
    app.delete(app.findCollectionByNameOrId('departments'))
  },
)
