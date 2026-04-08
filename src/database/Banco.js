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
      CREATE TABLE IF NOT EXISTS USUARIO(
        ID_US INTEGER PRIMARY KEY AUTOINCREMENT,
        NOME_US TEXT NOT NULL,
        EMAIL_US TEXT NOT NULL,
        CEP_US TEXT,
        LOGRADOURO_US TEXT,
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

async function inserirUsuario(db, nome, email, cep, logradouro, bairro, cidade, estado) {
  try {
    await db.runAsync(
      `INSERT INTO USUARIO
      (NOME_US, EMAIL_US, CEP_US, LOGRADOURO_US, BAIRRO_US, CIDADE_US, ESTADO_US)
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [nome, email, cep, logradouro, bairro, cidade, estado]
    );
    console.log('Usuário inserido !!!');
  } catch (error) {
    console.log('Erro ao inserir usuário', error);
  }
}

async function selectUsuarios(db) {
  try {
    const resultado = await db.getAllAsync('SELECT * FROM USUARIO ORDER BY ID_US DESC');
    console.log('Usuários encontrados !!!');
    return resultado;
  } catch (error) {
    console.log('Erro ao exibir usuários', error);
    return [];
  }
}

async function selectUsuarioId(db, id) {
  try {
    const resultado = await db.getFirstAsync('SELECT * FROM USUARIO WHERE ID_US = ?', [id]);
    console.log('Usuário encontrado!!');
    return resultado;
  } catch (error) {
    console.log('Erro ao buscar usuário', error);
  }
}

async function deletaUsuario(db, id) {
  try {
    await db.runAsync('DELETE FROM USUARIO WHERE ID_US = ?', [id]);
    console.log('Deletado com sucesso');
  } catch (error) {
    console.log('Erro ao deletar', error);
  }
}

export { Banco, createTable, inserirUsuario, selectUsuarios, selectUsuarioId, deletaUsuario };
