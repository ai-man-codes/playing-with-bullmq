"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const bullmq_1 = require("bullmq");
const config_1 = require("./config");
const ImageWorker = new bullmq_1.Worker(config_1.IMAGE_QUEUE, async (job) => {
    console.log(`Job ${job.id} : Processing started...`);
    // console.log(worker)
    if (Math.random() > 0.5) {
        throw new Error(`Job ${job.id} : failed !`);
    }
    await job.updateProgress(10);
    await new Promise((r) => setTimeout(r, 1000));
    await job.updateProgress(50);
    await new Promise((r) => setTimeout(r, 1500));
    await job.updateProgress(50);
    await new Promise((r) => setTimeout(r, 1500));
    await job.updateProgress(100);
    return { imageUrl: `https://s3.com/${job.data.imageUrl.split("//")[1]}` };
}, {
    connection: config_1.redisOptions,
    concurrency: 5,
});
const ImageQueueEvents = new bullmq_1.QueueEvents(config_1.IMAGE_QUEUE, {
    connection: config_1.redisOptions,
});
const emailWorker = new bullmq_1.Worker(config_1.EMAIL_QUEUE, async (job) => {
    console.log(`Job ${job.id} : started...`);
    return { status: "added to the queue" };
}, {
    connection: config_1.redisOptions,
    concurrency: 5,
});
const EmailQueueEvents = new bullmq_1.QueueEvents(config_1.EMAIL_QUEUE, {
    connection: config_1.redisOptions,
});
ImageQueueEvents.on("completed", ({ jobId, returnvalue }) => {
    console.log(`Job ${jobId} completed. Result:`, returnvalue);
});
ImageQueueEvents.on("failed", ({ jobId, failedReason }) => {
    console.error(`Job ${jobId} failed: ${failedReason}`);
});
EmailQueueEvents.on("completed", ({ jobId, returnvalue }) => {
    console.log(`Job ${jobId} completed EMAIL. Result:`, returnvalue);
});
EmailQueueEvents.on("failed", ({ jobId, failedReason }) => {
    console.error(`Job ${jobId} failed EMAIL: ${failedReason}`);
});
