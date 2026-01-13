"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EMAIL_QUEUE = exports.IMAGE_QUEUE = exports.redisOptions = void 0;
exports.redisOptions = {
    host: 'localhost',
    port: 6379,
    maxRetriesPerRequest: null,
};
exports.IMAGE_QUEUE = 'image-processing-queue';
exports.EMAIL_QUEUE = 'email-processing-queue';
