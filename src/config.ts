import { ConnectionOptions } from "bullmq";

export interface ImageJobData {
  userId: number;
  imageUrl: string;
  filters: string[];
}

export interface EmailJobData {
  email: string;
}

export const redisOptions: ConnectionOptions = {
  host: 'localhost',
  port: 6379,
  maxRetriesPerRequest: null,
}

export const IMAGE_QUEUE = 'image-processing-queue'
export const EMAIL_QUEUE = 'email-processing-queue'