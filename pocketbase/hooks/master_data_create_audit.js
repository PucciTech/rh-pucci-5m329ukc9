onRecordCreateRequest(
  (e) => {
    if (!e.auth) return e.unauthorizedError('Autenticação necessária.')
    e.record.set('last_write_actor', e.auth.id)
    const body = e.requestInfo().body || {}
    const fields = Object.keys(body).filter((field) => !field.startsWith('last_write_'))
    e.record.set('last_write_fields', fields.join(',').slice(0, 255) || 'record')
    return e.next()
  },
  'departments',
  'employees',
  'tomadores',
  'projects',
  'contracts',
)
