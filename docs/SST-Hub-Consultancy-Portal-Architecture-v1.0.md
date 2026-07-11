# SST Hub - Portal da Consultoria - Arquitetura v1.0

## Objetivo

Permitir que uma consultoria de SST acompanhe várias empresas clientes em uma visão operacional única, sem misturar dados entre empresas e sem exigir login/permissões nesta fase do MVP.

## Escopo futuro

- Visão consolidada de empresas atendidas.
- Indicadores por empresa, setor, categoria e criticidade.
- Pendências vencidas e planos de ação por cliente.
- Exportações CSV e PDF por empresa.
- Registro de recomendações técnicas.

## Fora do escopo atual

- Autenticação.
- Permissões por consultor.
- Cobrança por carteira.
- Marketplace.
- IA generativa.

## Modelo conceitual

- Consultancy: organização prestadora de serviço.
- Company: empresa cliente já existente.
- Consultant: usuário da consultoria no futuro.
- ConsultancyCompany: vínculo entre consultoria e empresa.
- Recommendation: orientação técnica emitida pela consultoria.

## Telas futuras

- `/consultoria`: visão geral da carteira.
- `/consultoria/empresas/[id]`: detalhe operacional da empresa.
- `/consultoria/recomendacoes`: recomendações técnicas emitidas.

## Regras de produto

- Consultoria enxerga dados operacionais consolidados, mas não substitui o técnico da empresa.
- Recomendação da consultoria deve poder virar pendência ou plano de ação.
- Toda decisão deve manter histórico e explicabilidade.

## Dependências

- Autenticação.
- Multiempresa real.
- Permissões.
- Relatórios mais maduros.

