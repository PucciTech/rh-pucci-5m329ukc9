# Estado atual — Adapta Cliente

- task_id: F1-T05
- champion: Marcela
- spec: 04_fase-atual/specs/spec-1-002.md
- etapa: em_correcao
- autorizacao_implementacao: confirmada — 2026-09-24T10:20:00-03:00 — “Crie tudo necessário”, após o relatório de análise da F1-T05
- teste_humano: pendente
- verificacao_automatica: parcial — Skip `0.0.17` passou em setup, análise estática, build, integrações e testes; migration `0004_f1_t05_master_data` foi aplicada com apenas a coleção-base `departments`. Antes, `0004` abortou com schema ampliado e também com migration mínima enquanto os hooks de auditoria novos estavam presentes; após remover esses hooks e manter o mesmo schema mínimo, a integração passou. Diagnóstico aponta colisão de hooks carregados antes das coleções, ainda sem causa isolada por arquivo.
- aprendizado: pendente
- ultima_acao: retomada após interrupção; confirmado `0004` aplicada e coleção `departments` criada; produção continua na referência publicada anterior e não foi atualizada
- proxima_acao: corrigir o RLS permissivo temporário de departments e criar schema-base do restante do cadastro mestre em sequência segura
- atualizado_em: 2026-10-09T15:55:00-03:00
