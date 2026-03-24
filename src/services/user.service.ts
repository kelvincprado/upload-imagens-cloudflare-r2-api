import { Prisma } from "../generated/prisma/client";
import { prisma } from "../lib/prisma";
import { AppError } from "../utils/apperror";
import { deleteAvatar } from "./storage.service";

export const createUser = async (data: Prisma.UsersCreateInput) => {
    const existingUser = await prisma.users.findUnique({
        where: { email: data.email }
    });

    if (existingUser) {
        throw new AppError('Email já está em uso', 400);
    }

    return await prisma.users.create({
        data: {
            name: data.name,
            email: data.email,
            avatar: data.avatar
        }
    });
}

export const getUsers = async () => {
    const userList = await prisma.users.findMany();

    return userList.map(user => ({
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: `${process.env.CLOUDFLARE_PUBLIC_URL}/${user.avatar}`,
        createdAt: user.createdAt
    }))
}

export const updateUser = async (id: string, data: Partial<Prisma.UsersCreateInput>) => {
    const userToUpdate = await getUserById(id);
    if (!userToUpdate) throw new AppError('Usuário não encontrado', 404);

    if (data.email && data.email !== userToUpdate.email) {
        const emailInUse = await findUserByEmail(data.email);
        if (emailInUse) throw new AppError('E-mail já está em uso', 400);
    }

    const oldAvatar = userToUpdate.avatar;

    const result = await prisma.users.update({
        data: {
            name: data.name,
            email: data.email,
            avatar: data.avatar,
        },
        where: { id }
    });

    if (data.avatar && oldAvatar && data.avatar !== oldAvatar) {
        await deleteAvatar(oldAvatar);
    }

    return {
        id: result.id,
        name: result.name,
        email: result.email,
        avatar: result.avatar ? `${process.env.CLOUDFLARE_PUBLIC_URL}/${result.avatar}` : null,
        createdAt: result.createdAt
    };
}

export const deleteUser = async (id: string) => {
    const user = await getUserById(id);
    if (!user) throw new AppError('Usuário não encontrado', 404);

    if (user.avatar) {
        await deleteAvatar(user.avatar);
    }

    await prisma.users.delete({
        where: { id }
    });

    return true;
}

export const getUserById = async (id: string) => {
    return await prisma.users.findFirst({
        where: { id }
    })
}

export const findUserByEmail = async (email: string) => {
    return await prisma.users.findUnique({
        where: { email }
    });
}
