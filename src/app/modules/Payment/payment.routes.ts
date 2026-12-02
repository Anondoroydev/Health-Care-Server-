import express, { Request, Response } from 'express';
import { UserRole } from '@prisma/client';
import auth from '../../middlewares/auth';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import httpStatus from 'http-status';
import { PaymentService } from './payment.service';

const router = express.Router();

router.post(
    '/reconcile/:sessionId',
    auth(UserRole.PATIENT, UserRole.SUPER_ADMIN, UserRole.ADMIN),
    catchAsync(async (req: Request, res: Response) => {
        const result = await PaymentService.reconcileCheckoutSession(String(req.params.sessionId));
        sendResponse(res, {
            statusCode: httpStatus.OK,
            success: true,
            message: result.reconciled ? 'Payment confirmed' : 'Payment is not paid yet',
            data: result
        });
    })
);

// Webhook route is registered in app.ts before other middleware

export const PaymentRoutes = router;