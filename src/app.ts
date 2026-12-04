import compression from 'compression';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { Application, NextFunction, Request, Response } from 'express';
import helmet from 'helmet';
import httpStatus from 'http-status';
import morgan from 'morgan';
import cron from 'node-cron';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './config/swagger';
import { logger } from './shared/logger';
import globalErrorHandler from './app/middlewares/globalErrorHandler';
import { AppointmentService } from './app/modules/Appointment/appointment.service';
import { PaymentController } from './app/modules/Payment/payment.controller';
import router from './app/routes';

const app: Application = express();
app.disable('x-powered-by');
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(compression());
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev', {
    stream: { write: message => logger.http(message.trim()) }
}));
app.use(cookieParser());

app.post(
    "/webhook",
    express.raw({ type: "application/json" }),
    PaymentController.handleStripeWebhookEvent
);

app.use(cors({
    origin: process.env.CORS_ORIGINS?.split(',').filter(Boolean) || ['http://localhost:3000', 'http://localhost:3001'],
    credentials: true
}));

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get('/api-docs.json', (req: Request, res: Response) => res.json(swaggerSpec));

//parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


cron.schedule('*/5 * * * *', async () => {
    console.log("🔄 Running unpaid appointment cleanup at", new Date().toISOString());
    try {
        await AppointmentService.cancelUnpaidAppointments();
    } catch (err) {
        console.error("❌ Unpaid appointment cleanup failed:", err);
    }
});

app.get('/', (req: Request, res: Response) => {
    res.send({
        Message: "Ph health care server.."
    })
});

app.get('/health', (req: Request, res: Response) => {
    res.status(httpStatus.OK).json({
        status: 'ok',
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
    });
});

app.use('/api/v1', router);

app.use(globalErrorHandler);

app.use((req: Request, res: Response, next: NextFunction) => {
    res.status(httpStatus.NOT_FOUND).json({
        success: false,
        message: "API NOT FOUND!",
        error: {
            path: req.originalUrl,
            message: "Your requested path is not found!"
        }
    })
})

export default app;