onRecordAfterUpdateSuccess((e) => {
  try {
    const actorId = e.record.getString('last_write_actor')
    if (actorId) {
      const log = new Record($app.findCollectionByNameOrId('audit_logs'))
      log.set('actor_id', actorId)
      log.set('action', 'update')
      log.set('collection_name', 'allocations')
      log.set('record_id', e.record.id)
      log.set('fields', e.record.getString('last_write_fields'))
      log.set('occurred_at', new Date().toISOString())
      log.set('outcome', 'allowed')
      $app.save(log)
    }
  } catch (error) {
    console.error('allocation update audit log failed', String(error))
  }
  return e.next()
}, 'allocations')
