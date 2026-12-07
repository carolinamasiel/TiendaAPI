import { Router } from "express";
import { obtenerCarrito, agregarProducto, actualizarCantidad, quitarProducto } from "../controllers/carritoController.js";
import { authenticate } from "../middlewares/authenticate.js";

const router = Router();

router.get("/", authenticate, obtenerCarrito);
router.post("/", authenticate, agregarProducto);
router.patch("/:idProducto", authenticate, actualizarCantidad);
router.delete("/:idProducto", authenticate, quitarProducto);
export default router;