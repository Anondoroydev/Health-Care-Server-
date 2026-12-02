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
exports.ChatRoutes = void 0;
const express_1 = __importDefault(require("express"));
const auth_1 = __importDefault(require("../../middlewares/auth"));
const catchAsync_1 = __importDefault(require("../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(require("../../../shared/sendResponse"));
const http_status_1 = __importDefault(require("http-status"));
const chat_service_1 = require("./chat.service");
const router = express_1.default.Router();
router.get('/:email', (0, auth_1.default)(), (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield chat_service_1.ChatService.history(req.user.email, String(req.params.email));
    (0, sendResponse_1.default)(res, { statusCode: http_status_1.default.OK, success: true, message: 'Chat history fetched', data: result });
})));
router.post('/:email', (0, auth_1.default)(), (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield chat_service_1.ChatService.send(req.user.email, String(req.params.email), req.body.content, req.body.attachmentUrl);
    (0, sendResponse_1.default)(res, { statusCode: http_status_1.default.CREATED, success: true, message: 'Message sent', data: result });
})));
router.patch('/:email/read', (0, auth_1.default)(), (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    yield chat_service_1.ChatService.markRead(req.user.email, String(req.params.email));
    (0, sendResponse_1.default)(res, { statusCode: http_status_1.default.OK, success: true, message: 'Messages marked read', data: null });
})));
exports.ChatRoutes = router;
