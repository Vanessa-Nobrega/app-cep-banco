# App CEP - React Native + SQLite + MongoDB

Aplicativo mobile desenvolvido com **React Native + Expo**, integração com a **API ViaCEP** e persistência de dados utilizando **SQLite local** e **MongoDB via API Node.js/Express**.

---

## Funcionalidades

 Cadastro de usuários  
 Busca automática de endereço pelo CEP usando ViaCEP  
 CRUD completo:
- Criar
- Listar
- Editar
- Excluir

 Escolha dinâmica do banco de dados:
- SQLite Local
- MongoDB API

 Integração com API REST  
 Interface mobile funcional  
 Persistência relacional e não relacional

---

## Tecnologias utilizadas

### Mobile
- React Native
- Expo
- Expo SQLite
- Expo Constants
- API ViaCEP

### Backend
- Node.js
- Express
- MongoDB Atlas
- Mongoose
- SQLite3
- CORS
- Dotenv
- Nodemon

---

## Estrutura do projeto

```txt
app-cep-fullstack/
│
├── api/
│   ├── server.js
│   ├── package.json
│   ├── .env
│   └── src/
│       ├── controllers/
│       │   └── usuarios.controller.js
│       │
│       ├── database/
│       │   ├── mongo.js
│       │   └── sqlite.js
│       │
│       ├── models/
│       │   └── UsuarioMongo.js
│       │
│       ├── repositories/
│       │   ├── mongo.repository.js
│       │   └── sqlite.repository.js
│       │
│       └── routes/
│           └── usuarios.routes.js
│
├── src/
│   ├── database/
│   │   └── Banco.js
│   │
│   └── services/
│       └── api.js
│
├── App.js
├── package.json
└── README.md
```

---

## Configuração do MongoDB

Criar uma conta no MongoDB Atlas:

https://www.mongodb.com/atlas

Criar:

- Cluster
- Database User
- Network Access

Obter a string de conexão padrão:

```env
MONGO_URI=mongodb://usuario:senha@host/appcep
```

---

## Configuração do backend

Entre na pasta da API:

```bash
cd api
```

Instale as dependências:

```bash
npm install
```

Crie o arquivo `.env`:

```env
PORT=3000
MONGO_URI=sua_string_de_conexao_mongodb
```

Exemplo:

```env
PORT=3000
MONGO_URI=mongodb://appcep:senha@host/appcep
```

Execute a API:

```bash
npm run dev
```

Saída esperada:

```txt
MongoDB conectado com sucesso!
Tabela SQLite criada/verificada!
API rodando na porta 3000
```

---

## Rotas da API

### Teste da API

```http
GET /
```

Retorno:

```json
{
  "mensagem": "API ViaCEP + SQLite + MongoDB funcionando"
}
```

---

### Listar usuários

SQLite:

```http
GET /usuarios?db=sqlite
```

MongoDB:

```http
GET /usuarios?db=mongo
```

---

### Criar usuário

SQLite:

```http
POST /usuarios?db=sqlite
```

MongoDB:

```http
POST /usuarios?db=mongo
```

Body:

```json
{
  "nome": "Vanessa",
  "email": "vanessa@email.com",
  "cep": "18117229",
  "logradouro": "Rua Exemplo",
  "numero": "123",
  "complemento": "Casa",
  "bairro": "Centro",
  "cidade": "Sorocaba",
  "estado": "SP"
}
```

---

### Atualizar usuário

SQLite:

```http
PUT /usuarios/:id?db=sqlite
```

MongoDB:

```http
PUT /usuarios/:id?db=mongo
```

---

### Excluir usuário

SQLite:

```http
DELETE /usuarios/:id?db=sqlite
```

MongoDB:

```http
DELETE /usuarios/:id?db=mongo
```

---

## Configuração do app mobile

Na raiz do projeto:

```bash
npm install
```

Instale dependências Expo:

```bash
npx expo install
```

Crie:

```txt
src/services/api.js
```

Conteúdo:

```js
import Constants from 'expo-constants';

const host = Constants.expoConfig.hostUri.split(':')[0];
const API_URL = `http://${host}:3000`;

export { API_URL };
```

Essa configuração detecta automaticamente o IP da máquina.

---

## Executando o projeto

### Backend

Abra terminal 1:

```bash
cd api
npm run dev
```

---

### Mobile

Abra terminal 2:

```bash
npx expo start
```

Abrir com:

- Expo Go no celular
ou
- Emulador Android

---

## Como testar

1. Abrir o aplicativo
2. Escolher banco:

```txt
SQLite Local
```

ou

```txt
MongoDB API
```

3. Informar:

- Nome
- E-mail
- CEP

4. Clicar:

```txt
Buscar CEP
```

5. Completar:

- Número
- Complemento

6. Salvar

7. Testar:

- edição
- exclusão
- troca entre bancos

---

## Observações

- SQLite funciona localmente no dispositivo
- MongoDB funciona via API Express
- A escolha do banco é dinâmica via:

```txt
?db=sqlite
```

ou

```txt
?db=mongo
```

- O projeto não deve ser executado no navegador, pois o `expo-sqlite` pode gerar incompatibilidade no ambiente web.

---

## Autor

Projeto desenvolvido para avaliação prática utilizando:

- React Native
- SQLite
- MongoDB
- API REST
- ViaCEP
