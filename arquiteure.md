# Arquitetura do Sistema — Mapeamento Político UFOP

Este documento explica como o sistema funciona, quais arquivos fazem parte da aplicação, quais tecnologias foram usadas e como o frontend, o backend, o `db.json` e a IA se comunicam.

---

## 1. Visão geral

O sistema é uma aplicação web dividida em duas partes principais:

```txt
Frontend React  <----HTTP/API---->  Backend Express  <----arquivo---->  db.json
                                      |
                                      |----HTTP/API---->  Groq IA
```

A função de cada parte é:

- O **frontend** mostra a interface para o usuário.
- O **backend** recebe e salva os dados.
- O **db.json** funciona como banco de dados em arquivo.
- A **IA** é chamada pelo backend, não pelo frontend.

Essa divisão é importante porque evita que a chave da IA fique exposta no navegador.

---

## 2. Estrutura geral de arquivos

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

## 3. Frontend

O frontend fica na pasta:

```txt
frontend/
```

Ele é responsável por tudo que o usuário vê e interage no navegador.

### 3.1. Tecnologias do frontend

- React
- Vite
- JavaScript
- Tailwind CSS via CDN
- Lucide React

---

### 3.2. `frontend/index.html`

Esse arquivo é a entrada HTML do sistema.

Ele cria o ponto onde o React será renderizado:

```html
<div id="root"></div>
```

E carrega o arquivo principal do React:

```html
<script type="module" src="/src/main.jsx"></script>
```

Em resumo:

```txt
index.html cria a página base
main.jsx monta o aplicativo dentro da div #root
```

---

### 3.3. `frontend/src/main.jsx`

Esse é o principal arquivo do frontend.

Ele contém:

- dados fixos das unidades acadêmicas;
- cursos da UFOP;
- base de estimativa de estudantes;
- lógica de cálculo de votos e adesão;
- abas do sistema;
- painel principal;
- mapa dos cursos;
- cenários;
- demandas;
- tarefas;
- tela de IA;
- comunicação com o backend;
- salvamento automático no backend.

É nele que o componente principal `App` é definido.

---

### 3.4. Comunicação do frontend com o backend

No topo do `main.jsx`, existe uma configuração parecida com esta:

```js
const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  `${window.location.protocol}//${window.location.hostname}:3001`
).replace(/\/$/, '');
```

Isso define onde o backend está rodando.

Se existir um `.env` no frontend com:

```env
VITE_API_BASE_URL=http://localhost:3001
```

o frontend usará esse endereço.

Se não existir, ele tenta montar automaticamente a URL com o mesmo host do navegador e porta `3001`.

Exemplo local:

```txt
frontend: http://localhost:5173
backend:  http://localhost:3001
```

Exemplo em EC2:

```txt
frontend: http://IP_DA_EC2:5173
backend:  http://IP_DA_EC2:3001
```

---

### 3.5. Função `backendFetch`

O frontend usa uma função auxiliar para conversar com o backend:

```js
async function backendFetch(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data?.error || 'Erro de comunicação com o backend.');
  }

  return data;
}
```

Essa função centraliza as chamadas HTTP.

Em vez de escrever `fetch` várias vezes, o sistema chama:

```js
backendFetch('/api/state')
backendFetch('/api/state', { method: 'PUT', body: JSON.stringify(...) })
backendFetch('/api/ai/generate', { method: 'POST', body: JSON.stringify(...) })
```

---

## 4. Backend

O backend fica na pasta:

```txt
backend/
```

Ele é responsável por:

- abrir a API HTTP;
- ler o `db.json`;
- salvar alterações no `db.json`;
- resetar o `db.json`;
- chamar a API da Groq;
- proteger a chave da IA no `.env`.

---

### 4.1. Tecnologias do backend

- Node.js
- Express
- CORS
- Dotenv
- File System API (`fs/promises`)
- Fetch nativo do Node 20+

---

### 4.2. `backend/src/server.js`

Esse é o arquivo principal do backend.

Ele:

1. Carrega as variáveis do `.env`.
2. Configura porta e host.
3. Configura CORS.
4. Configura leitura de JSON.
5. Garante que o `db.json` exista.
6. Define as rotas da API.
7. Inicia o servidor.

Fluxo simplificado:

```txt
server.js inicia
    ↓
carrega .env
    ↓
configura Express
    ↓
garante existência do db.json
    ↓
abre rotas /api/...
    ↓
