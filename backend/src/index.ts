import Anthropic from "@anthropic-ai/sdk";
import cors from "cors";
import express, { Request, Response } from "express";

import "dotenv/config";

const app = express();

app.use(cors());

app.use(express.json());

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

app.post("/chat", async (req: Request, res: Response) => {
  console.log(req.body);

  const { messages } = req.body;

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders?.();

  try {
    const stream = await anthropic.messages.stream({
      model: "claude-sonnet-4-5",
      messages,
      max_tokens: 1024,
    });

    console.log("Reaching here 1");

    for await (const event of stream) {
      console.log("Event type: ", event.type);

      if (event.type === "content_block_delta") {
        const text = (event.delta as any).text;
        console.log("Text: ", text);

        res.write(`data: ${text}`);
      }
    }
    console.log("Before done.....");

    res.write("data: [DONE]\n\n");
    console.log("After done.....");
    res.end();
  } catch (error) {
    console.error("Stream error:", error);
    res.write(`data: [ERROR] ${error}\n\n`);
    res.end();
  }
});

app.listen(8080, () => {
  console.log("Server is running....");
});

// async function main() {
//   const anthropic = new Anthropic({
//     apiKey: process.env.ANTHROPIC_API_KEY,
//   });

//   const msg = await anthropic.messages.stream({
//     model: "claude-sonnet-4-5",
//     max_tokens: 1000,
//     messages: [
//       {
//         role: "user",
//         content:
//           "What should I search for to find the latest developments in renewable energy?",
//       },
//     ],
//   });
//   console.log(msg);
// }

// main().catch(console.error);
