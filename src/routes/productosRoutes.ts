import { authenticate } from "../middlewares/authenticate.js";
import { Router } from "express";
import {
    listarProductos,
    listarProductosAdmin,
    crearProducto,
    actualizarProducto,
    autorizarAdminProductos,
    obtenerProducto,
} from "../controllers/productosController.js";

const router = Router();

router.get("/", listarProductos);
router.get("/admin", authenticate, autorizarAdminProductos, listarProductosAdmin);
router.post("/", authenticate, autorizarAdminProductos, crearProducto);
router.put("/:id", authenticate, autorizarAdminProductos, actualizarProducto);
router.get("/:id", obtenerProducto);

export default router;