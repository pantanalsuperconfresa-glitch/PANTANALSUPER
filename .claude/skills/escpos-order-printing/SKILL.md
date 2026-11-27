---
name: escpos-order-printing
description: Impressão de pedidos em impressoras térmicas ESC/POS (58/80 mm, rede TCP 9100, USB ou serial) e notificações de novos pedidos em tempo real com Supabase Realtime. Use ao implementar o agente de impressão da loja, cupom/via de separação, alerta sonoro de pedido novo ou fila de impressão.
---

# ESC/POS Order Printing & Real-time Notifications

**Especialidade:** integração com impressora térmica ESC/POS, notificação de pedidos em tempo real.
**Objetivo:** todo pedido novo chega à loja em segundos, com alerta e impressão confiável — sem duplicar e sem perder.

## Arquitetura recomendada
```
Checkout → create_order() → INSERT orders + print_jobs(status='pending')
                                   │
                Supabase Realtime (postgres_changes em print_jobs, filtro store_id)
                                   │
   Agente de impressão na loja (Node.js, PC do caixa) ──TCP 9100/USB──▶ Impressora
                                   │
            UPDATE print_jobs set status='printed' | 'failed', attempts+1
   Painel admin (browser) ← Realtime em orders: alerta sonoro + badge
```
- **Fila no banco (`print_jobs`)** é a fonte da verdade; Realtime é só o gatilho. Ao iniciar/reconectar, o agente busca jobs `pending` (não perde pedidos com internet instável).
- Claim atômico: `update print_jobs set status='printing', claimed_at=now() where id=$1 and status='pending' returning *` — evita impressão dupla com mais de um agente.
- Reimpressão manual pelo painel cria novo job.
- O agente autentica como usuário de serviço da loja com papel `printer` (RLS limita a jobs da sua loja). Não usar service role no PC da loja.

## Opções de conexão
| Conexão | Como | Observação |
|---|---|---|
| Rede (Ethernet/Wi-Fi) | socket TCP na porta 9100 (`node:net`) | mais simples e estável; IP fixo na impressora |
| USB/Serial no PC | pacote de driver ou porta serial | depende do SO/driver |
| Direto do navegador | WebUSB / Web Serial (Chrome/Edge, HTTPS) | sem agente, mas aba precisa ficar aberta |

Bibliotecas existentes (verificar versão e licença com `npm view` antes de adotar): `node-thermal-printer`, `@point-of-sale/receipt-printer-encoder`. Também é válido gerar os bytes manualmente (comandos abaixo) — zero dependências.

## Comandos ESC/POS essenciais (Epson-compatível)
| Função | Bytes |
|---|---|
| Inicializar | `1B 40` (ESC @) |
| Alinhamento (0 esq, 1 centro, 2 dir) | `1B 61 n` |
| Negrito on/off | `1B 45 01` / `1B 45 00` |
| Tamanho duplo (largura+altura) | `1D 21 11`; normal `1D 21 00` |
| Tabela de caracteres | `1B 74 n` (n varia por modelo — consultar manual; CP860/CP850 para português) |
| Avançar n linhas | `1B 64 n` |
| Corte parcial | `1D 56 01` (ou `1D 56 42 00` com avanço) |
| Abrir gaveta | `1B 70 00 19 FA` |

```ts
import net from 'node:net'
const ESC = 0x1b, GS = 0x1d
function ticket(lines: string[]) {
  const enc = (s: string) => Buffer.from(s.normalize('NFD').replace(/[̀-ͯ]/g, ''), 'ascii') // fallback sem acentos
  return Buffer.concat([
    Buffer.from([ESC, 0x40, ESC, 0x61, 1, GS, 0x21, 0x11]), enc('PEDIDO #1042\n'),
    Buffer.from([GS, 0x21, 0x00, ESC, 0x61, 0]), ...lines.map(l => enc(l + '\n')),
    Buffer.from([ESC, 0x64, 4, GS, 0x56, 0x01]),
  ])
}
function print(host: string, data: Buffer) {
  return new Promise<void>((ok, fail) => {
    const s = net.createConnection({ host, port: 9100 }, () => s.end(data))
    s.setTimeout(5000, () => { s.destroy(); fail(new Error('timeout')) })
    s.on('close', () => ok()); s.on('error', fail)
  })
}
```
Prefira codificar acentos com a code page correta do modelo; use transliteração apenas como fallback.

## Layout do cupom de separação (80 mm ≈ 48 colunas; 58 mm ≈ 32)
Cabeçalho (loja, nº pedido grande, data/hora) → tipo (ENTREGA/RETIRADA) + janela → cliente (primeiro nome, telefone mascarado parcial, endereço se entrega) → itens agrupados por corredor/categoria com qtd, unidade, preferência de substituição → observações → totais e forma de pagamento → QR code do pedido no painel (`GS ( k`). Mostrar "**NÃO É DOCUMENTO FISCAL**".

## Notificações em tempo real (painel)
```ts
supabase.channel(`orders:${storeId}`)
  .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders', filter: `store_id=eq.${storeId}` },
      (p) => { playAlert(); showToast(p.new) })
  .subscribe()
```
- Tabela precisa estar na publicação `supabase_realtime`; RLS se aplica aos eventos.
- Alerta sonoro exige interação prévia do usuário na página (política de autoplay) — botão "Ativar alertas".
- Repetir alerta até o pedido ser aceito; `document.title` com contador; Notification API opcional.

## Critérios de qualidade
- [ ] Pedido criado → impresso em < 10 s em rede normal.
- [ ] Queda de internet/impressora: jobs ficam `pending`/`failed` e são reprocessados; nenhum perdido, nenhum duplicado.
- [ ] Cupom legível em 58 e 80 mm, acentos corretos no modelo da loja.
- [ ] Agente roda como serviço (reinício automático) e registra logs locais sem dados sensíveis.

## Validação
Testar com servidor TCP fake local (`nc -l 9100 > out.bin` ou script Node) e inspecionar bytes; depois teste físico na impressora da loja.

## Restrições
- Credenciais do agente em arquivo `.env` local da loja, nunca no repositório.
- Impressão de dados pessoais mínima (LGPD): sem CPF completo no cupom.
