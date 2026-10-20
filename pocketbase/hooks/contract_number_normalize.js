onRecordCreate((e) => {
  const value = e.record.getString('contract_number').trim()
  if (!value) {
    throw new BadRequestError('Informe o número do contrato.')
  }
  e.record.set('contract_number', value)
  return e.next()
}, 'contracts')

onRecordUpdate((e) => {
  const value = e.record.getString('contract_number').trim()
  if (!value) {
    throw new BadRequestError('Informe o número do contrato.')
  }
  e.record.set('contract_number', value)
  return e.next()
}, 'contracts')
