const { db } = require('../database/sqlite');

function listarUsuariosSQLite() {
  return new Promise((resolve, reject) => {
    db.all('SELECT * FROM USUARIO', [], (error, rows) => {
      if (error) reject(error);
      else resolve(rows);
    });
  });
}

function criarUsuarioSQLite(usuario) {
  return new Promise((resolve, reject) => {
    const sql = `
      INSERT INTO USUARIO (
        NOME_US,
        EMAIL_US,
        CEP_US,
        LOGRADOURO_US,
        NUMERO_US,
        COMPLEMENTO_US,
        BAIRRO_US,
        CIDADE_US,
        ESTADO_US
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.run(
      sql,
      [
        usuario.nome,
        usuario.email,
        usuario.cep,
        usuario.logradouro,
        usuario.numero,
        usuario.complemento,
        usuario.bairro,
        usuario.cidade,
        usuario.estado
      ],
      function (error) {
        if (error) reject(error);
        else resolve({ id: this.lastID, ...usuario });
      }
    );
  });
}

function atualizarUsuarioSQLite(id, usuario) {
  return new Promise((resolve, reject) => {
    const sql = `
      UPDATE USUARIO SET
        NOME_US = ?,
        EMAIL_US = ?,
        CEP_US = ?,
        LOGRADOURO_US = ?,
        NUMERO_US = ?,
        COMPLEMENTO_US = ?,
        BAIRRO_US = ?,
        CIDADE_US = ?,
        ESTADO_US = ?
      WHERE ID_US = ?
    `;

    db.run(
      sql,
      [
        usuario.nome,
        usuario.email,
        usuario.cep,
        usuario.logradouro,
        usuario.numero,
        usuario.complemento,
        usuario.bairro,
        usuario.cidade,
        usuario.estado,
        id
      ],
      function (error) {
        if (error) reject(error);
        else resolve({ id, alterados: this.changes });
      }
    );
  });
}

function deletarUsuarioSQLite(id) {
  return new Promise((resolve, reject) => {
    db.run('DELETE FROM USUARIO WHERE ID_US = ?', [id], function (error) {
      if (error) reject(error);
      else resolve({ id, deletados: this.changes });
    });
  });
}

module.exports = {
  listarUsuariosSQLite,
  criarUsuarioSQLite,
  atualizarUsuarioSQLite,
  deletarUsuarioSQLite
};