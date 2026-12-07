import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma.js";
import type { RegisterInput } from "../validators/registerSchema.js";
import type { LoginInput } from "../validators/loginSchema.js";
import { signAccessToken, ACCESS_TOKEN_EXPIRES_IN } from "../lib/jwt.js";

export async function registerCustomer(input: RegisterInput) {
    const passwordHash = await bcrypt.hash(input.password, 12);

    return prisma.$transaction(async (tx) => {
        const customerRole = await tx.roles.findUnique({
            where: { nombre: "customer" },
            select: { id_rol: true, estado: true },
        });

        if (!customerRole || customerRole.estado !== "activo") {
            throw new Error("El rol customer no esta disponible");
        }

        const user = await tx.usuarios.create({
            data: {
                nombre_usuario: input.email,
                correo: input.email,
                contrasena: passwordHash,
                rol: "customer",
                estado: "activo",
                clientes: {
                    create: {
                        nombres: input.first_name,
                        apellidos: input.last_name,
                        telefono: input.phone ?? null,
                    },
                },
            },
            select: {
                id_usuario: true,
                clientes: {
                    select: {
                        nombres: true,
                        apellidos: true,
                    },
                },
                correo: true,
                creado_en: true,
            },
        });

        await tx.roles_usuario.create({
            data: {
                id_usuario: user.id_usuario,
                id_rol: customerRole.id_rol,
            },
        });

        return {
            id: user.id_usuario,
            first_name: input.first_name,
            last_name: input.last_name,
            email: user.correo,
            created_at: user.creado_en,
            role: "customer",
        };
    });
}

export async function loginUser(input: LoginInput) {
    const user = await prisma.usuarios.findUnique({
        where: {
            correo: input.email,
        },
        select: {
            id_usuario: true,
            clientes: {
                select: {
                    nombres: true,
                    apellidos: true,
                },
            },
            correo: true,
            contrasena: true,
            estado: true,
            roles_usuario: {
                where: {
                    roles: {
                        estado: "activo",
                    },
                },
                select: {
                    roles: {
                        select: {
                            nombre: true,
                        },
                    },
                },
            },
        },
    });

    // Se utiliza un hash de referencia para no omitir
    // la comparación bcrypt cuando el usuario no existe.
    const dummyHash =
        "$2b$12$C6UzMDM.H6dfI/f/IKcEe06cQXU6V2p7YQ4QW4wP3E2s0jR9Y6G6S";

    const passwordValid = await bcrypt.compare(
        input.password,
        user?.contrasena ?? dummyHash
    );

    if (!user || !passwordValid || user.estado !== "activo") {
        return null;
    }

    const roles = user.roles_usuario.map(
        (assignment) => assignment.roles.nombre
    );

    const accessToken = signAccessToken(user.id_usuario);

    return {
        access_token: accessToken,
        token_type: "Bearer" as const,
        expires_in: ACCESS_TOKEN_EXPIRES_IN,
        user: {
            id: user.id_usuario,
            first_name: user.clientes?.nombres ?? null,
            last_name: user.clientes?.apellidos ?? null,
            email: user.correo,
            roles,
        },
    };
}

export async function getAuthenticatedUser(userId: number) {
    const user = await prisma.usuarios.findUnique({
        where: { id_usuario: userId },
        select: {
            id_usuario: true,
            clientes: {
                select: {
                    nombres: true,
                    apellidos: true,
                    telefono: true,
                },
            },
            correo: true,
            estado: true,
            creado_en: true,
            roles_usuario: {
                where: {
                    roles: {
                        estado: "activo",
                    },
                },
                select: {
                    roles: {
                        select: {
                            nombre: true,
                        },
                    },
                },
            },
        },
    });

    if (!user || user.estado !== "activo") {
        return null;
    }

    return {
        id: user.id_usuario,
        first_name: user.clientes?.nombres ?? null,
        last_name: user.clientes?.apellidos ?? null,
        email: user.correo,
        phone: user.clientes?.telefono ?? null,
        created_at: user.creado_en,
        roles: user.roles_usuario.map(
            (assignment) => assignment.roles.nombre
        ),
    };
}