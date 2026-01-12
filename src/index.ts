import express from "express";
import { Queue } from "bullmq";
import { ImageJobData, QUEUE_NAME, redisOptions } from "./config";

const app = express();
app.use(express.json());

const imageQueue = new Queue<ImageJobData>(QUEUE_NAME, {
  connection: redisOptions,
});

app.post("/process-image", async (req, res) => {
  const { userId, imageUrl } = req.body;

  if (!userId || !imageUrl) {
    return res
      .status(400)
      .json({ error: "UserID or ImageUrl is not available" });
  }

  await imageQueue.add(
    "resize-job",
    { userId, imageUrl, filters: ["resize", "sepia"] },
    {
      attempts: 3,
      backoff: {
        type: "exponential",
        delay: 1000,
      },
      removeOnComplete: true,
      removeOnFail: 500,
    },
  );

  res.json({ message: "JOB added successfully", status: "pending" });
  
});

app.listen(3000, () => {
  console.log("API is running on port : 3000")
})