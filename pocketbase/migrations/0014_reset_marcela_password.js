// Redefine a senha da conta Champion da dona do portal (marcela@pucciambiental.com.br).
// Idempotente: se a conta não existir nesta cópia do projeto, não faz nada.
// A senha antiga é armazenada apenas como hash e não pode ser restaurada, então o `down` é no-op.
migrate(
  (app) => {
    let record
    try {
      record = app.findAuthRecordByEmail('users', 'marcela@pucciambiental.com.br')
    } catch (_) {
      console.log('0014: conta marcela@pucciambiental.com.br não encontrada — nada a fazer')
      return
    }

    record.setPassword('Pucci@2025')
    record.setVerified(true)
    record.set('role', 'champion')
    app.save(record)
    console.log('0014: senha redefinida para marcela@pucciambiental.com.br')
  },
  (app) => {
    // Sem reversão possível: o hash da senha anterior não é recuperável.
  },
)