escuta na porta 3001
```

---

## 5. Banco de dados em arquivo: `db.json`

O arquivo:

```txt
backend/db.json
```

funciona como banco de dados simples.

Ele guarda informações como:

```json
{
  "caData": {},
  "scenarioNotes": "",
  "tasks": [],
  "demands": [],
  "aiBrief": "",
  "updatedAt": null
}
```

---

### 5.1. Campos principais do `db.json`

| Campo | Função |
|---|---|
| `caData` | Guarda o mapeamento por curso |
| `scenarioNotes` | Guarda observações da aba de cenários |
| `tasks` | Guarda tarefas |
| `demands` | Guarda demandas |
| `aiBrief` | Guarda contexto complementar para a IA |
| `updatedAt` | Guarda a última data de atualização |

---

### 5.2. Como o salvamento acontece

Quando o usuário altera alguma coisa no frontend, o React atualiza o estado interno.

Depois de um pequeno intervalo, o frontend envia tudo para o backend:

```txt
Usuário altera algo
    ↓
React atualiza estado
    ↓
frontend chama PUT /api/state
    ↓
backend recebe os dados
    ↓
backend escreve no db.json
```

O backend salva usando escrita temporária:

```txt
db.json.tmp
    ↓
rename para db.json
```

Isso reduz o risco de corromper o arquivo se a escrita for interrompida.

---

## 6. Rotas da API

### 6.1. `GET /api/health`

Verifica se o backend está funcionando.

Exemplo:

```bash
curl http://localhost:3001/api/health
```

Resposta:

```json
{
  "ok": true,
  "dbFile": "/caminho/backend/db.json",
  "aiEnabled": true,
  "groqModel": "llama-3.3-70b-versatile",
  "now": "2026-05-31T00:00:00.000Z"
}
```

---

### 6.2. `GET /api/state`

Lê o conteúdo salvo no `db.json`.

Fluxo:

```txt
frontend abre
    ↓
GET /api/state
    ↓
backend lê db.json
    ↓
frontend preenche a tela
```

---

### 6.3. `PUT /api/state`

Salva o estado atual no `db.json`.

Fluxo:

```txt
frontend monta objeto com caData, tasks, demands etc.
    ↓
PUT /api/state
    ↓
backend valida estrutura
    ↓
backend escreve no db.json
```

---

### 6.4. `POST /api/state`

Faz a mesma coisa que o `PUT /api/state`.

Essa rota existe para compatibilidade.

---

### 6.5. `POST /api/state/reset`

Reinicia o `db.json`.

Ela apaga o estado salvo e volta para a estrutura padrão:

```json
{
  "caData": {},
  "scenarioNotes": "",
  "tasks": [],
  "demands": [],
  "aiBrief": "",
  "updatedAt": "data atual"
}
```

Essa rota é usada pelo botão de reset do sistema.

---

### 6.6. `POST /api/ai/generate`

Gera textos usando IA.

O frontend envia:

```json
{
  "prompt": "Texto com contexto e tarefa para a IA"
}
```

O backend envia esse prompt para a Groq e retorna:

```json
{
  "ok": true,
  "text": "Texto gerado pela IA",
  "model": "llama-3.3-70b-versatile"
}
```

---

## 7. Integração com IA

A IA é chamada pelo backend, não pelo frontend.

Isso é importante porque:

- a chave da API não aparece no navegador;
- o usuário não precisa colar chave na interface;
- o frontend fica mais simples;
- o backend controla o modelo usado;
- a aplicação fica mais segura.

---

### 7.1. Variáveis de IA

No arquivo:

```txt
backend/.env
```

ficam:

```env
GROQ_API_KEY=sua_chave_aqui
GROQ_MODEL=llama-3.3-70b-versatile
```

O backend lê essas variáveis e usa na rota:

```txt
POST /api/ai/generate
```

---

### 7.2. Fluxo da IA

```txt
Usuário clica em botão da aba IA
    ↓
frontend monta o prompt com dados do app
    ↓
frontend chama POST /api/ai/generate
    ↓
backend adiciona instrução de sistema
    ↓
backend chama a API da Groq
    ↓
Groq retorna o texto
    ↓
backend devolve o texto para o frontend
    ↓
frontend mostra o resultado na tela
```

---

## 8. Estado local e backend

O sistema também pode usar `localStorage` como fallback.

A ideia é:

- o backend é a fonte principal;
- o `localStorage` ajuda se o backend estiver temporariamente indisponível;
- quando o backend responde, os dados do `db.json` são carregados na tela.

Fluxo ao abrir o app:

```txt
App abre no navegador
    ↓
carrega cache local inicial
    ↓
chama GET /api/state
    ↓
se o backend responder, substitui pelo db.json
    ↓
