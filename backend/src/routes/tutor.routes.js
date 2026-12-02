const express = require("express");
const router = express.Router();

const tutorController = require("../controllers/tutor.controller");

router.post("/cadastrar", tutorController.cadastrar);
router.get("/", tutorController.listar);
router.get("/:id", tutorController.buscarPorId);
router.put("/:id", tutorController.atualizar);
router.delete("/:id", tutorController.excluir);

module.exports = router;