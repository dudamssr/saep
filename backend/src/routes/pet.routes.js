
const express = require("express");
const router = express.Router();

const petController = require("../controllers/pet.controller");

router.post("/", petController.cadastrar);
router.get("/", petController.listar);
router.get("/:id", petController.buscarPorId);
router.put("/:id", petController.atualizar);
router.delete("/:id", petController.excluir);

module.exports = router;
