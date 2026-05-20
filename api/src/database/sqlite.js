const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('./usuarios.db');

function criarTabelaSQLite() {
  db.run(`
    CREATE TABLE IF NOT EXISTS USUARIO (
      ID_US INTEGER PRIMARY KEY AUTOINCREMENT,
      NOME_US TEXT,
      EMAIL_US TEXT,
      CEP_US TEXT,
      LOGRADOURO_US TEXT,
      NUMERO_US TEXT,
      COMPLEMENTO_US TEXT,
      BAIRRO_US TEXT,
      CIDADE_US TEXT,
      ESTADO_US TEXT
    )
  `);

  console.log('Tabela SQLite criada/verificada!');
}

module.exports = {
  db,
  criarTabelaSQLite
};