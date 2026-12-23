import assert from "node:assert/strict";
import test from "node:test";
import { analyzeResume } from "../app/lib/analyze.server.ts";

const input = { jobTitle: "Engineer", jobDescription: "Write tests", resumeText: "I wrote tests." };
const tip = { type: "good", tip: "Shows testing experience" };
const category = { score: 81, tips: [{ ...tip, explanation: "Relevant to this position." }] };
const feedback = {
  overallScore: 81,
  ATS: { score: 82, tips: [tip] },
  toneAndStyle: category, content: category, structure: category, skills: category,
};

function review(body = input) {
  return analyzeResume(new Request("http://localhost/api/analyze", {
    method: "POST",
    body: JSON.stringify(body),
    headers: { "Content-Type": "application/json" },
  }));
}

function completion(value, finishReason = "STOP") {
  return Response.json({
    candidates: [{
      finishReason,
      content: { role: "model", parts: [{ thought: true, text: "ignored" }, { text: JSON.stringify(value) }] },
    }],
  });
}

// The test runner isolates this file in its own process. All HTTP calls are mocked.
process.env.GEMINI_API_KEY = "test-only";

test("rejects missing server credentials and blank PDFs before contacting Gemini", async t => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.error());
  process.env.GEMINI_API_KEY = "";
  try {
    assert.equal((await review({ ...input, clientApiKey: "ignored" })).status, 503);
  } finally {
    process.env.GEMINI_API_KEY = "test-only";
  }
  assert.equal((await review({ ...input, resumeText: "  " })).status, 400);
  assert.equal(fetch.mock.callCount(), 0);
});

test("uses Gemini 3.5 Flash-Lite with a feedback schema and returns a complete review", async t => {
  let request;
  t.mock.method(globalThis, "fetch", async (url, options) => {
    request = new Request(url, options);
    return completion(feedback);
  });
  const response = await review({ ...input, clientApiKey: "ignored" });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { feedback });
  assert.equal(request.url, "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent");
  assert.equal(request.headers.get("x-goog-api-key"), "test-only");
  const payload = await request.json();
  assert.equal(payload.generationConfig.responseMimeType, "application/json");
  const schema = payload.generationConfig.responseJsonSchema;
  assert.deepEqual(schema.required.sort(), Object.keys(feedback).sort());
  assert.deepEqual(JSON.parse(payload.contents[0].parts[0].text), input);
});

test("never publishes missing, out-of-range or interrupted scores", async t => {
  const fetch = t.mock.method(globalThis, "fetch", async () => completion({}));
  assert.equal((await review()).status, 502);
  fetch.mock.mockImplementation(async () => completion({ ...feedback, overallScore: 101 }));
  assert.equal((await review()).status, 502);
  fetch.mock.mockImplementation(async () => completion(feedback, "MAX_TOKENS"));
  assert.equal((await review()).status, 502);
});

test("handles blocked prompts and incomplete safety-filtered reviews", async t => {
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ promptFeedback: { blockReason: "SAFETY" } }));
  assert.equal((await review()).status, 422);
  fetch.mock.mockImplementation(async () => completion(feedback, "SAFETY"));
  assert.equal((await review()).status, 422);
});

test("handles provider errors without returning raw provider details", async t => {
  for (const [status, expected] of [[400, 503], [403, 503], [429, 429], [500, 502]]) {
    const fetch = t.mock.method(globalThis, "fetch", async () =>
      Response.json({ error: { message: "private details" } }, { status }));
    const res = await review();
    assert.equal(res.status, expected);
    assert.doesNotMatch(await res.text(), /private details/);
    fetch.mock.restore();
  }
});
