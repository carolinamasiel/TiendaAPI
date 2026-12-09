import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import type { RequestHandler } from "express";
import { AppError } from "../errors/index.js";
import {
    getProductos,
    getCategorias,
    guardarProducto,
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
const productoSchema = z.strictObject({
    codigo: z.string().trim().min(1).max(50),
    nombre: z.string().trim().min(1).max(150),
    id_categoria: z.number().int().positive().max(2147483647),
    precio: z.string().regex(/^\d{1,10}(\.\d{1,2})?$/).refine((precio) => Number(precio) > 0),
    stock: z.number().int().min(0).max(2147483647),
    imagen: z.string().max(480000)
        .regex(/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/).nullable(),
    activo: z.boolean(),
});

export const autorizarAdminProductos: RequestHandler = async (_req, res, next) => {
    const userId = res.locals.auth.userId as number;
    const administrador = await prisma.usuarios.findFirst({
        where: {
            id_usuario: userId,
            estado: "activo",
            roles_usuario: { some: { roles: { nombre: "admin", estado: "activo" } } },
        },
        select: { id_usuario: true },
    });

    if (!administrador) {
        throw new AppError("Necesitás el rol admin para gestionar productos", 403);
    }

    next();
};

export const listarProductosAdmin: RequestHandler = async (_req, res) => {
    const [productos, categorias] = await Promise.all([getProductos(true), getCategorias()]);
    res.json({ success: true, data: { productos, categorias } });
};

export const crearProducto: RequestHandler = async (req, res) => {
    const producto = await guardarProducto(productoSchema.parse(req.body));
    res.status(201).json({ success: true, data: producto });
};

export const actualizarProducto: RequestHandler = async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
        throw new AppError("El ID del producto no es válido", 400);
    }

    const producto = await guardarProducto(productoSchema.parse(req.body), id);
    res.json({ success: true, data: producto });
};
