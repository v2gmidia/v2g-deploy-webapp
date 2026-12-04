# Exemplos de cálculo — minuta B2B2B v3

Os exemplos abaixo são inteiramente ilustrativos. Usam uma unidade, preços atuais e encerramento imputável à agência, salvo indicação diferente. Não substituem a memória individual do pedido nem orientação jurídica, contábil ou do processador.

## Fórmulas

- mensalidade equivalente: valor efetivamente pago dividido pelos meses do plano;
- serviço prestado: ciclos completos mais eventual pró-rata do ciclo incompleto;
- base da multa de saída: apenas o valor ainda não prestado necessário para completar o sexto ciclo;
- multa de saída: 20% dessa base, limitada a uma mensalidade equivalente por unidade;
- restituição de antecipado: valor pago menos serviço prestado menos multa de saída aplicável;
- pró-rata: mensalidade equivalente × dias corridos efetivamente prestados ÷ dias reais do ciclo.

## 1. Mensal encerrado depois de dois ciclos completos

- mínimo remanescente: 4 × R$ 500 = R$ 2.000;
- 20% do saldo até o sexto ciclo: R$ 400;
- teto: R$ 500;
- multa de saída: **R$ 400**.

Não há restituição de antecipado neste exemplo. Ciclos já pagos e prestados permanecem separados da multa.

## 2. Semestral antecipado encerrado depois de dois ciclos completos

- pago: R$ 2.850;
- prestado: 2 × R$ 475 = R$ 950;
- não prestado: R$ 1.900;
- base até o sexto ciclo: R$ 1.900;
- multa: 20% × R$ 1.900 = R$ 380, abaixo do teto de R$ 475;
- restituição: R$ 2.850 − R$ 950 − R$ 380 = **R$ 1.520**.

## 3. Anual antecipado encerrado depois de quatro ciclos completos

- pago: R$ 5.280;
- prestado: 4 × R$ 440 = R$ 1.760;
- não prestado total: R$ 3.520;
- base da multa somente até o sexto ciclo: 2 × R$ 440 = R$ 880;
- multa: 20% × R$ 880 = R$ 176, abaixo do teto de R$ 440;
- restituição: R$ 5.280 − R$ 1.760 − R$ 176 = **R$ 3.344**.

Os seis meses posteriores ao mínimo não integram a base da multa, embora integrem a restituição por serviço não prestado.

## 4. Anual antecipado encerrado depois de oito ciclos completos

- pago: R$ 5.280;
- prestado: 8 × R$ 440 = R$ 3.520;
- mínimo de seis ciclos já cumprido: multa de saída R$ 0;
- restituição: R$ 5.280 − R$ 3.520 = **R$ 1.760**.

## 5. Semestral cancelado antes do início efetivo

- pago: R$ 2.850;
- serviço prestado: R$ 0;
- multa: R$ 0;
- retenção adicional por custo, tributo ou taxa: R$ 0;
- restituição: **R$ 2.850**.

## 6. Semestral encerrado após dois ciclos e dez dias de um ciclo de trinta dias

Hipótese explícita: terceiro ciclo com 30 dias reais e 10 dias efetivamente prestados.

- dois ciclos completos: 2 × R$ 475 = R$ 950;
- pró-rata do terceiro: R$ 475 × 10 ÷ 30 = R$ 158,33;
- serviço prestado: R$ 1.108,33;
- não prestado do valor antecipado: R$ 2.850 − R$ 1.108,33 = R$ 1.741,67;
- base da multa até completar o sexto ciclo: R$ 1.741,67;
- 20% da base: R$ 348,334, arredondado por rubrica para R$ 348,33;
- teto: R$ 475;
- restituição: R$ 2.850 − R$ 1.108,33 − R$ 348,33 = **R$ 1.393,34**.

O sistema deve guardar dias reais, valores antes e depois do arredondamento e a regra aplicada. Eventual diferença de centavos será ajustada na última rubrica para preservar o total pago. A fórmula não pode ser alterada silenciosamente.

## 7. Linha do tempo de mora sobre parcela de R$ 500

- vencimento: dia D;
- dias D+1 a D+3: tolerância, sem multa, correção ou juros;
- dia D+4: início dos encargos e envio do aviso detalhado;
- multa moratória única: 2% × R$ 500 = **R$ 10**;
- IPCA e juros pela taxa legal: calculados desde D+4 conforme índices e metodologia oficiais do período;
- dia D+8: a V2G pode decidir humanamente suspender a gestão das unidades inadimplentes, após avaliar pagamento, comunicação, risco de gasto e campanhas.

Não se usa 1% ao mês como taxa legal fixa neste exemplo. O destino das campanhas não decorre automaticamente do calendário.

## Matriz de eventos separados

| Evento | Registro próprio | Efeito automático vedado |
|---|---|---|
| cancelamento da recorrência | pedido, unidade, data e última cobrança | não significa que houve restituição |
| restituição financeira | memória, valor, meio, protocolo e liquidação | não cancela NFS-e automaticamente |
| cobrança de saldo ou multa | base, rubrica, vencimento e confirmação | não inclui verba de mídia por presunção |
| NFS-e | competência, valor, documento e evento posterior | não autoriza reter toda a devolução |
| suspensão da gestão | decisão humana, unidades e campanhas afetadas | não pausa campanhas automaticamente |

