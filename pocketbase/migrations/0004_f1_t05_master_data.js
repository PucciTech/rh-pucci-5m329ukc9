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

    const tomadoresId = app.findCollectionByNameOrId('tomadores').id
    const departmentsId = app.findCollectionByNameOrId('departments').id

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
        {
          name: 'tomador_id',
          type: 'relation',
          required: true,
          collectionId: tomadoresId,
          cascadeDelete: false,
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
      indexes: [
        'CREATE UNIQUE INDEX idx_projects_code ON projects (code)',
        'CREATE INDEX idx_projects_tomador ON projects (tomador_id)',
      ],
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
          name: 'department_id',
          type: 'relation',
          required: true,
          collectionId: departmentsId,
          cascadeDelete: false,
          maxSelect: 1,
        },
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
        'CREATE INDEX idx_employees_department ON employees (department_id)',
        'CREATE INDEX idx_employees_status ON employees (status)',
      ],
    })
    app.save(employees)

    const projectsId = app.findCollectionByNameOrId('projects').id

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
          name: 'project_id',
          type: 'relation',
          required: true,
          collectionId: projectsId,
          cascadeDelete: false,
          maxSelect: 1,
        },
        {
          name: 'tomador_id',
          type: 'relation',
          required: true,
          collectionId: tomadoresId,
          cascadeDelete: false,
          maxSelect: 1,
        },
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
      indexes: [
        'CREATE UNIQUE INDEX idx_contracts_number ON contracts (contract_number)',
        'CREATE INDEX idx_contracts_project ON contracts (project_id)',
        'CREATE INDEX idx_contracts_tomador ON contracts (tomador_id)',
      ],
    })
    app.save(contracts)

    const departmentRecords = [
      [
        'Departamento Sintético de Operações',
        'SYN-OPS',
        'Operações usadas somente para homologação.',
        '#059669',
      ],
      [
        'Departamento Sintético de RH',
        'SYN-RH',
        'Cadastro fictício para validação do fluxo.',
        '#2563eb',
      ],
      [
        'Departamento Sintético de Projetos',
        'SYN-PRJ',
        'Estrutura fictícia de projetos ambientais.',
        '#7c3aed',
      ],
    ]
    for (let i = 0; i < departmentRecords.length; i += 1) {
      try {
        app.findFirstRecordByData('departments', 'code', departmentRecords[i][1])
      } catch (_) {
        const record = new Record(departments)
        record.set('name', departmentRecords[i][0])
        record.set('code', departmentRecords[i][1])
        record.set('description', departmentRecords[i][2])
        record.set('color', departmentRecords[i][3])
        app.save(record)
      }
    }

    let tomador
    try {
      tomador = app.findFirstRecordByData('tomadores', 'cnpj', 'CNPJ-SINTETICO-01')
    } catch (_) {
      tomador = new Record(tomadores)
      tomador.set('legal_name', 'Tomador Sintético de Homologação 01')
      tomador.set('trade_name', 'Tomador Sintético 01')
      tomador.set('cnpj', 'CNPJ-SINTETICO-01')
      tomador.set('status', 'active')
      app.save(tomador)
    }

    const projectRecords = [
      {
        name: 'Projeto Sintético de Recuperação de APP',
        code: 'SYN-PRJ-001',
        kind: 'project',
        description: 'Fixture sintética para validação de cadastro e rateio futuro.',
      },
      {
        name: 'Obra Sintética de Compostagem',
        code: 'SYN-WRK-001',
        kind: 'work',
        description: 'Fixture sintética para validação de obra e tomador.',
      },
    ]
    const projectRecordsByCode = {}
    for (let i = 0; i < projectRecords.length; i += 1) {
      const item = projectRecords[i]
      try {
        projectRecordsByCode[item.code] = app.findFirstRecordByData('projects', 'code', item.code)
      } catch (_) {
        const record = new Record(projects)
        record.set('name', item.name)
        record.set('code', item.code)
        record.set('kind', item.kind)
        record.set('status', 'active')
        record.set('tomador_id', tomador.id)
        record.set('description', item.description)
        record.set('start_date', '2026-01-01 00:00:00.000Z')
        app.save(record)
        projectRecordsByCode[item.code] = record
      }
    }

    const operationsDepartment = app.findFirstRecordByData('departments', 'code', 'SYN-OPS')
    const rhDepartment = app.findFirstRecordByData('departments', 'code', 'SYN-RH')
    const employeeRecords = [
      {
        name: 'Colaborador Sintético 01',
        email: 'colaborador01@example.test',
        role_title: 'Analista Ambiental Sintético',
        department_id: operationsDepartment.id,
        admission_date: '2026-01-10 00:00:00.000Z',
      },
      {
        name: 'Colaborador Sintético 02',
        email: 'colaborador02@example.test',
        role_title: 'Analista de RH Sintético',
        department_id: rhDepartment.id,
        admission_date: '2026-02-10 00:00:00.000Z',
      },
      {
        name: 'Colaborador Sintético 03',
        email: 'colaborador03@example.test',
        role_title: 'Técnico de Projetos Sintético',
        department_id: operationsDepartment.id,
        admission_date: '2026-03-10 00:00:00.000Z',
      },
    ]
    for (let i = 0; i < employeeRecords.length; i += 1) {
      const item = employeeRecords[i]
      try {
        app.findFirstRecordByData('employees', 'email', item.email)
      } catch (_) {
        const record = new Record(employees)
        record.set('name', item.name)
        record.set('email', item.email)
        record.set('role_title', item.role_title)
        record.set('department_id', item.department_id)
        record.set('status', 'active')
        record.set('admission_date', item.admission_date)
        app.save(record)
      }
    }

    try {
      app.findFirstRecordByData('contracts', 'contract_number', 'CONTRATO-SINTETICO-001')
    } catch (_) {
      const record = new Record(contracts)
      record.set('contract_number', 'CONTRATO-SINTETICO-001')
      record.set('project_id', projectRecordsByCode['SYN-PRJ-001'].id)
      record.set('tomador_id', tomador.id)
      record.set('status', 'active')
      record.set('start_date', '2026-01-01 00:00:00.000Z')
      record.set('notes', 'Contrato fictício para homologação do cadastro mestre.')
      app.save(record)
    }
  },
  (app) => {
    app.delete(app.findCollectionByNameOrId('contracts'))
    app.delete(app.findCollectionByNameOrId('employees'))
    app.delete(app.findCollectionByNameOrId('projects'))
    app.delete(app.findCollectionByNameOrId('tomadores'))
    app.delete(app.findCollectionByNameOrId('departments'))
  },
)
