import express, { Request, Response } from 'express';
import auth from '../../middlewares/auth';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import httpStatus from 'http-status';
import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import prisma from '../../../shared/prisma';

const router = express.Router();

router.post('/setup', auth(), catchAsync(async (req: Request & { user?: { email: string } }, res: Response) => {
  const secret = speakeasy.generateSecret({ name: `PH HealthCare (${req.user!.email})`, length: 20 });
  await prisma.user.update({ where: { email: req.user!.email }, data: { mfaSecret: secret.base32 } });
  const qrCode = await QRCode.toDataURL(secret.otpauth_url || '');
  sendResponse(res, { statusCode: httpStatus.OK, success: true, message: 'MFA setup generated', data: { qrCode, secret: secret.base32 } });
}));

router.post('/verify', auth(), catchAsync(async (req: Request & { user?: { email: string } }, res: Response) => {
  const user = await prisma.user.findUniqueOrThrow({ where: { email: req.user!.email } });
  if (!user.mfaSecret) {
    sendResponse(res, { statusCode: httpStatus.BAD_REQUEST, success: false, message: 'MFA has not been configured', data: null });
    return;
  }
  const verified = speakeasy.totp.verify({ secret: user.mfaSecret, encoding: 'base32', token: req.body.token, window: 1 });
  if (!verified) {
    sendResponse(res, { statusCode: httpStatus.UNAUTHORIZED, success: false, message: 'Invalid MFA code', data: null });
    return;
  }
  await prisma.user.update({ where: { email: user.email }, data: { mfaEnabled: true } });
  sendResponse(res, { statusCode: httpStatus.OK, success: true, message: 'MFA enabled', data: null });
}));

router.post('/disable', auth(), catchAsync(async (req: Request & { user?: { email: string } }, res: Response) => {
  await prisma.user.update({ where: { email: req.user!.email }, data: { mfaEnabled: false, mfaSecret: null, backupCodes: [] } });
  sendResponse(res, { statusCode: httpStatus.OK, success: true, message: 'MFA disabled', data: null });
}));

export const MfaRoutes = router;
