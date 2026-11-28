# 🚀 Como publicar o site de graça (Vercel + Neon)

Guia passo a passo. Tudo aqui é **gratuito e sem cartão de crédito**. Tempo estimado: ~20 minutos.

Você vai usar 3 serviços grátis:
- **GitHub** — guarda o código.
- **Neon** — o banco de dados (Postgres).
- **Vercel** — hospeda o site e a API.

---

## Passo 1 — Colocar o código no GitHub

1. Crie uma conta em <https://github.com> (se ainda não tiver).
2. Crie um repositório novo (botão **New** → nome, ex.: `cha-caio-bruna` → pode ser **Private** → **Create repository**).
3. No seu computador, dentro da pasta do projeto, rode os comandos que o GitHub mostra na tela (algo como):

```bash
cd "/Users/I756244/Documents/Cha de Panela"
git add -A
git commit -m "Convite Chá de Panela"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/cha-caio-bruna.git
git push -u origin main
```

> 💡 Já deixei um commit inicial pronto — talvez você só precise do `git remote add` + `git push`.

---

## Passo 2 — Criar o banco de dados no Neon

1. Acesse <https://neon.tech> e entre com sua conta do GitHub (grátis, sem cartão).
2. Clique em **Create project** (nome qualquer, região **AWS US East** serve bem).
3. Na tela do projeto, procure **Connection string** e copie a URL que começa com `postgresql://...`
   - Marque a opção **Pooled connection** se aparecer.
   - Guarde essa URL — é a sua `DATABASE_URL`.

---

## Passo 3 — Criar o projeto na Vercel

1. Acesse <https://vercel.com> e entre com sua conta do GitHub.
2. **Add New → Project** → selecione o repositório `cha-caio-bruna` → **Import**.
3. A Vercel vai ler o arquivo `vercel.json` automaticamente (não precisa mexer em Build/Output).
4. **Antes de clicar em Deploy**, abra **Environment Variables** e adicione:

| Nome | Valor |
|------|-------|
| `DATABASE_URL` | a URL do Neon (Passo 2) |
| `JWT_SECRET` | uma senha aleatória longa (invente uma bem grande) |
| `ADMIN_PASSWORD` | a senha que VOCÊS vão usar para entrar no painel |
| `PUBLIC_SITE_URL` | deixe em branco por enquanto; depois coloque a URL do site |

5. Clique em **Deploy** e aguarde terminar.

---

## Passo 4 — Ativar o armazenamento de imagens (Vercel Blob)

Necessário para quando vocês subirem **novas** fotos pelo painel (as 35 imagens já existentes vão juntas no código).

1. No projeto da Vercel, aba **Storage** → **Create Database** → escolha **Blob** → **Create**.
2. Conecte ao projeto. A Vercel cria sozinha a variável `BLOB_READ_WRITE_TOKEN`.
3. Vá em **Deployments** → nos três pontinhos do último deploy → **Redeploy** (para pegar a nova variável).

---

## Passo 5 — Preparar o banco (criar tabelas + carregar os presentes)

Isso é feito **uma única vez**. No seu computador, dentro da pasta do projeto, rode (troque pela sua URL do Neon):

```bash
DATABASE_URL="postgresql://...sua-url-do-neon..." npm run db:setup
```

Deve aparecer: `✓ 76 presentes importados · imagens: 35 · preços: 35`.
Pronto — o banco está com toda a lista de presentes.

---

## Passo 6 — Finalizar

1. Na Vercel, copie a URL do site (ex.: `https://cha-caio-bruna.vercel.app`).
2. Edite a variável `PUBLIC_SITE_URL` com essa URL e faça **Redeploy**.
3. Acesse:
   - **Convite:** `https://cha-caio-bruna.vercel.app`
   - **Painel:** `https://cha-caio-bruna.vercel.app/admin` (senha = `ADMIN_PASSWORD`)

🎉 No ar!

---

## Depois: como atualizar o site

Qualquer mudança no código é só dar `git push` — a Vercel publica sozinha.
Mudanças de conteúdo (presentes, horário, fotos, textos) são feitas direto no **/admin**, sem mexer em código.

## Observações
- **Sempre online e grátis**: a Vercel não "dorme" e o plano gratuito atende um chá de panela com folga.
- **Tempo real**: a lista de presentes se atualiza sozinha a cada ~20 segundos (e ao voltar para a aba).
- **Segurança**: troque a `ADMIN_PASSWORD` por uma senha forte e não compartilhe o link `/admin`.
- **Limites gratuitos** (Neon/Vercel/Blob) são muito maiores do que um convite precisa. Sem surpresas de cobrança.
