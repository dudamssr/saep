
const express = require("express");
const router = express.Router();

const agendamentoController = require("../controllers/agendamento.controller");

router.post("/", agendamentoController.cadastrar);
router.get("/", agendamentoController.listar);
router.get("/:id", agendamentoController.buscarPorId);
router.put("/:id", agendamentoController.atualizar);
router.delete("/:id", agendamentoController.excluir);

module.exports = router;
