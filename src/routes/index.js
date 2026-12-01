const { Router } = require("express");

const productoRoutes = require("./producto.routes");
const clienteRoutes = require("./cliente.routes");
const proveedorRoutes = require("./proveedor.routes");
const tiendaRoutes = require("./tienda.routes");
const personaRoutes = require("./persona.routes");
const procesoRoutes = require("./proceso.routes");
const candidatoRoutes = require("./candidato.routes");
const propuestaRoutes = require("./propuesta.routes");
const votoRoutes = require("./voto.routes");
const sufragioRoutes = require("./sufragio.routes");
const resultadoRoutes = require("./resultado.routes");

const router = Router();

router.use("/productos", productoRoutes);
router.use("/clientes", clienteRoutes);
router.use("/proveedores", proveedorRoutes);
router.use("/tiendas", tiendaRoutes);
router.use("/personas", personaRoutes);
router.use("/procesos", procesoRoutes);
router.use("/candidatos", candidatoRoutes);
router.use("/propuestas", propuestaRoutes);
router.use("/votos", votoRoutes);
router.use("/sufragio", sufragioRoutes);
router.use("/resultados", resultadoRoutes);

module.exports = router;
