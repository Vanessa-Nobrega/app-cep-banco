import * as SQLite from 'expo-sqlite';

async function Banco() {
  const bd = await SQLite.openDatabaseAsync('FatecV');
  console.log('Banco CRIADO !!!');
  return bd;
}

async function createTable(db) {
  try {
    await db.execAsync(`
      PRAGMA journal_mode = WAL;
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
      );
    `);
    console.log('Tabela CRIADA!!!');
  } catch (error) {
    console.log('Erro ao criar tabela', error);
  }
}

async function inserirUsuario(
  db,
  nome,
  email,
  cep,
  logradouro,
  numero,
  complemento,
  bairro,
  cidade,
  estado
) {
  try {
    const resultado = await db.runAsync(
      `INSERT INTO USUARIO
      (
        NOME_US,
        EMAIL_US,
        CEP_US,
        LOGRADOURO_US,
        NUMERO_US,
        COMPLEMENTO_US,
        BAIRRO_US,
        CIDADE_US,
        ESTADO_US
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      nome,
      email,
      cep,
      logradouro,
      numero,
      complemento,
      bairro,
      cidade,
      estado
    );

    console.log('Usuário inserido !!!', resultado);
    return resultado;
  } catch (error) {
    console.log('Erro ao inserir usuário', error);
  }
}

async function selectUsuarios(db) {
  try {
    const resultado = await db.getAllAsync('SELECT * FROM USUARIO');
    console.log('Usuários encontrados:', resultado);
    return resultado;
  } catch (error) {
    console.log('Erro ao exibir usuários', error);
    return [];
  }
}

async function atualizarUsuario(
  db,
  id,
  nome,
  email,
  cep,
  logradouro,
  numero,
  complemento,
  bairro,
  cidade,
  estado
) {
  try {
    const resultado = await db.runAsync(
      `UPDATE USUARIO SET
        NOME_US = ?,
        EMAIL_US = ?,
        CEP_US = ?,
        LOGRADOURO_US = ?,
        NUMERO_US = ?,
        COMPLEMENTO_US = ?,
        BAIRRO_US = ?,
        CIDADE_US = ?,
        ESTADO_US = ?
      WHERE ID_US = ?`,
      nome,
      email,
      cep,
      logradouro,
      numero,
      complemento,
      bairro,
      cidade,
      estado,
      id
    );

    console.log('Usuário atualizado com sucesso!', resultado);
    return resultado;
  } catch (error) {
    console.log('Erro ao atualizar usuário', error);
  }
}

async function deletaUsuario(db, id) {
  try {
    const resultado = await db.runAsync(
      'DELETE FROM USUARIO WHERE ID_US = ?',
      id
    );
    console.log('Deletado com sucesso', resultado);
    return resultado;
  } catch (error) {
    console.log('Erro ao deletar', error);
  }
}

export {
  Banco,
  createTable,
  inserirUsuario,
  selectUsuarios,
  atualizarUsuario,
  deletaUsuario,
};