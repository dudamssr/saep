const express = require("express");
const router = express.Router();

const usuarioController = require("../controllers/usuario.controller");

router.post("/cadastrar", usuarioController.cadastrar);
router.post("/login", usuarioController.login);
router.get("/", usuarioController.listar);
router.get("/:id", usuarioController.buscarPorId);

module.exports = router;