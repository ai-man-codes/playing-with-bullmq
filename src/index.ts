import express from "express";
import { Queue } from "bullmq";
import {
  EMAIL_QUEUE,
  EmailJobData,
  IMAGE_QUEUE,
  ImageJobData,
  redisOptions,
} from "./config";

const app = express();
app.use(express.json());

const imageQueue = new Queue<ImageJobData>(IMAGE_QUEUE, {
  connection: redisOptions,
});

const emailQueue = new Queue<EmailJobData>(EMAIL_QUEUE, {
  connection: redisOptions,
});

app.post("/process-image", async (req, res) => {
  const { userId, imageUrl, isPremium } = req.body;

  if (!userId || !imageUrl) {
    return res
      .status(400)
      .json({ error: "UserID or ImageUrl is not available" });
  }

  await imageQueue.add(
    "resize-job",
    { userId, imageUrl, filters: ["resize", "sepia"] },
    {
      priority: isPremium ? 1 : 100,
      attempts: 3,
      backoff: {
        type: "exponential",
        delay: 1000,
      },
      removeOnComplete: { count: 100 },
      removeOnFail: { count: 500 },
    },
  );

  res.json({ message: "JOB added successfully", status: "pending" });
});

app.post("/schedule-email", async (req, res) => {
  const { email, delay } = req.body;

  await emailQueue.add(
    "send-email",
    { email: email },
    {
      delay: 1000 * delay,
    },
  );
  res.json({ message: `Email scehduled for ${delay} seconds...` });
});

app.post("/image-queue/pause", async (req, res) => {
  await imageQueue.pause();
  res.json({ message: "Woah ! You can pause a worker thread" });
});

app.post("/image-queue/resume", async (req, res) => {
  await imageQueue.resume();
  res.json({ message: "Run this worker, bitch !" });
});

app.listen(3000, () => {
  console.log("API is running on port : 3000");
});
