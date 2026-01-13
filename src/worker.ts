import { Worker, QueueEvents, Job } from "bullmq";
import {
  ImageJobData,
  IMAGE_QUEUE,
  EMAIL_QUEUE,
  redisOptions,
  EmailJobData,
} from "./config";

const ImageWorker = new Worker<ImageJobData>(
  IMAGE_QUEUE,
  async (job: Job<ImageJobData>) => {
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
  },
  {
    connection: redisOptions,
    concurrency: 5,
  },
);

const ImageQueueEvents = new QueueEvents(IMAGE_QUEUE, {
  connection: redisOptions,
});

const emailWorker = new Worker<EmailJobData>(
  EMAIL_QUEUE,
  async (job: Job<EmailJobData>) => {
    console.log(`Job ${job.id} : started...`);
    return { status: "added to the queue" };
  },
  {
    connection: redisOptions,
    concurrency: 5,
  },
);

const EmailQueueEvents = new QueueEvents(EMAIL_QUEUE, {
  connection: redisOptions,
});

ImageQueueEvents.on("completed", ({ jobId, returnvalue }) => {
  console.log(`Job ${jobId} completed. Result:`, returnvalue);
});

ImageQueueEvents.on("failed", ({ jobId, failedReason }) => {
  console.error(`Job ${jobId} failed: ${failedReason}`);
});

EmailQueueEvents.on("completed", ({ jobId, returnvalue }) => {
  console.log(`Job ${jobId} completed EMAIL. Result:`, returnvalue)
})

EmailQueueEvents.on("failed", ({ jobId, failedReason }) => {
  console.error(`Job ${jobId} failed EMAIL: ${failedReason}`);
});
