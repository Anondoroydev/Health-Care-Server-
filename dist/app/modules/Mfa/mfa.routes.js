"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MfaRoutes = void 0;
const express_1 = __importDefault(require("express"));
const auth_1 = __importDefault(require("../../middlewares/auth"));
const catchAsync_1 = __importDefault(require("../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(require("../../../shared/sendResponse"));
const http_status_1 = __importDefault(require("http-status"));
const speakeasy_1 = __importDefault(require("speakeasy"));
const qrcode_1 = __importDefault(require("qrcode"));
const prisma_1 = __importDefault(require("../../../shared/prisma"));
const router = express_1.default.Router();
router.post('/setup', (0, auth_1.default)(), (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const secret = speakeasy_1.default.generateSecret({ name: `PH HealthCare (${req.user.email})`, length: 20 });
    yield prisma_1.default.user.update({ where: { email: req.user.email }, data: { mfaSecret: secret.base32 } });
    const qrCode = yield qrcode_1.default.toDataURL(secret.otpauth_url || '');
    (0, sendResponse_1.default)(res, { statusCode: http_status_1.default.OK, success: true, message: 'MFA setup generated', data: { qrCode, secret: secret.base32 } });
})));
router.post('/verify', (0, auth_1.default)(), (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield prisma_1.default.user.findUniqueOrThrow({ where: { email: req.user.email } });
    if (!user.mfaSecret) {
        (0, sendResponse_1.default)(res, { statusCode: http_status_1.default.BAD_REQUEST, success: false, message: 'MFA has not been configured', data: null });
        return;
    }
    const verified = speakeasy_1.default.totp.verify({ secret: user.mfaSecret, encoding: 'base32', token: req.body.token, window: 1 });
    if (!verified) {
        (0, sendResponse_1.default)(res, { statusCode: http_status_1.default.UNAUTHORIZED, success: false, message: 'Invalid MFA code', data: null });
        return;
    }
    yield prisma_1.default.user.update({ where: { email: user.email }, data: { mfaEnabled: true } });
    (0, sendResponse_1.default)(res, { statusCode: http_status_1.default.OK, success: true, message: 'MFA enabled', data: null });
})));
router.post('/disable', (0, auth_1.default)(), (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    yield prisma_1.default.user.update({ where: { email: req.user.email }, data: { mfaEnabled: false, mfaSecret: null, backupCodes: [] } });
    (0, sendResponse_1.default)(res, { statusCode: http_status_1.default.OK, success: true, message: 'MFA disabled', data: null });
})));
exports.MfaRoutes = router;
