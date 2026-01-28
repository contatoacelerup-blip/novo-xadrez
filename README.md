# Xadrez Pará

A comunidade oficial de enxadristas do Pará.

## Desenvolvimento

Para rodar localmente:

1. Instale as dependências:
   ```bash
   npm install
   ```

2. Crie um arquivo `.env` com as chaves do Supabase:
   ```
   VITE_SUPABASE_URL=sua_url
   VITE_SUPABASE_ANON_KEY=sua_chave
   ```

3. Inicie o servidor:
   ```bash
   npm run dev
   ```

## Hospedagem na Vercel

1. Importe este repositório na Vercel.
2. Nas configurações do projeto ("Environment Variables"), adicione:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. O `vercel.json` incluído já configura o roteamento para aplicações SPA (React/Vite).
