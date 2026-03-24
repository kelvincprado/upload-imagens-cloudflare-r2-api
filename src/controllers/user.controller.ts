import { RequestHandler } from "express";
import { saveAvatar } from "../services/storage.service";
import * as userService from '../services/user.service';
import { createUserSchema, updateUserSchema, userIdSchema } from "../validators/user.validator";

export const createUser: RequestHandler = async (req, res) => {
    const data = createUserSchema.parse(req.body);

    const userExists = await userService.findUserByEmail(data.email);
    if (userExists) {
        return res.status(400).json({ error: "Este e-mail já está em uso.", data: null });
    }

    let avatarFilename: string | undefined;
    if (req.file) {
        avatarFilename = await saveAvatar(req.file?.buffer, req.file?.originalname, req.file?.mimetype)
    }

    const createdData = { ...data };

    if (avatarFilename) {
        createdData.avatar = avatarFilename;
    }

    const newUser = await userService.createUser(createdData);

    res.status(200).json({ error: null, data: newUser });
}

export const getUser: RequestHandler = async (req, res) => {
    const users = await userService.getUsers();
    res.status(200).json({ error: null, data: users });
}

export const updateUser: RequestHandler = async (req, res) => {
    const { id } = userIdSchema.parse(req.params);
    const data = updateUserSchema.parse(req.body);

    let avatarFilename: string | undefined;
    if (req.file) {
        avatarFilename = await saveAvatar(req.file?.buffer, req.file?.originalname, req.file?.mimetype);
    }

    const updatedData = { ...data };
    if (avatarFilename) {
        updatedData.avatar = avatarFilename;
    }

    const updatedUser = await userService.updateUser(id, updatedData);

    res.status(200).json({ error: null, data: updatedUser });
}

export const deleteUser: RequestHandler = async (req, res) => {
    const { id } = userIdSchema.parse(req.params);

    await userService.deleteUser(id);

    res.status(204).send();
};