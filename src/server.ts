import { createServer, Server } from 'http';
import { Server as SocketServer } from 'socket.io';
import app from './app';
import seedSuperAdmin from './helpers/seed';
import config from './config';


async function bootstrap() {
    // This variable will hold our server instance
    let server: Server;

    try {
        // Seed super admin
        await seedSuperAdmin();

        // Start the server
        server = createServer(app);
        const io = new SocketServer(server, {
            cors: {
                origin: process.env.CORS_ORIGINS?.split(',').filter(Boolean) || ['http://localhost:3000', 'http://localhost:3001'],
                credentials: true
            }
        });

        io.on('connection', socket => {
            const email = socket.handshake.auth?.email as string | undefined;
            if (email) socket.join(`user:${email}`);

            socket.on('chat:send', payload => {
                if (payload?.recipientEmail) {
                    io.to(`user:${payload.recipientEmail}`).emit('chat:message', payload);
                }
            });

            socket.on('disconnect', () => undefined);
        });

        server.listen(config.port, () => {
            console.log(`🚀 Server is running on http://localhost:${config.port}`);
        });

        // Function to gracefully shut down the server
        const exitHandler = () => {
            if (server) {
                server.close(() => {
                    console.log('Server closed gracefully.');
                    process.exit(1); // Exit with a failure code
                });
            } else {
                process.exit(1);
            }
        };

        // Handle unhandled promise rejections
        process.on('unhandledRejection', (error) => {
            console.log('Unhandled Rejection is detected, we are closing our server...');
            if (server) {
                server.close(() => {
                    console.log(error);
                    process.exit(1);
                });
            } else {
                process.exit(1);
            }
        });
    } catch (error) {
        console.error('Error during server startup:', error);
        process.exit(1);
    }
}

bootstrap();