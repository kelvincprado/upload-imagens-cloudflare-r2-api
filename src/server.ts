import cors from 'cors';
import express, { Request, Response } from 'express';
import helmet from 'helmet';
import { globalErrorHandler } from './middlewares/error.middleware';
import { routes } from './routes/main';

const server = express();

server.use(helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: "cross-origin" },
}));
server.use(cors());
server.use(express.json());
server.use(express.urlencoded({ extended: true }));
server.use(express.static('public'));

server.use(routes);

server.use((req: Request, res: Response) => {
    res.status(404).json({ error: 'Route not found' });
});

server.use(globalErrorHandler);

const PORT = process.env.PORT || 3004;
server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});
