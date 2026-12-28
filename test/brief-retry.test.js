import test from "node:test";
import assert from "node:assert/strict";

test("brief retry counts non-space characters and keeps the publication threshold", async (t) => {
  process.env.LLM_BASE_URL = "https://example.invalid";
  process.env.LLM_GENERATION_ATTEMPTS = "2";
  process.env.LLM_API_KEY = "test";
  const { client } = await import("../src/llm.js");
  const { generateBrief } = await import("../src/generate.js");
  const calls = [];
  t.mock.method(client.messages, "create", async ({ system }) => {
    calls.push(system);
    const summaryKo = calls.length === 2 ? "나".repeat(250) : "가 ".repeat(249);
    return { content: [{ type: "text", text: JSON.stringify({ titleKo: "제목", summaryKo }) }] };
  });
  const brief = await generateBrief({ title: "기사" });
  assert.equal(brief.leadKo.length, 250);
  assert.equal(calls.length, 2);
  assert.match(calls[0], /공백 제외 최소 250자/);
  assert.match(calls[1], /공백 제외 249자/);
  await assert.rejects(generateBrief({ title: "기사" }), /분량 기준 미달/);
  assert.equal(calls.length, 4);
});
