onRecordDeleteRequest(
  (e) => {
    if (!e.auth) return e.unauthorizedError('Autenticação necessária.')
    e.record.set('last_write_actor', e.auth.id)
    e.record.set('last_write_fields', 'record')
    return e.next()
  },
  'departments',
  'employees',
  'tomadores',
  'projects',
  'contracts',
)
