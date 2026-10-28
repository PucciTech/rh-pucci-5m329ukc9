# Estado atual — Adapta Cliente

- task_id: F1-T05
- champion: Marcela
- spec: 04_fase-atual/specs/spec-1-002.md
- etapa: aguardando_teste_humano
- autorizacao_implementacao: confirmada — 2026-10-20T13:47-03:00 — “Autorizo reverter a regra S/N: restaurar número de contrato obrigatório e índice global único, sem ler, apagar ou renumerar contratos reais.”
- teste_humano: pendente — em produção `0.0.35` (`65bbd7c`), confirmar que o formulário recusa número vazio e que tentar reutilizar o número da fixture sintética já existente `CONTRATO-SINTETICO-001` é recusado como duplicado. Não criar registros nem usar contratos reais.
- verificacao_automatica: versão Skip `0.0.35` (`65bbd7c`) QA setup/estática/build/integrações passou; `test.ran=false`. Testes sintéticos em SQLite passaram: número vazio recusado, `S/N` duplicado recusado, número oficial duplicado recusado e número sintético único aceito. Publicada em produção como versão `0.0.35` (`65bbd7c`) em 2026-10-20 14:07 local. Migração `0011_f1_t05_contracts_unique_number` aplicada; schema ativo mostra `contract_number` obrigatório e índice global `idx_contracts_number`. Logs de metadados não mostram POSTs de contracts desde a migração; nenhum contrato real lido, apagado ou renumerado.
- aprendizado: capturado:06_notas/aprendizado-contínuo/AP-2026-10-20-0758-proteger-fixtures-na-edicao-de-tomador.md
- ultima_acao: reversão da regra `S/N` publicada em produção em `0.0.35` (`65bbd7c`); migração `0011` e índice global obrigatório verificados. Aguarda teste humano.
- proxima_acao: Marcela testar em produção o campo vazio e a rejeição de duplicidade usando a fixture sintética existente `CONTRATO-SINTETICO-001`; não criar contratos nem usar dados reais.
- atualizado_em: 2026-10-20T14:11:48-03:00
- pendente_github: sim — espelho da correção da edição de tomador e das mudanças de contrato (tela, serviço, hook, migrações e schema), além de atualizar estado/status/changelog oficiais, segue pendente. Produção está em Skip `0.0.35` (`65bbd7c`); nenhum contrato real foi consultado, criado, apagado ou renumerado pelo agente.
