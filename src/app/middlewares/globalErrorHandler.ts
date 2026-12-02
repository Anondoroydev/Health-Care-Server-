import { Prisma } from "@prisma/client";
import { NextFunction, Request, Response } from "express";
import httpStatus from "http-status";
import ApiError from "../errors/ApiError";

// Sanitize error to prevent exposing sensitive information in production
const sanitizeError = (error: any) => {
    // Don't expose Prisma errors in production
    if (process.env.NODE_ENV === "production" && error.code?.startsWith("P")) {
        return {
            message: "Database operation failed",
            errorDetails: null,
        };
    }
    return error;
};

const globalErrorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {

    console.log({ err });

    let statusCode: number = httpStatus.INTERNAL_SERVER_ERROR;
    let success = false;
    let message = err.message || "Something went wrong!";
    let error = err;

    if (err instanceof ApiError) {
        statusCode = err.statusCode;
        message = err.message;
        error = { statusCode: err.statusCode };
    }
    else if (err instanceof Prisma.PrismaClientValidationError) {
        message = 'Validation Error';
        error = err.message
    }
    else if (err instanceof Prisma.PrismaClientKnownRequestError) {
        if (err.code === 'P2002') {
            statusCode = httpStatus.CONFLICT;

            const rawTarget = err.meta?.target ?? err.meta?.constraint ?? err.meta?.modelName;
            const targetValues = Array.isArray(rawTarget)
                ? rawTarget
                : typeof rawTarget === 'string'
                    ? rawTarget.split(/[,_\s]+/).filter(Boolean)
                    : typeof rawTarget === 'object' && rawTarget !== null
                        ? Object.values(rawTarget).flatMap((value) =>
                            Array.isArray(value) ? value : typeof value === 'string' ? [value] : []
                        )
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
    })
};

export default globalErrorHandler;