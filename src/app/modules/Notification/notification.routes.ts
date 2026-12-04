import express, { Request, Response } from 'express';
import auth from '../../middlewares/auth';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import httpStatus from 'http-status';
import { NotificationService } from './notification.service';

const router = express.Router();

router.get('/', auth(), catchAsync(async (req: Request & { user?: { email: string } }, res: Response) => {
  const result = await NotificationService.list(req.user!.email);
  sendResponse(res, { statusCode: httpStatus.OK, success: true, message: 'Notifications fetched', data: result });
}));

router.patch('/:id/read', auth(), catchAsync(async (req: Request & { user?: { email: string } }, res: Response) => {
  await NotificationService.markRead(req.user!.email, String(req.params.id));
  sendResponse(res, { statusCode: httpStatus.OK, success: true, message: 'Notification marked read', data: null });
}));

router.post('/push-subscription', auth(), catchAsync(async (req: Request & { user?: { email: string } }, res: Response) => {
  const result = await NotificationService.subscribe(req.user!.email, req.body);
  sendResponse(res, { statusCode: httpStatus.CREATED, success: true, message: 'Push subscription saved', data: result });
}));

export const NotificationRoutes = router;
