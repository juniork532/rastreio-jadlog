# 📊 UTM Tracking - Sistema de Emails Diários

## Visão Geral
Este documento lista todos os UTMs utilizados nos emails automáticos para rastreamento de conversão.

## Estrutura dos UTMs

Todos os links de email seguem este padrão:
```
https://seu-dominio.com/?token=XXX&utm_source=email&utm_medium=automacao&utm_campaign=email_dia[N]
```

## Campanhas por Dia

### Dia 1 - Primeira Tentativa
- **Campaign**: `email_dia1`
- **Assunto**: "⚠️ Tentamos entregar seu pedido"
- **Estratégia**: Informativo, notifica sobre tentativa falhada
- **Taxa esperada**: Conversão baixa (10-15%)

### Dia 2 - Urgência Inicial
- **Campaign**: `email_dia2`
- **Assunto**: "🚨 Urgente: Seu pedido será devolvido em breve"
- **Estratégia**: Criar senso de urgência moderado
- **Taxa esperada**: Conversão média (20-30%)

### Dia 3 - Última Chance
- **Campaign**: `email_dia3`
- **Assunto**: "⏰ ÚLTIMA CHANCE: Pedido volta hoje à tarde"
- **Estratégia**: Urgência máxima com deadline específico
- **Taxa esperada**: Conversão alta (40-60%)

### Dia 4 - Devolução
- **Campaign**: `email_dia4`
- **Assunto**: "📦 Seu pedido está em processo de devolução"
- **Estratégia**: Reversibilidade + aumento de preço (R$ 29,90)
- **Taxa esperada**: Conversão média-alta (30-40%)

### Dia 5 - Leilão
- **Campaign**: `email_dia5`
- **Assunto**: "💰 Seu pedido será leiloado - Ação urgente necessária"
- **Estratégia**: Medo de perda definitiva
- **Taxa esperada**: Conversão média (25-35%)

### Dia 6 - Armazenagem
- **Campaign**: `email_dia6`
- **Assunto**: "⚖️ Cobrança de armazenagem - Taxa aumentada"
- **Estratégia**: Custo crescente (R$ 39,90)
- **Taxa esperada**: Conversão baixa-média (15-25%)

### Dia 7+ - Descarte Final
- **Campaign**: `email_dia7`
- **Assunto**: "🔒 Pedido será descartado - Última notificação"
- **Estratégia**: Aviso final de descarte (R$ 49,90)
- **Taxa esperada**: Conversão baixa (10-20%)

## Parâmetros UTM

| Parâmetro | Valor | Descrição |
|-----------|-------|-----------|
| `utm_source` | `email` | Origem do tráfego |
| `utm_medium` | `automacao` | Meio/canal |
| `utm_campaign` | `email_dia[1-7]` | Identifica qual dia/email |

## Como Analisar

### No Google Analytics
1. Acesse **Aquisição > Campanhas > Todas as campanhas**
2. Filtre por `utm_source=email`
3. Compare conversões entre `email_dia1`, `email_dia2`, etc

### Métricas Importantes
- **Taxa de clique** (CTR): Quantos abriram e clicaram
- **Taxa de conversão**: Quantos pagaram a taxa
- **Valor médio**: Ticket médio por campanha
- **Tempo para conversão**: Quanto tempo levou para pagar

### Otimizações
- Emails com CTR baixo → Testar novo assunto
- Emails com conversão alta → Aumentar frequência
- Dias com abandono → Criar recuperação específica

## Endpoint de Teste

Para testar manualmente o envio de emails:
```
GET /api/v1/a681330106f7d54af7effd684fb63b9484858acc/test-daily-emails
```

## Cron Job

- **Frequência**: Diariamente às 10h (horário de Brasília)
- **Função**: `sendDailyEmails()`
- **Lógica**: Calcula dias desde compra e envia email correspondente

## Banco de Dados

Campos adicionados na tabela `Transaction`:
- `lastEmailSent`: Data/hora do último email enviado
- `lastEmailDay`: Qual foi o último dia de email (1-7)

Isso evita enviar emails duplicados no mesmo dia.
