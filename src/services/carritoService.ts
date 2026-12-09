import { prisma } from "../lib/prisma.js";
import { AppError } from "../errors/index.js";

export async function getCarritoByUserId(userId: number) {
    const cliente = await prisma.clientes.findUnique({
        where: { id_usuario: userId },
        select: { id_cliente: true },
    });

    if (!cliente) {
        throw new AppError("Esta cuenta no tiene un perfil de cliente", 403);
    }

    return prisma.carrito.findFirst({
        where: {
            id_cliente: cliente.id_cliente,
            estado: "activo",
        },
        orderBy: { id_carrito: "desc" },
        include: {
            detalle_carrito: {
                include: { productos: true },
            },
        },
    });
}
export async function agregarProductoAlCarrito(
    userId: number,
    idProducto: number,
    cantidad: number
) {
    return prisma.$transaction(async (tx) => {
        // Las solicitudes del mismo cliente se procesan una a la vez.
        const [cliente] = await tx.$queryRaw<{ id_cliente: number }[]>`
            SELECT id_cliente
            FROM public.clientes
            WHERE id_usuario = ${userId}
            FOR UPDATE
        `;

        if (!cliente) {
            throw new AppError("Esta cuenta no tiene un perfil de cliente", 403);
        }

        const producto = await tx.productos.findUnique({
            where: { id_producto: idProducto },
            select: { stock: true, activo: true },
        });

        if (!producto?.activo) {
            throw new AppError("Producto no encontrado", 404);
        }

        let carrito = await tx.carrito.findFirst({
            where: { id_cliente: cliente.id_cliente, estado: "activo" },
            orderBy: { id_carrito: "desc" },
            select: { id_carrito: true },
        });

        if (!carrito) {
            carrito = await tx.carrito.create({
                data: {
                    id_cliente: cliente.id_cliente,
                    estado: "activo",
                    fecha: new Date(),
                },
                select: { id_carrito: true },
            });
        }

        const claveDetalle = {
            id_carrito_id_producto: {
                id_carrito: carrito.id_carrito,
                id_producto: idProducto,
            },
        };

        const detalle = await tx.detalle_carrito.findUnique({
            where: claveDetalle,
            select: { cantidad: true },
        });

        const cantidadTotal = (detalle?.cantidad ?? 0) + cantidad;

        if (cantidadTotal > producto.stock) {
            throw new AppError("La cantidad supera el stock disponible", 409);
        }

        return tx.detalle_carrito.upsert({
            where: claveDetalle,
            create: {
                id_carrito: carrito.id_carrito,
                id_producto: idProducto,
                cantidad: cantidadTotal,
            },
            update: { cantidad: cantidadTotal },
            include: { productos: true },
        });
    });
}

export async function cambiarDetalleDelCarrito(
    userId: number,
    idProducto: number,
    cantidad: number | null
) {
    return prisma.$transaction(async (tx) => {
        // Usamos el mismo bloqueo que al agregar productos al carrito.
        const [cliente] = await tx.$queryRaw<{ id_cliente: number }[]>`
            SELECT id_cliente
            FROM public.clientes
            WHERE id_usuario = ${userId}
            FOR UPDATE
        `;

        if (!cliente) {
            throw new AppError("Esta cuenta no tiene un perfil de cliente", 403);
        }

        const carrito = await tx.carrito.findFirst({
            where: { id_cliente: cliente.id_cliente, estado: "activo" },
            orderBy: { id_carrito: "desc" },
            select: { id_carrito: true },
        });

        if (!carrito) {
            throw new AppError("No hay un carrito activo", 404);
        }

        const where = {
            id_carrito_id_producto: {
                id_carrito: carrito.id_carrito,
                id_producto: idProducto,
            },
        };

        const detalle = await tx.detalle_carrito.findUnique({
            where,
            include: { productos: true },
        });

        if (!detalle) {
            throw new AppError("El producto no está en tu carrito", 404);
        }

        if (cantidad === null) {
            await tx.detalle_carrito.delete({ where });
            return null;
        }

        if (!detalle.productos.activo || cantidad > detalle.productos.stock) {
            throw new AppError("El producto no está disponible en esa cantidad", 409);
        }

        return tx.detalle_carrito.update({
            where,
            data: { cantidad },
            include: { productos: true },
        });
    });
}