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
exports.ChatService = void 0;
const prisma_1 = __importDefault(require("../../../shared/prisma"));
exports.ChatService = {
    conversation(userEmail, otherEmail) {
        return __awaiter(this, void 0, void 0, function* () {
            const [userAEmail, userBEmail] = [userEmail, otherEmail].sort();
            return prisma_1.default.chatConversation.upsert({
                where: { userAEmail_userBEmail: { userAEmail, userBEmail } },
                update: {},
                create: { userAEmail, userBEmail },
            });
        });
    },
    send(senderEmail, recipientEmail, content, attachmentUrl) {
        return __awaiter(this, void 0, void 0, function* () {
            const conversation = yield this.conversation(senderEmail, recipientEmail);
            return prisma_1.default.chatMessage.create({
                data: { conversationId: conversation.id, senderEmail, content, attachmentUrl },
            });
        });
    },
    history(userEmail, otherEmail) {
        return __awaiter(this, void 0, void 0, function* () {
            const conversation = yield this.conversation(userEmail, otherEmail);
            return prisma_1.default.chatMessage.findMany({
                where: { conversationId: conversation.id },
                orderBy: { createdAt: 'asc' },
                take: 200,
            });
        });
    },
    markRead(userEmail, otherEmail) {
        return __awaiter(this, void 0, void 0, function* () {
            const conversation = yield this.conversation(userEmail, otherEmail);
            return prisma_1.default.chatMessage.updateMany({
                where: { conversationId: conversation.id, senderEmail: otherEmail, isRead: false },
                data: { isRead: true },
            });
        });
    },
};
