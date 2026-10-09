onRecordEnrich((e) => {
  const requestInfo = e.requestInfo()
  const auth = requestInfo ? requestInfo.auth : null
  if (auth) {
    const log = new Record($app.findCollectionByNameOrId('audit_logs'))
    log.set('actor_id', auth.id)
    log.set('action', 'read')
    log.set('collection_name', 'employees')
    log.set('record_id', e.record.id)
    log.set('fields', 'identification')
    log.set('occurred_at', new Date().toISOString())
    log.set('outcome', 'allowed')
    $app.save(log)
  }
  return e.next()
}, 'employees')
