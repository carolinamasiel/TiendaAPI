import { prisma } from "../lib/prisma.js";

export async function getProductos(incluirInactivos = false) {
    return prisma.productos.findMany({
        where: incluirInactivos ? {} : { activo: true },
        include: { categorias: true },
        orderBy: { id_producto: "asc" },
    });
}

export async function getProductoById(id: number) {
    return prisma.productos.findUnique({
        where: { id_producto: id, activo: true },
        include: { categorias: true },
    });
}
export function getCategorias() {
    return prisma.categorias.findMany({ orderBy: { nombre: "asc" } });
}

type ProductoInput = {
    codigo: string;
    nombre: string;
    id_categoria: number;
    precio: string;
    stock: number;
    imagen: string | null;
    activo: boolean;
};

export function guardarProducto(data: ProductoInput, id?: number) {
    return id === undefined
        ? prisma.productos.create({ data })
        : prisma.productos.update({ where: { id_producto: id }, data });
}
