// Temporariamente desativado para diagnosticar HTTP 500 em listagem.
// O hook anterior gravava em audit_logs dentro de onRecordEnrich, que roda
// durante a serialização da resposta. A trilha de leitura será retomada com
// implementação fora do fluxo de enriquecimento após comprovação de runtime.
