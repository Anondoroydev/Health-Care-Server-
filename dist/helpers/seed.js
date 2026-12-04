"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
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
const client_1 = require("@prisma/client");
const bcrypt = __importStar(require("bcryptjs"));
const config_1 = __importDefault(require("../config"));
const prisma_1 = __importDefault(require("../shared/prisma"));
const seedSuperAdmin = () => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c;
    const superAdminEmail = (_a = process.env.SUPER_ADMIN_EMAIL) === null || _a === void 0 ? void 0 : _a.trim();
    const superAdminPassword = process.env.SUPER_ADMIN_PASSWORD;
    const superAdminName = (_b = process.env.SUPER_ADMIN_NAME) === null || _b === void 0 ? void 0 : _b.trim();
    const superAdminContactNumber = (_c = process.env.SUPER_ADMIN_CONTACT_NUMBER) === null || _c === void 0 ? void 0 : _c.trim();
    if (!superAdminEmail ||
        !superAdminPassword ||
        !superAdminName ||
        !superAdminContactNumber) {
        const missingVariables = [
            !superAdminEmail && "SUPER_ADMIN_EMAIL",
            !superAdminPassword && "SUPER_ADMIN_PASSWORD",
            !superAdminName && "SUPER_ADMIN_NAME",
            !superAdminContactNumber && "SUPER_ADMIN_CONTACT_NUMBER",
        ].filter((variable) => Boolean(variable));
        throw new Error(`Missing required super admin environment variables: ${missingVariables.join(", ")}`);
    }
    const hashedPassword = yield bcrypt.hash(superAdminPassword, Number(config_1.default.salt_round));
    yield prisma_1.default.$transaction((transactionClient) => __awaiter(void 0, void 0, void 0, function* () {
        yield transactionClient.user.upsert({
            where: { email: superAdminEmail },
            update: {
                password: hashedPassword,
                role: client_1.UserRole.SUPER_ADMIN,
                status: client_1.UserStatus.ACTIVE,
                needPasswordChange: false,
            },
            create: {
                email: superAdminEmail,
                password: hashedPassword,
                role: client_1.UserRole.SUPER_ADMIN,
                status: client_1.UserStatus.ACTIVE,
                needPasswordChange: false,
            },
        });
        yield transactionClient.admin.upsert({
            where: { email: superAdminEmail },
            update: {
                name: superAdminName,
                contactNumber: superAdminContactNumber,
                isDeleted: false,
            },
            create: {
                email: superAdminEmail,
                name: superAdminName,
                contactNumber: superAdminContactNumber,
            },
        });
    }));
    console.log("Super admin user and admin profile are synced.");
});
exports.default = seedSuperAdmin;
