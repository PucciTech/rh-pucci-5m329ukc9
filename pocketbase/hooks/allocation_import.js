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
    const normalize = (value) => {
      let text = String(value || '').toLowerCase()
      text = text.replace(/[.,;:]+/g, ' ')
      text = text.replace(/[-\u2013\u2014_]+/g, ' ')
      text = text.replace(/\//g, ' ')
      const accents = 'áàâãäéèêëíìîïóòôõöúùûüçñ'
      const plain = 'aaaaaeeeeiiiiooooouuuucn'
      let out = ''
      for (let i = 0; i < text.length; i++) {
        const code = text.charCodeAt(i)
        if (
          code < 32 ||
          code === 127 ||
          code === 173 ||
          (code >= 8203 && code <= 8207) ||
          code === 65279
        ) {
          out += ' '
          continue
        }
        const idx = accents.indexOf(text[i])
        out += idx >= 0 ? plain[idx] : text[i]
      }
      text = out
      text = text.replace(/\s+/g, ' ')
      return text.trim()
    }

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
    const employeeCatalog = []
    for (let i = 0; i < employees.length; i++) {
      const normal = normalize(employees[i].getString('name'))
      nameToEmployee[normal] = employees[i]
      const parts = normal.split(' ').filter((part) => part.length >= 3)
      employeeCatalog.push({ record: employees[i], parts: parts })
    }
    const resolveEmployee = (personKey) => {
      if (nameToEmployee[personKey]) return nameToEmployee[personKey]
      const tokens = personKey.split(' ').filter((part) => part.length >= 3)
      if (tokens.length < 2) return null
      let match = null
      for (let i = 0; i < employeeCatalog.length; i++) {
        const candidate = employeeCatalog[i]
        const hits = tokens.filter((token) => candidate.parts.indexOf(token) !== -1).length
        if (hits >= 2) {
          if (match) return null
          match = candidate.record
        }
      }
      return match
    }

    const projectRecords = $app.findRecordsByFilter('projects', '', '', 0, 0)
    const projectCatalog = []
    for (let i = 0; i < projectRecords.length; i++) {
      projectCatalog.push({
        id: projectRecords[i].id,
        name: normalize(projectRecords[i].getString('name')),
        code: normalize(projectRecords[i].getString('code')),
      })
    }
    const nameToProject = {}
    for (let i = 0; i < projectCatalog.length; i++) {
      if (projectCatalog[i].name) nameToProject[projectCatalog[i].name] = projectCatalog[i]
      if (projectCatalog[i].code) nameToProject[projectCatalog[i].code] = projectCatalog[i]
    }
    const codeToProject = {}
    const projectById = {}
    for (let i = 0; i < projectCatalog.length; i++) {
      projectById[projectCatalog[i].id] = projectCatalog[i]
    }
    for (let i = 0; i < projectCatalog.length; i++) {
      const code = projectCatalog[i].code
      if (!code) continue
      codeToProject[code] = projectCatalog[i]
      const m = code.match(/^(?:p|proj|os|c[oó]d)?[-\s.]?(\d{2,6})$/)
      if (m && m[1]) codeToProject[m[1]] = projectCatalog[i]
    }
    const aliasToProject = {}
    const ambiguousAliases = {}
    for (let i = 0; i < projectRecords.length; i++) {
      const description = projectRecords[i].getString('description') || ''
      const parts = description.split(/[\n;]+/)
      for (let j = 0; j < parts.length; j++) {
        const alias = normalize(parts[j])
        if (!alias) continue
        if (nameToProject[alias]) continue
        if (aliasToProject[alias]) {
          if (aliasToProject[alias] !== projectRecords[i].id) {
            ambiguousAliases[alias] = true
            delete aliasToProject[alias]
          }
          continue
        }
        aliasToProject[alias] = projectRecords[i].id
      }
    }
    const extractCode = (label) => {
      const m = label.match(/(?:^|[\s\/])(?:projeto|proj|os|p)[-.\s]?(\d{2,6})(?=$|[\s\/,;])/)
      return m ? m[1] : ''
    }
    const resolveProject = (rawLabel) => {
      const label = normalize(rawLabel)
      if (!label) return null
      if (nameToProject[label]) return nameToProject[label]
      if (aliasToProject[label] && !ambiguousAliases[label]) {
        return projectById[aliasToProject[label]]
      }
      const code = extractCode(label)
      if (code && codeToProject[code]) return codeToProject[code]
      let match = null
      for (let i = 0; i < projectCatalog.length; i++) {
        const candidate = projectCatalog[i].name
        if (
          candidate &&
          candidate.length >= 4 &&
          (label.indexOf(candidate) !== -1 || candidate.indexOf(label) !== -1)
        ) {
          if (match && match.name !== candidate) return null
          match = projectCatalog[i]
        }
      }
      return match
    }

    const unmatched = []
    const unmatchedProjects = []
    const consolidated = []
    const people = Object.keys(perPerson)
    const resolvedProjects = {}

    for (let i = 0; i < people.length; i++) {
      const person = people[i]
      const employee = resolveEmployee(person)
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
          if (!resolvedProjects[rawProjects[k]]) {
            resolvedProjects[rawProjects[k]] = resolveProject(rawProjects[k])
          }
          const entry = resolvedProjects[rawProjects[k]]
          if (!entry) {
            if (unmatchedProjects.indexOf(rawProjects[k]) === -1) {
              unmatchedProjects.push(rawProjects[k])
            }
            continue
          }
          const pid = entry.id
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
      totalDays[item.employee.id] = sum
    }

    const projectNames = {}
    for (let i = 0; i < projectRecords.length; i++) {
      projectNames[projectRecords[i].id] =
        projectRecords[i].getString('name') || projectRecords[i].getString('code')
    }

    const preview = {
      competency: competency,
      period: { start: startDate, end: endDate },
      sourceRows: rows.length,
      distinctDays: keys.length,
      employees: consolidated.map((item) => ({
        id: item.employee.id,
        name: item.employee.getString('name'),
        projects: item.projectTotals,
        totalDays: totalDays[item.employee.id],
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
          record.set('employee_id', item.employee.id)
          record.set('project_id', projects[j])
          record.set('days', item.projectTotals[projects[j]])
          record.set('source', 'flipchart_import')
          record.set('import_batch', batch)
          record.set('last_write_actor', auth.id)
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
