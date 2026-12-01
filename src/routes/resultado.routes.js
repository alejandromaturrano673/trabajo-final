const { Router } = require("express");
const controller = require("../controllers/resultado.controller");

const router = Router();

router.get("/", controller.consultar);

module.exports = router;
