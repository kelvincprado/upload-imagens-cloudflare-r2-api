import { Router } from "express";
import * as userController from '../controllers/user.controller';
import { uploadAvatar } from "../middlewares/upload.middleware";

export const routes = Router();

routes.post('/user', uploadAvatar, userController.createUser);
routes.get('/user', userController.getUser);
routes.put('/user/:id', uploadAvatar, userController.updateUser);
routes.delete('/user/:id', uploadAvatar, userController.deleteUser);