import type { RequestHandler } from "express";
import { AppError } from "../errors/index.js";
import {
    getProductos,
    getProductoById,
} from "../services/productosService.js";

export const listarProductos: RequestHandler = async (_req, res) => {
    const productos = await getProductos();

    res.status(200).json({
        success: true,
        data: productos,
    });
};

export const obtenerProducto: RequestHandler = async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
        throw new AppError("El ID del producto no es válido", 400);
    }

    const producto = await getProductoById(id);

    if (!producto) {
        throw new AppError("Producto no encontrado", 404);
    }

    res.status(200).json({
        success: true,
        data: producto,
    });
};