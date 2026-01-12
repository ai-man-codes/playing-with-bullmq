import { ConnectionOptions } from "bullmq";

export interface ImageJobData {
  userId: number;
  imageUrl: string;
  filters: string[];
}

export const redisOptions: ConnectionOptions = {
  host: 'localhost',
  port: 6379,
  maxRetriesPerRequest: null,
}

export const QUEUE_NAME = 'image-processing-queue'
