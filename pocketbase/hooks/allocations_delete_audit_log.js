onRecordAfterDeleteSuccess((e) => {
  try {
    const log = new Record($app.findCollectionByNameOrId('audit_logs'))
    log.set('actor_id', 'system')
    log.set('action', 'delete')
    log.set('collection_name', 'allocations')
    log.set('record_id', e.record.id)
    log.set('fields', 'competency,employee_id,project_id,days')
    log.set('occurred_at', new Date().toISOString())
    log.set('outcome', 'allowed')
    $app.save(log)
  } catch (error) {
    console.error('allocation delete audit log failed', String(error))
  }
  return e.next()
}, 'allocations')
