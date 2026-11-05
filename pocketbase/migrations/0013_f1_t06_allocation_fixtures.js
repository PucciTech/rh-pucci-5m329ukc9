migrate(
  (app) => {
    const tomador = app.findFirstRecordByData('tomadores', 'cnpj', 'CNPJ-SINTETICO-01')

    let project = null
    try {
      project = app.findFirstRecordByData('projects', 'code', 'SYN-PRJ-002')
    } catch (_) {
      project = new Record(app.findCollectionByNameOrId('projects'))
      project.set('name', 'Projeto Sintético de Compostagem 02')
      project.set('code', 'SYN-PRJ-002')
      project.set('kind', 'project')
      project.set('status', 'active')
      project.set('tomador_id', tomador.id)
      project.set('description', 'Fixture fictícia para o rateio de três projetos.')
      project.set('start_date', '2026-01-01 00:00:00.000Z')
      app.save(project)
    }

    const allocations = app.findCollectionByNameOrId('allocations')

    const rows = [
      { name: 'Colaborador Sintético 01', code: 'SYN-PRJ-001', days: 25 },
      { name: 'Colaborador Sintético 01', code: 'SYN-WRK-001', days: 5 },
      { name: 'Colaborador Sintético 02', code: 'SYN-PRJ-001', days: 24 },
      { name: 'Colaborador Sintético 02', code: 'SYN-WRK-001', days: 4 },
      { name: 'Colaborador Sintético 03', code: 'SYN-PRJ-001', days: 18.3333333 },
      { name: 'Colaborador Sintético 03', code: 'SYN-WRK-001', days: 8.3333333 },
      { name: 'Colaborador Sintético 03', code: 'SYN-PRJ-002', days: 3.3333333 },
    ]

    for (const row of rows) {
      const employee = app.findFirstRecordByData('employees', 'name', row.name)
      const target = app.findFirstRecordByData('projects', 'code', row.code)
      const record = new Record(allocations)
      record.set('competency', '2099-01')
      record.set('employee_id', employee.id)
      record.set('project_id', target.id)
      record.set('days', row.days)
      record.set('source', 'synthetic')
      record.set('import_batch', 'SYN-ALOC-2099-01')
      app.save(record)
    }
  },
  (app) => {
    const records = app.findRecordsByFilter('allocations', "competency = '2099-01'", '', 0, 0)
    for (const record of records) {
      app.delete(record)
    }
    try {
      app.delete(app.findFirstRecordByData('projects', 'code', 'SYN-PRJ-002'))
    } catch (_) {}
  },
)