se o backend falhar, mantém cache local temporariamente
```

---

## 9. Principais componentes lógicos do frontend

### 9.1. `ACADEMIC_UNITS`

Lista as unidades acadêmicas e seus cursos.

Exemplo:

```js
{
  id: 'EM',
  name: 'ESCOLA DE MINAS',
  courses: [
    'Eng. Civil',
    'Eng. de Minas',
    'Eng. Geológica'
  ]
}
```

---

### 9.2. `COURSE_ESTIMATE_BASIS`

Base de estimativa de estudantes por curso.

É usada para montar a base oficial inicial.

---

### 9.3. `buildOfficialBase()`

Monta o mapa inicial dos cursos.

Cada curso começa com:

```json
{
  "support": "Sem Contato",
  "students": 340,
  "adhesion": 0,
  "observations": "",
  "contact": "",
  "lastContact": "",
  "nextAction": ""
}
```

---

### 9.4. `normalizeCaData()`

Garante que os dados carregados do `db.json` estejam no formato correto.

Isso evita que o sistema quebre se algum campo estiver faltando.

---

### 9.5. `stats`

Calcula os indicadores principais:

- total de estudantes;
- projeção de votos;
- meta de 50% + 1;
- estudantes da Escola de Minas;
- diferença para a meta;
- progresso em porcentagem.

---

### 9.6. `courseRows`

Transforma os dados dos cursos em linhas usadas pela interface.

Cada linha contém:

- unidade;
- curso;
- apoio;
- estudantes;
- adesão;
- votos projetados;
- potencial não convertido.

---

### 9.7. `handleAiAction()`

Gera os prompts da IA.

Ele monta tarefas como:

- relatório estratégico;
- mensagem de WhatsApp;
- pitch público;
- pauta de reunião;
- post de Instagram.

Depois envia o prompt para:

```txt
POST /api/ai/generate
```

---

## 10. Segurança

Pontos importantes:

- A chave da IA fica apenas em `backend/.env`.
- O frontend não deve armazenar API key.
- O `.env` não deve ser enviado para GitHub público.
- O `db.json` pode conter dados internos da campanha, então deve ser protegido.
- Se a aplicação for publicada, o ideal é restringir o CORS.
- Em produção, evitar `CORS_ORIGIN=*` se o sistema tiver dados sensíveis.

---

## 11. Limitações da arquitetura atual

A arquitetura atual é simples e adequada para uso pequeno ou médio.

Limitações:

- `db.json` não é ideal para muitos usuários editando ao mesmo tempo.
- Não há login/autenticação.
- Não há histórico de alterações.
- Não há controle de permissões.
- Não há banco relacional.
- Se duas pessoas salvarem ao mesmo tempo, uma pode sobrescrever a alteração da outra.

Para uma versão futura mais robusta, seria interessante considerar:

- autenticação de usuários;
- banco SQLite, PostgreSQL ou MongoDB;
- logs de alteração;
- backups automáticos;
- deploy com PM2;
- Nginx como proxy reverso;
- HTTPS com Certbot.

---

## 12. Deploy sugerido em EC2

### 12.1. Modo simples

Rodar backend e frontend separadamente:

```txt
backend:  porta 3001
frontend: porta 5173
```

Comandos:

```bash
cd backend
npm install
npm run start
```

Outro terminal:

```bash
cd frontend
npm install
npm run dev -- --host 0.0.0.0
```

Acesso:

```txt
http://IP_DA_EC2:5173
```

---

### 12.2. Modo mais adequado para produção

1. Gerar build do frontend:

```bash
cd frontend
npm run build
```

2. Servir a pasta `frontend/dist`.

3. Manter o backend rodando com PM2:

```bash
npm install -g pm2
cd backend
pm2 start src/server.js --name mapeamento-ufop-backend
pm2 save
```

4. Configurar Nginx como proxy reverso.

Estrutura final sugerida:

```txt
https://seudominio.com/          -> frontend
https://seudominio.com/api/...   -> backend
```

---

## 13. Resumo do funcionamento

```txt
1. Usuário abre o frontend.
2. React carrega a interface.
3. Frontend busca dados no backend.
4. Backend lê o db.json.
5. Usuário altera dados.
6. Frontend envia PUT /api/state.
7. Backend grava no db.json.
8. Usuário usa IA.
9. Frontend envia prompt para backend.
10. Backend consulta Groq.
11. Backend devolve texto.
12. Frontend mostra o resultado.
```

---

## 14. Arquivos mais importantes

| Arquivo | Função |
|---|---|
| `frontend/index.html` | Página HTML base |
| `frontend/src/main.jsx` | Aplicação React principal |
| `frontend/package.json` | Dependências e scripts do frontend |
| `backend/src/server.js` | Servidor Express e rotas da API |
| `backend/db.json` | Banco de dados em arquivo |
| `backend/.env` | Variáveis sensíveis do backend |
| `backend/package.json` | Dependências e scripts do backend |
| `READ.md` | Instruções gerais de uso |
| `arquiteure.md` | Explicação técnica da arquitetura |

---

## 15. Observação sobre o nome do arquivo

O nome pedido foi:

```txt
arquiteure.md
```

O nome mais comum seria:

```txt
arquitetura.md
```

Mas este documento foi nomeado conforme solicitado.
