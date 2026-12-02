"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const http_status_1 = __importDefault(require("http-status"));
const ApiError_1 = __importDefault(require("../errors/ApiError"));
// Sanitize error to prevent exposing sensitive information in production
const sanitizeError = (error) => {
    var _a;
    // Don't expose Prisma errors in production
    if (process.env.NODE_ENV === "production" && ((_a = error.code) === null || _a === void 0 ? void 0 : _a.startsWith("P"))) {
        return {
            message: "Database operation failed",
            errorDetails: null,
        };
    }
    return error;
};
const globalErrorHandler = (err, req, res, next) => {
    var _a, _b, _c, _d, _e;
    console.log({ err });
    let statusCode = http_status_1.default.INTERNAL_SERVER_ERROR;
    let success = false;
    let message = err.message || "Something went wrong!";
    let error = err;
    if (err instanceof ApiError_1.default) {
        statusCode = err.statusCode;
        message = err.message;
        error = { statusCode: err.statusCode };
    }
    else if (err instanceof client_1.Prisma.PrismaClientValidationError) {
        message = 'Validation Error';
        error = err.message;
    }
    else if (err instanceof client_1.Prisma.PrismaClientKnownRequestError) {
        if (err.code === 'P2002') {
            statusCode = http_status_1.default.CONFLICT;
            const rawTarget = (_d = (_b = (_a = err.meta) === null || _a === void 0 ? void 0 : _a.target) !== null && _b !== void 0 ? _b : (_c = err.meta) === null || _c === void 0 ? void 0 : _c.constraint) !== null && _d !== void 0 ? _d : (_e = err.meta) === null || _e === void 0 ? void 0 : _e.modelName;
            const targetValues = Array.isArray(rawTarget)
                ? rawTarget
                : typeof rawTarget === 'string'
                    ? rawTarget.split(/[,_\s]+/).filter(Boolean)
                    : typeof rawTarget === 'object' && rawTarget !== null
                        ? Object.values(rawTarget).flatMap((value) => Array.isArray(value) ? value : typeof value === 'string' ? [value] : [])
                        : [];
            const target = targetValues
                .map((value) => String(value).replace(/^(users_|admins_|doctors_|patients_|specialties_|schedules?_)/i, '').replace(/_key$/i, ''))
                .filter(Boolean)
                .join(', ') || 'unique field';
            const friendlyField = target === 'email'
                ? 'Email'
                : target === 'title'
                    ? 'Title'
                    : target;
            message = `${friendlyField} already exists`;
            error = {
                code: err.code,
                field: target,
            };
        }
    }
    // Sanitize error before sending response
    const sanitizedError = sanitizeError(error);
    res.status(statusCode).json({
        success,
        message,
        error: sanitizedError
    });
};
exports.default = globalErrorHandler;
