migrate(
  (app) => {
    const departmentsId = app.findCollectionByNameOrId('departments').id
    const tomadoresId = app.findCollectionByNameOrId('tomadores').id
    const projectsId = app.findCollectionByNameOrId('projects').id

    const employees = app.findCollectionByNameOrId('employees')
    if (!employees.fields.getByName('department_id')) {
      employees.fields.add(
        new RelationField({
          name: 'department_id',
          required: true,
          collectionId: departmentsId,
          cascadeDelete: false,
          maxSelect: 1,
        }),
      )
      app.save(employees)
    }

    const projects = app.findCollectionByNameOrId('projects')
    if (!projects.fields.getByName('tomador_id')) {
      projects.fields.add(
        new RelationField({
          name: 'tomador_id',
          required: true,
          collectionId: tomadoresId,
          cascadeDelete: false,
          maxSelect: 1,
        }),
      )
      app.save(projects)
    }

    const contracts = app.findCollectionByNameOrId('contracts')
    if (!contracts.fields.getByName('project_id')) {
      contracts.fields.add(
        new RelationField({
          name: 'project_id',
          required: true,
          collectionId: projectsId,
          cascadeDelete: false,
          maxSelect: 1,
        }),
      )
    }
    if (!contracts.fields.getByName('tomador_id')) {
      contracts.fields.add(
        new RelationField({
          name: 'tomador_id',
          required: true,
          collectionId: tomadoresId,
          cascadeDelete: false,
          maxSelect: 1,
        }),
      )
    }
    app.save(contracts)
  },
  (app) => {
    const contracts = app.findCollectionByNameOrId('contracts')
    if (contracts.fields.getByName('tomador_id')) {
      contracts.fields.removeByName('tomador_id')
    }
    if (contracts.fields.getByName('project_id')) {
      contracts.fields.removeByName('project_id')
    }
    app.save(contracts)

    const projects = app.findCollectionByNameOrId('projects')
    if (projects.fields.getByName('tomador_id')) {
      projects.fields.removeByName('tomador_id')
    }
    app.save(projects)

    const employees = app.findCollectionByNameOrId('employees')
    if (employees.fields.getByName('department_id')) {
      employees.fields.removeByName('department_id')
    }
    app.save(employees)
  },
)
