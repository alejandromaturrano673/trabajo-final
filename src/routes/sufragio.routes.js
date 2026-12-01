const { Router } = require("express");
const controller = require("../controllers/sufragio.controller");

const router = Router();

router.get("/habilitacion", controller.habilitacion);
router.post("/", controller.votar);

module.exports = router;
