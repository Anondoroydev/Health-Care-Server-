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
exports.cacheDelete = exports.cacheSet = exports.cacheGet = exports.redis = void 0;
const ioredis_1 = __importDefault(require("ioredis"));
const redisUrl = process.env.REDIS_URL;
exports.redis = redisUrl
    ? new ioredis_1.default(redisUrl, { maxRetriesPerRequest: 2, lazyConnect: true })
    : null;
const cacheGet = (key) => __awaiter(void 0, void 0, void 0, function* () {
    if (!exports.redis)
        return null;
    const value = yield exports.redis.get(key);
    return value ? JSON.parse(value) : null;
});
exports.cacheGet = cacheGet;
const cacheSet = (key_1, value_1, ...args_1) => __awaiter(void 0, [key_1, value_1, ...args_1], void 0, function* (key, value, ttlSeconds = 300) {
    if (!exports.redis)
        return;
    yield exports.redis.set(key, JSON.stringify(value), 'EX', ttlSeconds);
});
exports.cacheSet = cacheSet;
const cacheDelete = (key) => __awaiter(void 0, void 0, void 0, function* () {
    if (!exports.redis)
        return;
    yield exports.redis.del(key);
});
exports.cacheDelete = cacheDelete;
