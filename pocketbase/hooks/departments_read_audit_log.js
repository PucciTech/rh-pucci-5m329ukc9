onRecordsListRequest((e) => {
  const auth = e.auth
  if (auth) {
    const records = e.records || []
    for (const item of records) {
      const log = new Record($app.findCollectionByNameOrId('audit_logs'))
      log.set('actor_id', auth.id)
      log.set('action', 'read')
      log.set('collection_name', 'departments')
      log.set('record_id', item.id)
      log.set('fields', 'identification')
      log.set('occurred_at', new Date().toISOString())
      log.set('outcome', 'allowed')
      $app.save(log)
    }
  }
  return e.next()
}, 'departments')
