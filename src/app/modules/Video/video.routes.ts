import express, { Request, Response } from 'express';
import auth from '../../middlewares/auth';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import httpStatus from 'http-status';

const router = express.Router();

router.get('/appointment/:id', auth(), catchAsync(async (req: Request & { user?: { email: string } }, res: Response) => {
  const appointmentId = String(req.params.id);
  const domain = process.env.JITSI_DOMAIN || 'meet.jit.si';
  const roomName = `ph-healthcare-${appointmentId}`;
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Video consultation room created',
    data: { roomName, url: `https://${domain}/${roomName}` }
  });
}));

export const VideoRoutes = router;
