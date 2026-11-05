routerAdd(
  'POST',
  '/backend/v1/allocation/import',
  (e) => {
    const auth = e.auth
    if (!auth || (auth.getString('role') !== 'champion' && auth.getString('role') !== 'analyst')) {
      return e.forbiddenError('Somente champion ou analista pode importar a alocação.')
    }

    const payload = e.requestInfo().body || {}
    const competency = String(payload.competency || '')
    const confirm = payload.confirm === true

    if (!/^\d{4}-\d{2}$/.test(competency)) {
      return e.badRequestError('Informe a competência no formato AAAA-MM.')
    }

    const year = parseInt(competency.slice(0, 4), 10)
    const month = parseInt(competency.slice(5, 7), 10)
    if (month < 1 || month > 12) {
      return e.badRequestError('Mês inválido na competência.')
    }

    const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate()
    const startDate = competency + '-01'
    const endDate = competency + '-' + String(lastDay).padStart(2, '0')
    const periodDays =
      Math.floor(
        (new Date(endDate + 'T00:00:00Z').getTime() -
          new Date(startDate + 'T00:00:00Z').getTime()) /
          86400000,
      ) + 1

    if (periodDays > 31) {
      return e.badRequestError('A consulta ao Flipchart está limitada a 31 dias.')
    }

    const token = $secrets.get('FLIPCHART_PARCEIRO_API_KEY')
    if (!token) {
      return e.json(503, {
        code: 'flipchart_not_configured',
        message: 'A credencial read-only do Flipchart não está configurada.',
      })
    }

    let upstream
    try {
      upstream = $http.send({
        url:
          'https://dashluisa.netlify.app/.netlify/functions/flipchart-consulta-externa' +
          '?dataInicio=' +
          encodeURIComponent(startDate) +
          '&dataFim=' +
          encodeURIComponent(endDate),
        method: 'GET',
        headers: { Authorization: 'Bearer ' + token.trim() },
        timeout: 60,
      })
    } catch (error) {
      $app.logger().error('Allocation import: flipchart transport failed', 'error', String(error))
      return e.json(502, {
        code: 'flipchart_unreachable',
        message: 'Não foi possível alcançar o Flipchart.',
      })
    }

    if (upstream.statusCode < 200 || upstream.statusCode >= 300) {
      const code =
        upstream.statusCode === 401 || upstream.statusCode === 403
          ? 'flipchart_auth_failed'
          : upstream.statusCode === 429
            ? 'flipchart_rate_limited'
            : 'flipchart_upstream_error'
      $app.logger().warn('Allocation import: flipchart rejected', 'status', upstream.statusCode)
      return e.json(502, {
        code: code,
        message:
          code === 'flipchart_auth_failed'
            ? 'O Flipchart recusou a credencial configurada.'
            : code === 'flipchart_rate_limited'
              ? 'O Flipchart limitou esta consulta. Tente novamente mais tarde.'
              : 'O Flipchart recusou a consulta read-only.',
      })
    }

    const response = upstream.json
    if (!response || typeof response !== 'object' || !Array.isArray(response.data)) {
      return e.json(502, {
        code: 'flipchart_invalid_response',
        message: 'O Flipchart respondeu em formato diferente do documentado.',
      })
    }

    const rows = response.data
    const normalize = (value) =>
      String(value || '')
        .trim()
        .toLowerCase()
        .replace(/\s+/g, ' ')

    const dayMap = {}
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i]
      const person = normalize(row.pessoa)
      const date = String(row.data || '').slice(0, 10)
      const project = normalize(row.projeto)
      if (!person || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !project) {
        return e.badRequestError(
          'Linha inválida no retorno do Flipchart (pessoa, data ou projeto ausentes). Importação cancelada; nada foi gravado.',
        )
      }
      const key = person + '|' + date
      if (!dayMap[key]) {
        dayMap[key] = { person: person, date: date, projects: {} }
      }
      dayMap[key].projects[project] = true
    }

    const perPerson = {}
    const keys = Object.keys(dayMap)
    for (let i = 0; i < keys.length; i++) {
      const entry = dayMap[keys[i]]
      if (!perPerson[entry.person]) {
        perPerson[entry.person] = []
      }
      perPerson[entry.person].push(entry)
    }

    const employees = $app.findRecordsByFilter('employees', "status = 'active'", '', 0, 0)
    const nameToEmployee = {}
    for (let i = 0; i < employees.length; i++) {
      nameToEmployee[normalize(employees[i].getString('name'))] = employees[i]
    }

    const projectRecords = $app.findRecordsByFilter('projects', '', '', 0, 0)
    const nameToProject = {}
    for (let i = 0; i < projectRecords.length; i++) {
      nameToProject[normalize(projectRecords[i].getString('name'))] = projectRecords[i]
      nameToProject[normalize(projectRecords[i].getString('code'))] = projectRecords[i]
    }

    const unmatched = []
    const unmatchedProjects = []
    const consolidated = []
    const people = Object.keys(perPerson)
    const projectKeyToRecord = {}
    const resolveProject = (key) => {
      if (projectKeyToRecord[key]) return projectKeyToRecord[key]
      const record = nameToProject[key]
      if (record) projectKeyToRecord[key] = record
      return record
    }

    for (let i = 0; i < people.length; i++) {
      const person = people[i]
      const employee = nameToEmployee[person]
      if (!employee) {
        unmatched.push(person)
        continue
      }
      const days = perPerson[person]
      const projectTotals = {}
      for (let j = 0; j < days.length; j++) {
        const rawProjects = Object.keys(days[j].projects)
        const share = 1 / rawProjects.length
        for (let k = 0; k < rawProjects.length; k++) {
          const record = resolveProject(rawProjects[k])
          if (!record) {
            if (unmatchedProjects.indexOf(rawProjects[k]) === -1) {
              unmatchedProjects.push(rawProjects[k])
            }
            continue
          }
          const pid = record.getId()
          if (!projectTotals[pid]) {
            projectTotals[pid] = 0
          }
          projectTotals[pid] += share
        }
      }
      consolidated.push({ employee: employee, projectTotals: projectTotals })
    }

    const totalDays = {}
    for (let i = 0; i < consolidated.length; i++) {
      const item = consolidated[i]
      let sum = 0
      const totals = Object.keys(item.projectTotals)
      for (let j = 0; j < totals.length; j++) {
        sum += item.projectTotals[totals[j]]
      }
      totalDays[item.employee.getId()] = sum
    }

    const projectNames = {}
    for (let i = 0; i < projectRecords.length; i++) {
      projectNames[projectRecords[i].getId()] =
        projectRecords[i].getString('name') || projectRecords[i].getString('code')
    }

    const preview = {
      competency: competency,
      period: { start: startDate, end: endDate },
      sourceRows: rows.length,
      distinctDays: keys.length,
      employees: consolidated.map((item) => ({
        id: item.employee.getId(),
        name: item.employee.getString('name'),
        projects: item.projectTotals,
        totalDays: totalDays[item.employee.getId()],
      })),
      projectNames: projectNames,
      unmatchedProjects: unmatchedProjects,
      unmatched: unmatched,
      existing: $app.findRecordsByFilter(
        'allocations',
        'competency = "' + competency + '"',
        '',
        0,
        0,
      ).length,
    }

    if (!confirm) {
      return e.json(200, { stage: 'preview', preview: preview })
    }

    const batch =
      'IMP-' +
      new Date()
        .toISOString()
        .replace(/[^0-9]/g, '')
        .slice(0, 14)
    $app.runInTransaction((txApp) => {
      const existing = txApp.findRecordsByFilter(
        'allocations',
        'competency = "' + competency + '"',
        '',
        0,
        0,
      )
      for (let i = 0; i < existing.length; i++) {
        txApp.delete(existing[i])
      }
      for (let i = 0; i < consolidated.length; i++) {
        const item = consolidated[i]
        const projects = Object.keys(item.projectTotals)
        for (let j = 0; j < projects.length; j++) {
          const record = new Record(txApp.findCollectionByNameOrId('allocations'))
          record.set('competency', competency)
          record.set('employee_id', item.employee.getId())
          record.set('project_id', projects[j])
          record.set('days', item.projectTotals[projects[j]])
          record.set('source', 'flipchart_import')
          record.set('import_batch', batch)
          record.set('last_write_actor', auth.getId())
          record.set(
            'last_write_fields',
            'competency,employee_id,project_id,days,source,import_batch',
          )
          txApp.save(record)
        }
      }
    })

    return e.json(200, {
      stage: 'committed',
      importBatch: batch,
      summary: preview,
    })
  },
  $apis.requireAuth(),
)
