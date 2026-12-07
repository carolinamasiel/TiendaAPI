import type { RequestHandler } from "express";
import { AppError } from "../errors/index.js";
import {
    getCarritoByUserId,
    agregarProductoAlCarrito,
    cambiarDetalleDelCarrito,
} from "../services/carritoService.js";

export const obtenerCarrito: RequestHandler = async (_req, res) => {
    const auth = res.locals.auth as { userId: number } | undefined;

    if (!auth) {
        throw new AppError("Autenticación requerida", 401);
    }

    const carrito = await getCarritoByUserId(auth.userId);

    res.status(200).json({
        success: true,
        data: carrito,
    });
};
export const agregarProducto: RequestHandler = async (req, res) => {
    const auth = res.locals.auth as { userId: number } | undefined;

    if (!auth) {
        throw new AppError("Autenticación requerida", 401);
    }

    const { id_producto, cantidad } = req.body ?? {};

    if (
        !Number.isInteger(id_producto) || id_producto < 1 || id_producto > 2147483647 ||
        !Number.isInteger(cantidad) || cantidad < 1 || cantidad > 2147483647
    ) {
        throw new AppError("El ID del producto y la cantidad deben ser enteros positivos", 400);
    }

    const detalle = await agregarProductoAlCarrito(
        auth.userId,
        id_producto,
        cantidad
    );

    res.status(200).json({ success: true, data: detalle });
};

function esEnteroPositivo(valor: unknown): valor is number {
    return typeof valor === "number"
        && Number.isInteger(valor)
        && valor >= 1
        && valor <= 2147483647;
}

export const actualizarCantidad: RequestHandler = async (req, res) => {
    const auth = res.locals.auth as { userId: number } | undefined;

    if (!auth) {
        throw new AppError("Autenticación requerida", 401);
    }

    const idProducto = Number(req.params.idProducto);
    const cantidad: unknown = req.body?.cantidad;

    if (!esEnteroPositivo(idProducto) || !esEnteroPositivo(cantidad)) {
        throw new AppError("El ID y la cantidad deben ser enteros positivos", 400);
    }

    const detalle = await cambiarDetalleDelCarrito(
        auth.userId,
        idProducto,
        cantidad
    );

    res.status(200).json({ success: true, data: detalle });
};

export const quitarProducto: RequestHandler = async (req, res) => {
    const auth = res.locals.auth as { userId: number } | undefined;

    if (!auth) {
        throw new AppError("Autenticación requerida", 401);
    }

    const idProducto = Number(req.params.idProducto);

    if (!esEnteroPositivo(idProducto)) {
        throw new AppError("El ID del producto no es válido", 400);
    }

    await cambiarDetalleDelCarrito(auth.userId, idProducto, null);

    res.status(200).json({ success: true, data: null });
};