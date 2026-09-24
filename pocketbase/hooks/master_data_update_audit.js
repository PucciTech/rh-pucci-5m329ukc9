onRecordUpdateRequest(
  (e) => {
    const auth = e.auth
    if (auth) {
      e.record.set('last_write_actor', auth.id)
      e.record.set('last_write_fields', 'master_record')
    }
    return e.next()
  },
  'departments',
  'employees',
  'tomadores',
  'projects',
  'contracts',
)
