import { prisma } from "../lib/prisma.js";

export async function getProductos() {
    return prisma.productos.findMany({
        include: { categorias: true },
        orderBy: { id_producto: "asc" },
    });
}

export async function getProductoById(id: number) {
    return prisma.productos.findUnique({
        where: { id_producto: id },
        include: { categorias: true },
    });
}