# Mapeamento Político UFOP — Chapa Integrar

Sistema web para organizar o mapeamento político da Chapa Integrar no DCE UFOP, com controle de cursos, unidades acadêmicas, demandas, tarefas, cenários de adesão e geração de textos por IA.

O projeto foi reestruturado em duas partes:

- `frontend`: interface visual do sistema, feita em React com Vite.
- `backend`: API em Node.js/Express, responsável por salvar os dados em `db.json` e consultar a IA pelo servidor.

A persistência principal dos dados é feita no arquivo:

```txt
backend/db.json
```

---

## 1. Estrutura de pastas

```txt
mapeamento_politico_ufop_reestruturado/
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── .env.example
│   └── src/
│       └── main.jsx
│
├── backend/
│   ├── package.json
│   ├── .env
│   ├── .env.example
│   ├── db.json
│   └── src/
│       └── server.js
│
├── READ.md
└── arquiteure.md
```

---

## 2. Tecnologias usadas

### Frontend

- React
- Vite
- JavaScript
- Tailwind via CDN
- Lucide React para ícones

### Backend

- Node.js
- Express
- CORS
- Dotenv
- API da Groq para IA
- `db.json` como banco de dados em arquivo

---

## 3. Requisitos

Use preferencialmente Node.js 20 ou superior.

Confira sua versão com:

```bash
node -v
npm -v
```

Se estiver com Node 16, o frontend pode dar erro com versões recentes do Vite.

---

## 4. Como rodar localmente

Abra dois terminais: um para o backend e outro para o frontend.

### 4.1. Rodar o backend

Entre na pasta do backend:

```bash
cd backend
```

Instale as dependências:

```bash
npm install --no-audit --no-fund
```

Crie ou ajuste o arquivo `.env`:

```env
PORT=3001
HOST=0.0.0.0
CORS_ORIGIN=*
GROQ_API_KEY=sua_chave_aqui
GROQ_MODEL=llama-3.3-70b-versatile
```

Inicie o servidor:

```bash
npm run start
```

O backend deve exibir algo parecido com:

```txt
Backend rodando em http://0.0.0.0:3001
Persistência: .../backend/db.json
IA Groq: ativada
Modelo Groq: llama-3.3-70b-versatile
```

---

### 4.2. Rodar o frontend

Em outro terminal, entre na pasta do frontend:

```bash
cd frontend
```

Instale as dependências:

```bash
npm install --no-audit --no-fund
```

Rode o frontend:

```bash
npm run dev -- --host 0.0.0.0
```

O Vite deve abrir o app em uma porta parecida com:

```txt
http://localhost:5173
```

---

## 5. Testes rápidos

### 5.1. Testar se o backend está vivo

```bash
curl http://localhost:3001/api/health
```

Resposta esperada:

```json
{
  "ok": true,
  "aiEnabled": true
}
```

---

### 5.2. Testar se o estado está sendo lido

```bash
curl http://localhost:3001/api/state
```

Esse comando deve retornar o conteúdo salvo no `db.json`.

---

### 5.3. Testar a IA

```bash
curl -X POST http://localhost:3001/api/ai/generate \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Escreva uma frase curta de teste para a Chapa Integrar."}'
```

Resposta esperada:

```json
{
  "ok": true,
  "text": "Texto gerado pela IA...",
  "model": "llama-3.3-70b-versatile"
}
```

---

## 6. Como saber se está salvando no db.json

Com o backend e o frontend rodando:

1. Abra o sistema no navegador.
2. Cadastre uma demanda, tarefa ou alteração no mapa.
3. Aguarde alguns segundos.
4. Abra o arquivo:

```bash
cat backend/db.json
```

Ou veja a data de modificação:

```bash
ls -l backend/db.json
```

Se a data/hora mudar, o sistema está gravando corretamente.

---

## 7. Rotas principais do backend

| Método | Rota | Função |
|---|---|---|
| `GET` | `/api/health` | Verifica se o backend está funcionando |
| `GET` | `/api/state` | Lê o estado salvo no `db.json` |
| `PUT` | `/api/state` | Salva o estado atual no `db.json` |
| `POST` | `/api/state` | Alternativa para salvar o estado |
| `POST` | `/api/state/reset` | Reinicia o `db.json` |
| `POST` | `/api/ai/generate` | Gera texto usando a IA no backend |

---

## 8. Variáveis de ambiente do backend

Arquivo:

```txt
backend/.env
```

Exemplo:

```env
PORT=3001
HOST=0.0.0.0
CORS_ORIGIN=*
GROQ_API_KEY=sua_chave_aqui
GROQ_MODEL=llama-3.3-70b-versatile
```

A chave da IA deve ficar apenas no backend. Não coloque chave de API no frontend.

---

## 9. Variáveis de ambiente do frontend

Arquivo opcional:

```txt
frontend/.env
```

Exemplo:

```env
VITE_API_BASE_URL=http://localhost:3001
```

Se essa variável não for configurada, o frontend tenta usar automaticamente:

```txt
http://localhost:3001
```

ou, em uma máquina remota:

```txt
http://IP_DA_MAQUINA:3001
```

---

## 10. Como subir em uma EC2

### 10.1. Liberar portas

No Security Group da EC2, liberar:

```txt
3001 -> backend/API
5173 -> frontend em modo desenvolvimento
```

Para produção, o ideal é servir o frontend compilado com Nginx ou pelo próprio backend.

---

### 10.2. Rodar backend na EC2

```bash
cd backend
npm install --no-audit --no-fund
npm run start
```

---

### 10.3. Rodar frontend na EC2 em modo desenvolvimento

```bash
cd frontend
npm install --no-audit --no-fund
npm run dev -- --host 0.0.0.0
```

Acesse:

```txt
http://IP_DA_EC2:5173
```

O frontend chamará o backend em:

```txt
http://IP_DA_EC2:3001
```

---

## 11. Build de produção do frontend

Para gerar a versão final do frontend:

```bash
cd frontend
npm run build
```

Isso cria a pasta:

```txt
frontend/dist
```

Depois, essa pasta pode ser servida por Nginx, Apache, `serve` ou pelo próprio backend, se o `server.js` estiver configurado para servir arquivos estáticos.

---

## 12. Observações importantes

- Não suba o arquivo `.env` para repositório público.
- Se uma chave de API aparecer em print ou chat, gere outra chave.
- O `db.json` é simples e prático, mas não é indicado para muitos usuários escrevendo ao mesmo tempo.
- Para uso pequeno em campanha, reunião ou controle interno, o `db.json` atende bem.
- Para uso grande, o ideal seria migrar futuramente para PostgreSQL, SQLite ou MongoDB.
