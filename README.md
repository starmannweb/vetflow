# PetFlow

Sistema SaaS de gestão para clínicas veterinárias, pet shops e banho e tosa.

## Funcionalidades

- **Dashboard** - Visão geral com métricas, alertas de vacina e agendamentos
- **Tutores** - Cadastro e gestão de responsáveis pelos pets
- **Pets** - Fichas completas com histórico médico
- **Agenda** - Agendamentos com controle de conflitos
- **Vacinação** - Registro de vacinas com alertas de vencimento
- **Banho e Tosa** - Controle de serviços de estética
- **Histórico** - Timeline consolidada de eventos
- **Financeiro** - Controle de receitas e pagamentos
- **Usuários** - Gestão de equipe com permissões

## Tecnologias

- Next.js 14 + TypeScript
- TailwindCSS + shadcn/ui
- Prisma ORM + SQLite
- NextAuth.js

## Deploy na Vercel

1. Crie uma conta em [vercel.com](https://vercel.com)
2. Importe este repositório do GitHub
3. Configure as variáveis de ambiente:
   - `NEXTAUTH_SECRET` - Gere com `openssl rand -base64 32`
   - `NEXTAUTH_URL` - URL do seu deploy
4. Deploy automático!

## Desenvolvimento Local

```bash
npm install
npx prisma generate
npx prisma db push
npm run dev
```

Acesse `http://localhost:3001`

## Licença

MIT
