# 🍃 Chá de Panela · Caio & Bruna

Convite digital interativo com contagem regressiva, confirmação de presença (RSVP),
**lista de presentes com reserva à prova de concorrência** e painel administrativo completo.

> Data: **31/01/2027** · Espaço Menegol, Sapucaia do Sul – RS · Fuso: America/Sao_Paulo

👉 **Para publicar o site gratuitamente, veja [DEPLOY.md](DEPLOY.md).**

---

## ✨ Funcionalidades

- Convite com **envelope animado** que abre revelando o site.
- **Hero**, **contagem regressiva**, **detalhes do evento** (Google Maps + Google Calendar).
- **RSVP**: confirmação de presença com acompanhantes, mensagem e edição posterior.
- **Lista de presentes** dinâmica, com fotos, **valores**, filtros por categoria, três estados
  (disponível / reservado / comprado) e **reserva atômica à prova de concorrência**.
- Fluxo **reservar → comprar → confirmar / cancelar** por link seguro, com **expiração automática**.
- Atualização automática entre visitantes (**polling**).
- **Mural de mensagens** com moderação · **galeria de fotos** · compartilhamento WhatsApp · Open Graph · PWA · SEO.
- **Painel administrativo** protegido: dashboard, presentes, convidados (export CSV), mensagens, galeria e configurações.

---

## 🧱 Arquitetura

| Camada    | Tecnologia |
|-----------|-----------|
| Front-end | React 18 · TypeScript · Vite · Tailwind CSS · Framer Motion |
| Back-end  | Fastify (TypeScript) — servidor local **e** função serverless na Vercel |
| Banco     | **Postgres** — [Neon](https://neon.tech) em produção · **PGlite** (Postgres em arquivo) no local, sem instalar nada |
| Imagens   | **Vercel Blob** em produção · disco local no desenvolvimento |
| Auth admin| JWT em cookie httpOnly |
| Tempo real| Atualização por *polling* (a cada ~20s e ao focar a aba) |

```
Cha de Panela/
├── api/[...path].ts        # função serverless da Vercel (envelopa o Fastify)
├── vercel.json             # configuração de deploy
├── DEPLOY.md               # guia de publicação gratuita
├── server/                 # backend
│   └── src/
│       ├── app.ts          # monta o Fastify (plugins + rotas), sem listen
│       ├── server.ts       # entrada local (listen + PGlite)
│       ├── db.ts           # adaptador Neon/PGlite + schema (migrations)
│       ├── repo.ts         # repositório + RESERVA ATÔMICA + expiração
│       ├── routes/         # rotas públicas e administrativas
│       ├── auth.ts · validation.ts · config.ts · types.ts
│       └── seed.ts + seed-gifts-full.json   # lista de presentes real
└── web/                    # front-end
    ├── public/gifts/       # 35 imagens de presentes (estáticas)
    └── src/
        ├── components/ · admin/ · lib/
```

---

## 🚀 Rodar localmente

Pré-requisitos: **Node 20+** (nada de banco para instalar — o local usa PGlite).

```bash
npm install                 # instala server e web
cp .env.example server/.env # deixe DATABASE_URL vazio p/ usar PGlite local
npm run seed                # cria o banco local e carrega os presentes
npm run dev                 # site :5173  ·  API :3000  (com hot reload)
```

- Site: <http://localhost:5173>
- Painel: <http://localhost:5173/admin> (senha = `ADMIN_PASSWORD` do `.env`)

---

## 🔒 Reserva atômica e concorrência

A regra crítica — **duas pessoas nunca reservam o mesmo presente** — é garantida **no banco**,
em uma **única instrução SQL** (ideal para serverless). Em `server/src/repo.ts`:

```sql
WITH upd AS (
  UPDATE gifts SET status='reserved' WHERE id=$1 AND status='available' RETURNING id
)
INSERT INTO reservations (...) SELECT ... FROM upd RETURNING token;
```

Se o presente não estava disponível, o `UPDATE` não afeta nenhuma linha, o `INSERT` não acontece
e a reserva falha (HTTP 409). Reforço extra: um **índice único parcial** garante no máximo uma
reserva ativa por presente. Testado com **reservas simultâneas** → apenas **uma** vence.

**Expiração:** reservas vencidas são liberadas automaticamente (padrão 72h, configurável no admin).
Em produção serverless isso roda "na leitura" da lista de presentes; no local, também por um job a cada minuto.

---

## 🗃️ Modelo de dados

`event` (configuração do evento) · `gifts` (presentes, com `price`) · `reservations` (histórico de
reservas/compras) · `guests` (RSVP) · `messages` (mural, com moderação) · `photos` (galeria).
O schema é criado idempotentemente (`CREATE TABLE IF NOT EXISTS`) em `server/src/db.ts`.

---

## 🔐 Segurança

- Painel protegido por senha + sessão JWT em cookie **httpOnly**.
- `/api/gifts` **nunca** expõe quem reservou; telefones e tokens só para o admin; mensagens só após aprovação.
- Cancelar/confirmar compra exige um **token secreto** (link do convidado).
- Entradas validadas com Zod · **rate limiting** anti-spam · uploads só de imagem até 4 MB.

---

## 🛠️ Scripts

| Comando | Ação |
|---------|------|
| `npm run dev` | API + front em desenvolvimento (PGlite local) |
| `npm run build` | Build de produção (web + server) |
| `npm run seed` | Carrega a lista de presentes (não sobrescreve se já houver) |
| `npm run db:setup` | Cria/zera o banco e recarrega os presentes (usado no deploy, com `DATABASE_URL`) |

Feito com carinho 🍃
