import type { ActionFunctionArgs } from "react-router";
import { AIResponseFormat } from '../../constants';
import fs from "fs";
import path from "path";

// Helper to manually load .env file in environments where it's not pre-loaded into process.env
function loadEnvFile() {
  try {
    const envPath = path.resolve(process.cwd(), ".env");
    if (fs.existsSync(envPath)) {
      const envContent = fs.readFileSync(envPath, "utf-8");
      for (const line of envContent.split(/\r?\n/)) {
        // Skip comment lines and empty lines
        if (!line.trim() || line.startsWith("#")) continue;
        const index = line.indexOf("=");
        if (index > 0) {
          const key = line.slice(0, index).trim();
          const value = line.slice(index + 1).trim().replace(/^['"]|['"]$/g, ""); // Strip quotes if any
          if (key && value && !process.env[key]) {
            process.env[key] = value;
          }
        }
      }
    }
  } catch (err) {
    console.error("Failed to load .env file programmatically:", err);
  }
}

export async function action({ request }: ActionFunctionArgs) {
  if (request.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  const { jobTitle, jobDescription, resumeText, clientApiKey } = await request.json();

  // Load the environment variables from .env manually if needed
  if (!process.env.NVIDIA_API_KEY) {
    loadEnvFile();
  }

  const activeApiKey = process.env.NVIDIA_API_KEY || clientApiKey;

  if (!activeApiKey) {
    return new Response(JSON.stringify({ error: "NVIDIA_API_KEY is not set on the server." }), { 
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }

  try {
    const response = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${activeApiKey}`,
      },
      body: JSON.stringify({
        model: "meta/llama-3.1-8b-instruct",
        messages: [
          {
            role: "user",
            content: `You are an ATS and resume expert. Analyze this resume for the role of "${jobTitle}". Job description: "${jobDescription}". Rate honestly (low scores if deserved). Return ONLY a JSON object matching this schema (no markdown, no backticks, no extra text): ${AIResponseFormat}\n\nResume text:\n${resumeText}`
          }
        ],
        temperature: 0.1,
        max_tokens: 1500
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`NVIDIA API Error: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    return new Response(JSON.stringify({ feedback: data.choices[0].message.content }), {
      headers: { "Content-Type": "application/json" }
    });
  } catch (error: any) {
    console.error("Failed to analyze resume:", error);
    return new Response(JSON.stringify({ error: error.message || "Failed to analyze resume" }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
