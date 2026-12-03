# Icarus Finance

## Lançamentos futuros

Os salários previstos são salvos por usuário e mês, separados das transações realizadas. O vale-refeição é calculado com dias de segunda a sexta, descontando somente feriados nacionais brasileiros; fins de semana e pontos facultativos não reduzem um segundo dia útil. O calendário varia conforme o ano selecionado.

Testes: `bun test tests/futureIncomes.test.ts`.

## Consulta diária do Supabase

O fluxo **Consulta diária do Supabase**, na aba **Actions** do GitHub, faz uma única consulta por dia, às 09:17 de Brasília (12:17 UTC). Ele usa uma função pública que devolve apenas a hora do servidor, sem ler salários ou outros dados pessoais e sem chave privilegiada.

- O arquivo precisa estar na branch padrão do repositório conectado e o GitHub Actions precisa estar habilitado. Use **Run workflow** para testar manualmente.
- A consulta foi testada diretamente, mas a execução agendada no seu GitHub deve ser confirmada pelo histórico da aba Actions.
- Horários agendados podem atrasar; repositórios públicos inativos por 60 dias podem ter os agendamentos desabilitados pelo GitHub.
- Cada execução usa uma pequena quantidade de recursos do GitHub e do Supabase, mesmo sem visitantes. Limites e custos dependem dos respectivos planos.
- Isso gera atividade, mas não garante impedir a pausa no plano gratuito. O Supabase documenta o plano Pro como garantia contra pausa por inatividade. Um projeto já pausado precisa ser restaurado no painel; a consulta não o restaura.

Referências: [Supabase — Production](https://supabase.com/docs/guides/platform/going-into-prod) e [GitHub — Scheduled workflows](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule).
