import express, { Request, Response } from 'express';
import auth from '../../middlewares/auth';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import httpStatus from 'http-status';
import { ChatService } from './chat.service';

const router = express.Router();

router.get('/:email', auth(), catchAsync(async (req: Request & { user?: { email: string } }, res: Response) => {
  const result = await ChatService.history(req.user!.email, String(req.params.email));
  sendResponse(res, { statusCode: httpStatus.OK, success: true, message: 'Chat history fetched', data: result });
}));

router.post('/:email', auth(), catchAsync(async (req: Request & { user?: { email: string } }, res: Response) => {
  const result = await ChatService.send(req.user!.email, String(req.params.email), req.body.content, req.body.attachmentUrl);
  sendResponse(res, { statusCode: httpStatus.CREATED, success: true, message: 'Message sent', data: result });
}));

router.patch('/:email/read', auth(), catchAsync(async (req: Request & { user?: { email: string } }, res: Response) => {
  await ChatService.markRead(req.user!.email, String(req.params.email));
  sendResponse(res, { statusCode: httpStatus.OK, success: true, message: 'Messages marked read', data: null });
}));

export const ChatRoutes = router;
