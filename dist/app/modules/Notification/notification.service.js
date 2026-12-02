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
exports.NotificationService = void 0;
const prisma_1 = __importDefault(require("../../../shared/prisma"));
exports.NotificationService = {
    create(userEmail_1, title_1, message_1) {
        return __awaiter(this, arguments, void 0, function* (userEmail, title, message, type = 'GENERAL', data) {
            return prisma_1.default.notification.create({
                data: { userEmail, title, message, type, data: data },
            });
        });
    },
    list(userEmail) {
        return __awaiter(this, void 0, void 0, function* () {
            return prisma_1.default.notification.findMany({
                where: { userEmail },
                orderBy: { createdAt: 'desc' },
                take: 100,
            });
        });
    },
    markRead(userEmail, id) {
        return __awaiter(this, void 0, void 0, function* () {
            return prisma_1.default.notification.updateMany({
                where: { id, userEmail },
                data: { isRead: true },
            });
        });
    },
    subscribe(userEmail, subscription) {
        return __awaiter(this, void 0, void 0, function* () {
            return prisma_1.default.pushSubscription.upsert({
                where: { endpoint: subscription.endpoint },
                update: { userEmail, p256dh: subscription.keys.p256dh, auth: subscription.keys.auth },
                create: {
                    userEmail,
                    endpoint: subscription.endpoint,
                    p256dh: subscription.keys.p256dh,
                    auth: subscription.keys.auth,
                },
            });
        });
    },
};
