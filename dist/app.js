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
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
const compression_1 = __importDefault(require("compression"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const cors_1 = __importDefault(require("cors"));
const express_1 = __importDefault(require("express"));
const helmet_1 = __importDefault(require("helmet"));
const http_status_1 = __importDefault(require("http-status"));
const morgan_1 = __importDefault(require("morgan"));
const node_cron_1 = __importDefault(require("node-cron"));
const swagger_ui_express_1 = __importDefault(require("swagger-ui-express"));
const swagger_1 = require("./config/swagger");
const logger_1 = require("./shared/logger");
const globalErrorHandler_1 = __importDefault(require("./app/middlewares/globalErrorHandler"));
const appointment_service_1 = require("./app/modules/Appointment/appointment.service");
const payment_controller_1 = require("./app/modules/Payment/payment.controller");
const routes_1 = __importDefault(require("./app/routes"));
const app = (0, express_1.default)();
app.disable('x-powered-by');
app.use((0, helmet_1.default)({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use((0, compression_1.default)());
app.use((0, morgan_1.default)(process.env.NODE_ENV === 'production' ? 'combined' : 'dev', {
    stream: { write: message => logger_1.logger.http(message.trim()) }
}));
app.use((0, cookie_parser_1.default)());
app.post("/webhook", express_1.default.raw({ type: "application/json" }), payment_controller_1.PaymentController.handleStripeWebhookEvent);
app.use((0, cors_1.default)({
    origin: ((_a = process.env.CORS_ORIGINS) === null || _a === void 0 ? void 0 : _a.split(',').filter(Boolean)) || ['http://localhost:3000', 'http://localhost:3001'],
    credentials: true
}));
app.use('/api-docs', swagger_ui_express_1.default.serve, swagger_ui_express_1.default.setup(swagger_1.swaggerSpec));
app.get('/api-docs.json', (req, res) => res.json(swagger_1.swaggerSpec));
//parser
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
node_cron_1.default.schedule('*/5 * * * *', () => __awaiter(void 0, void 0, void 0, function* () {
    console.log("🔄 Running unpaid appointment cleanup at", new Date().toISOString());
    try {
        yield appointment_service_1.AppointmentService.cancelUnpaidAppointments();
    }
    catch (err) {
        console.error("❌ Unpaid appointment cleanup failed:", err);
    }
}));
app.get('/', (req, res) => {
    res.send({
        Message: "Ph health care server.."
    });
});
app.get('/health', (req, res) => {
    res.status(http_status_1.default.OK).json({
        status: 'ok',
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
    });
});
app.use('/api/v1', routes_1.default);
app.use(globalErrorHandler_1.default);
app.use((req, res, next) => {
    res.status(http_status_1.default.NOT_FOUND).json({
        success: false,
        message: "API NOT FOUND!",
        error: {
            path: req.originalUrl,
            message: "Your requested path is not found!"
        }
    });
});
exports.default = app;
