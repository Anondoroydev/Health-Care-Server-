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
exports.PushService = void 0;
const web_push_1 = __importDefault(require("web-push"));
const prisma_1 = __importDefault(require("../../../shared/prisma"));
exports.PushService = {
    sendToUser(userEmail, payload) {
        return __awaiter(this, void 0, void 0, function* () {
            const publicKey = process.env.VAPID_PUBLIC_KEY;
            const privateKey = process.env.VAPID_PRIVATE_KEY;
            const subject = process.env.VAPID_SUBJECT || 'mailto:admin@localhost';
            if (!publicKey || !privateKey)
                return { skipped: true };
            web_push_1.default.setVapidDetails(subject, publicKey, privateKey);
            const subscriptions = yield prisma_1.default.pushSubscription.findMany({ where: { userEmail } });
            const results = yield Promise.allSettled(subscriptions.map(subscription => web_push_1.default.sendNotification({ endpoint: subscription.endpoint, keys: { p256dh: subscription.p256dh, auth: subscription.auth } }, JSON.stringify(payload))));
            return { sent: results.filter(result => result.status === 'fulfilled').length };
        });
    },
};
