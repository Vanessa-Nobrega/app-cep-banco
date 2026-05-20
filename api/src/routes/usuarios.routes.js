const express = require('express');

const {
  listarUsuarios,
  criarUsuario,
  atualizarUsuario,
  deletarUsuario
} = require('../controllers/usuarios.controller');

const router = express.Router();

router.get('/', listarUsuarios);
router.post('/', criarUsuario);
router.put('/:id', atualizarUsuario);
router.delete('/:id', deletarUsuario);

module.exports = router;