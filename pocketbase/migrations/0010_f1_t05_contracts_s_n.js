migrate(
  (app) => {
    const contracts = app.findCollectionByNameOrId('contracts')
    contracts.removeIndex('idx_contracts_number')
    contracts.addIndex(
      'idx_contracts_number_official',
      true,
      'contract_number',
      "contract_number != 'S/N'",
    )
    app.save(contracts)
  },
  (app) => {
    const contracts = app.findCollectionByNameOrId('contracts')
    contracts.removeIndex('idx_contracts_number_official')
    contracts.addIndex('idx_contracts_number', true, 'contract_number', '')
    app.save(contracts)
  },
)
