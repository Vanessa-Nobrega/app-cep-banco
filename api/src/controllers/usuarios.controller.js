const {
  listarUsuariosSQLite,
  criarUsuarioSQLite,
  atualizarUsuarioSQLite,
  deletarUsuarioSQLite
} = require('../repositories/sqlite.repository');

const {
  listarUsuariosMongo,
  criarUsuarioMongo,
  atualizarUsuarioMongo,
  deletarUsuarioMongo
} = require('../repositories/mongo.repository');

function escolherBanco(req) {
  return req.query.db || 'sqlite';
}

async function listarUsuarios(req, res) {
  try {
    const banco = escolherBanco(req);

    if (banco === 'mongo') {
      const usuarios = await listarUsuariosMongo();
      return res.json(usuarios);
    }

    const usuarios = await listarUsuariosSQLite();
    return res.json(usuarios);
  } catch (error) {
    return res.status(500).json({ erro: error.message });
  }
}

async function criarUsuario(req, res) {
  try {
    const banco = escolherBanco(req);
    const usuario = req.body;

    if (banco === 'mongo') {
      const novoUsuario = await criarUsuarioMongo(usuario);
      return res.status(201).json(novoUsuario);
    }

    const novoUsuario = await criarUsuarioSQLite(usuario);
    return res.status(201).json(novoUsuario);
  } catch (error) {
    return res.status(500).json({ erro: error.message });
  }
}

async function atualizarUsuario(req, res) {
  try {
    const banco = escolherBanco(req);
    const { id } = req.params;
    const usuario = req.body;

    if (banco === 'mongo') {
      const usuarioAtualizado = await atualizarUsuarioMongo(id, usuario);
      return res.json(usuarioAtualizado);
    }

    const resultado = await atualizarUsuarioSQLite(id, usuario);
    return res.json(resultado);
  } catch (error) {
    return res.status(500).json({ erro: error.message });
  }
}

async function deletarUsuario(req, res) {
  try {
    const banco = escolherBanco(req);
    const { id } = req.params;

    if (banco === 'mongo') {
      const usuarioDeletado = await deletarUsuarioMongo(id);
      return res.json(usuarioDeletado);
    }

    const resultado = await deletarUsuarioSQLite(id);
    return res.json(resultado);
  } catch (error) {
    return res.status(500).json({ erro: error.message });
  }
}

module.exports = {
  listarUsuarios,
  criarUsuario,
  atualizarUsuario,
  deletarUsuario
};