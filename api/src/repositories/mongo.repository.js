const UsuarioMongo = require('../models/UsuarioMongo');

async function listarUsuariosMongo() {
  return await UsuarioMongo.find();
}

async function criarUsuarioMongo(usuario) {
  return await UsuarioMongo.create(usuario);
}

async function atualizarUsuarioMongo(id, usuario) {
  return await UsuarioMongo.findByIdAndUpdate(id, usuario, { new: true });
}

async function deletarUsuarioMongo(id) {
  return await UsuarioMongo.findByIdAndDelete(id);
}

module.exports = {
  listarUsuariosMongo,
  criarUsuarioMongo,
  atualizarUsuarioMongo,
  deletarUsuarioMongo
};