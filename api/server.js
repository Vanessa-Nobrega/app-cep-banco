require('dotenv').config();

const express = require('express');
const cors = require('cors');

const usuariosRoutes = require('./src/routes/usuarios.routes');
const { conectarMongo } = require('./src/database/mongo');
const { criarTabelaSQLite } = require('./src/database/sqlite');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/usuarios', usuariosRoutes);

app.get('/', (req, res) => {
  res.json({
    mensagem: 'API ViaCEP + SQLite + MongoDB funcionando'
  });
});

async function iniciarServidor() {
  await conectarMongo();
  criarTabelaSQLite();

  const porta = process.env.PORT || 3000;

  app.listen(porta, () => {
    console.log(`API rodando na porta ${porta}`);
  });
}

iniciarServidor();