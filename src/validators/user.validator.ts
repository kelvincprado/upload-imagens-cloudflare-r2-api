import z from "zod";

export const createUserSchema = z.object({
    name: z.string().min(2, 'Nome é obrigatório').max(255),
    email: z.email('Formato de e-mail inválido'),
    avatar: z.string().optional(),
});

export const userIdSchema = z.object({
    id: z.uuid('Formato de Id de usuário inválido')
});

export const updateUserSchema = z.object({
    name: z.string().min(2, 'Nome é obrigatório').max(255).optional(),
    email: z.email('Formato de e-mail inválido').optional(),
    avatar: z.string().nullable().optional(),
})