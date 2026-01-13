"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const bullmq_1 = require("bullmq");
const config_1 = require("./config");
const app = (0, express_1.default)();
app.use(express_1.default.json());
const imageQueue = new bullmq_1.Queue(config_1.IMAGE_QUEUE, {
    connection: config_1.redisOptions,
});
const emailQueue = new bullmq_1.Queue(config_1.EMAIL_QUEUE, {
    connection: config_1.redisOptions,
});
app.post("/process-image", async (req, res) => {
    const { userId, imageUrl, isPremium } = req.body;
    if (!userId || !imageUrl) {
        return res
            .status(400)
            .json({ error: "UserID or ImageUrl is not available" });
    }
    await imageQueue.add("resize-job", { userId, imageUrl, filters: ["resize", "sepia"] }, {
        priority: isPremium ? 1 : 100,
        attempts: 3,
        backoff: {
            type: "exponential",
            delay: 1000,
        },
        removeOnComplete: { count: 100 },
        removeOnFail: { count: 500 },
    });
    res.json({ message: "JOB added successfully", status: "pending" });
});
app.post("/schedule-email", async (req, res) => {
    const { email, delay } = req.body;
    await emailQueue.add("send-email", { email: email }, {
        delay: 1000 * delay,
    });
    res.json({ message: `Email scehduled for ${delay} seconds...` });
});
app.post("/image-queue/pause", async (req, res) => {
    await imageQueue.pause();
    res.json({ message: "Woah ! You can pause a worker thread" });
});
app.post("/email-queue/resume", async (req, res) => {
    await imageQueue.resume();
    res.json({ message: "Run this worker, bitch !" });
});
app.listen(3000, () => {
    console.log("API is running on port : 3000");
});
