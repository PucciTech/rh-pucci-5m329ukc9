migrate(
  (app) => {
    const readMaster =
      "@request.auth.id != '' && (@request.auth.role = 'champion' || @request.auth.role = 'analyst' || @request.auth.role = 'finance')"
    const writePeople =
      "@request.auth.id != '' && (@request.auth.role = 'champion' || @request.auth.role = 'analyst')"
    const writeProjects =
      "@request.auth.id != '' && (@request.auth.role = 'champion' || @request.auth.role = 'analyst' || @request.auth.role = 'finance')"
    const writeFiscal =
      "@request.auth.id != '' && (@request.auth.role = 'champion' || @request.auth.role = 'analyst' || @request.auth.role = 'finance')"
    const deleteChampion = "@request.auth.id != '' && @request.auth.role = 'champion'"
    const deleteFiscal =
      "@request.auth.id != '' && (@request.auth.role = 'champion' || @request.auth.role = 'finance')"

    const departments = app.findCollectionByNameOrId('departments')
    if (!departments.fields.getByName('description')) {
      departments.fields.add(new TextField({ name: 'description', max: 500 }))
    }
    if (!departments.fields.getByName('color')) {
      departments.fields.add(new TextField({ name: 'color', max: 20 }))
    }
    if (!departments.fields.getByName('last_write_actor')) {
      departments.fields.add(new TextField({ name: 'last_write_actor', hidden: true, max: 15 }))
    }
    if (!departments.fields.getByName('last_write_fields')) {
      departments.fields.add(new TextField({ name: 'last_write_fields', hidden: true, max: 255 }))
    }
    app.save(departments)

    const employees = new Collection({
      name: 'employees',
      type: 'base',
      listRule: readMaster,
      viewRule: readMaster,
      createRule: writePeople,
      updateRule: writePeople,
      deleteRule: deleteChampion,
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
    })
    app.save(employees)

    const tomadores = new Collection({
      name: 'tomadores',
      type: 'base',
      listRule: readMaster,
      viewRule: readMaster,
      createRule: writeFiscal,
      updateRule: writeFiscal,
      deleteRule: deleteFiscal,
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
    })
    app.save(tomadores)

    const projects = new Collection({
      name: 'projects',
      type: 'base',
      listRule: readMaster,
      viewRule: readMaster,
      createRule: writeProjects,
      updateRule: writeProjects,
      deleteRule: deleteChampion,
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
    })
    app.save(projects)

    const contracts = new Collection({
      name: 'contracts',
      type: 'base',
      listRule: readMaster,
      viewRule: readMaster,
      createRule: writeFiscal,
      updateRule: writeFiscal,
      deleteRule: deleteFiscal,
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
    })
    app.save(contracts)
  },
  (app) => {
    app.delete(app.findCollectionByNameOrId('contracts'))
    app.delete(app.findCollectionByNameOrId('projects'))
    app.delete(app.findCollectionByNameOrId('tomadores'))
    app.delete(app.findCollectionByNameOrId('employees'))

    const departments = app.findCollectionByNameOrId('departments')
    if (departments.fields.getByName('description')) {
      departments.fields.removeByName('description')
    }
    if (departments.fields.getByName('color')) {
      departments.fields.removeByName('color')
    }
    if (departments.fields.getByName('last_write_actor')) {
      departments.fields.removeByName('last_write_actor')
    }
    if (departments.fields.getByName('last_write_fields')) {
      departments.fields.removeByName('last_write_fields')
    }
    app.save(departments)
  },
)
