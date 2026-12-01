// Define a senha de acesso da conta Champion da dona do portal (marcela@pucciambiental.com.br) como champion1234.
// Altera somente a senha: e-mail, role e verificação permanecem como estão (verified = true, role = champion).
// Idempotente: se a conta não existir nesta cópia do projeto, não faz nada.
// Esta migração roda depois da 0014, então a senha antiga (Pucci@2025) deixa de valer em qualquer cópia.
migrate(
  (app) => {
    let record
    try {
      record = app.findAuthRecordByEmail('users', 'marcela@pucciambiental.com.br')
    } catch (_) {
      console.log('0015: conta marcela@pucciambiental.com.br não encontrada — nada a fazer')
      return
    }

    record.setPassword('champion1234')
    record.setVerified(true)
    record.set('role', 'champion')
    app.save(record)
    console.log('0015: senha de marcela@pucciambiental.com.br redefinida')
  },
  (app) => {
    // Sem reversão: a senha anterior é armazenada apenas como hash e não pode ser restaurada.
  },
)
