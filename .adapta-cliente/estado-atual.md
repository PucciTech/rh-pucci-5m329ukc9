# Estado atual — Adapta Cliente

- task_id: F1-T05
- champion: Marcela
- spec: 04_fase-atual/specs/spec-1-002.md
- etapa: implementando
- autorizacao_implementacao: confirmada — 2026-10-20T11:46-03:00 — “Autorizo implementar, validar com dados sintéticos e publicar em produção a regra de contratos sem número: usar S/N repetido, mantendo únicos os números oficiais.”
- teste_humano: edição de tomador aprovada em 2026-10-20; cadastro de novo contrato continua falhando segundo a Champion.
- verificacao_automatica: edição publicada em `0.0.31` (`5191b26`) com setup/static/build/integrations aprovados; `test.ran=false`. F1-T05: implementação autorizada para permitir múltiplos `S/N`, mantendo únicos os números oficiais. Nenhum contrato real foi consultado ou alterado.
- aprendizado: capturado:06_notas/aprendizado-contínuo/AP-2026-10-20-0758-proteger-fixtures-na-edicao-de-tomador.md
- ultima_acao: Marcela autorizou implementar, validar com dados sintéticos e publicar em produção a regra de contratos sem número oficial com `S/N` repetido; números oficiais devem seguir únicos.
- proxima_acao: implementar o formulário e a migração do índice parcial, validar com dados sintéticos no QA sem consultar ou alterar contratos reais, e publicar em produção conforme autorização explícita.
- atualizado_em: 2026-10-20T11:46:00-03:00
- pendente_github: sim — espelho/estado/status da edição de tomador continuam pendentes; o diagnóstico da falha de contrato e o changelog foram registrados no GitHub.
