# QRWise

Gerador de QR code com link dinâmico: o código é impresso uma vez e o destino
pode mudar depois, sem reimprimir nada. Cada leitura é contada.

**No ar: [qr.nathannfs.com](https://qr.nathannfs.com)** — o botão na tela de
login entra como visitante, com cinco códigos e histórico de leitura.

## O que faz

**Código dinâmico.** O QR codifica `/r/{id}`, e não o endereço final. Quem
escaneia passa por essa rota, que grava a leitura e redireciona. Mudar o destino
é editar um campo.

**Contagem sem guardar quem é.** A rota grava um hash de IP mais agente, então
dá para separar leitura total de visitante único sem armazenar o IP.

**Planos.** O gratuito para em cinco códigos. O limite é conferido no servidor,
dentro da server action, e não só na tela.

## Stack

Next.js 15 (App Router), Postgres com Drizzle, Better Auth, Tailwind e
`qrcode` para gerar o SVG.

## Rodar

```sh
pnpm install
cp .env.example .env    # DATABASE_URL e BETTER_AUTH_SECRET
pnpm db:push
pnpm db:seed            # opcional: cria a conta de visitante e cinco códigos
pnpm dev
```

## Histórico

Nasceu em Firebase Auth mais Firestore. Foi migrado para Postgres porque o
projeto não tinha como ser publicado nem mantido sem reautenticar o CLI do
Firebase. Na troca apareceram três defeitos que o Firestore escondia:

- A rota que **desenhava a imagem** do código também contava uma leitura, então
  o painel do dono inflava a própria estatística. Agora só o redirecionador
  conta.
- As funções de dados recebiam o `userId` por parâmetro, vindo do cliente. Agora
  saem da sessão, no servidor.
- A lista do painel fazia N+1 consultas, uma por código. Virou uma consulta com
  agregação.
