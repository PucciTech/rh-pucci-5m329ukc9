# Estado atual — Adapta Cliente

- task_id: F1-T05
- champion: Marcela
- spec: 04_fase-atual/specs/spec-1-002.md
- etapa: implementando
- autorizacao_implementacao: confirmada — 2026-10-20T13:47-03:00 — “Autorizo reverter a regra S/N: restaurar número de contrato obrigatório e índice global único, sem ler, apagar ou renumerar contratos reais.”
- teste_humano: pendente — reversão autorizada em 2026-10-20; versão `0.0.32` com regra `S/N` repetida cancelada antes da homologação.
- verificacao_automatica: baseline confirmado em produção `0.0.32` (`e930be2`); migração `0010_f1_t05_contracts_s_n` ativa com índice parcial. Logs de requisição mostram leituras de contracts após a migração, sem POST de criação; até a migração, o índice global anterior estava ativo. Reversão autorizada: migração aditiva `0011` para índice global, remover normalização especial de `S/N` e restaurar UI/serviço original. Nenhum registro será lido, apagado ou renumerado.
- aprendizado: capturado:06_notas/aprendizado-contínuo/AP-2026-10-20-0758-proteger-fixtures-na-edicao-de-tomador.md
- ultima_acao: Marcela autorizou explicitamente a reversão após a análise; estado e logs confirmaram `0.0.32`, índice parcial `0010` e ausência de POSTs de contrato desde a migração.
- proxima_acao: restaurar campo obrigatório e unicidade global via migração aditiva `0011`, remover tratamento especial de `S/N`, testar em SQLite sintético, rodar QA, verificar a migração sem consultar registros e publicar para teste humano.
- atualizado_em: 2026-10-20T13:48:32-03:00
- pendente_github: sim — espelho da correção da edição de tomador e da regra `S/N` (tela, serviço, hook, migração e schema), além de atualizar estado/status/changelog oficiais, segue pendente. Produção está em Skip `0.0.32` (`e930be2`); nenhum contrato real foi consultado ou alterado.
