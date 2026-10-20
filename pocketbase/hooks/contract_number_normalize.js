onRecordCreate((e) => {
  const value = e.record.getString('contract_number').trim()
  if (!value) {
    throw new BadRequestError('Informe o número oficial do contrato ou use S/N quando não houver.')
  }
  if (value.replace(/\s/g, '').toUpperCase() === 'S/N') {
    e.record.set('contract_number', 'S/N')
  } else {
    e.record.set('contract_number', value)
  }
  return e.next()
}, 'contracts')

onRecordUpdate((e) => {
  const value = e.record.getString('contract_number').trim()
  if (!value) {
    throw new BadRequestError('Informe o número oficial do contrato ou use S/N quando não houver.')
  }
  if (value.replace(/\s/g, '').toUpperCase() === 'S/N') {
    e.record.set('contract_number', 'S/N')
  } else {
    e.record.set('contract_number', value)
  }
  return e.next()
}, 'contracts')
