import { describe, expect, it } from "vitest";
import { getChatbotReply } from "@/lib/chatbotEngine";
import { createSeedOrders } from "@/data/seedOrders";

const seeded = createSeedOrders();
const ctx = {
  findOrderByCode: (code: string) =>
    seeded.find((o) => o.orderCode.toUpperCase() === code.toUpperCase()),
};

describe("chatbotEngine word-boundary safety", () => {
  it("looks up seeded KORA order codes accurately", () => {
    const reply = getChatbotReply("Track KORA-2026-1001", ctx);
    expect(reply.text).toContain("KORA-2026-1001");
    expect(reply.text).toContain("Pending");
  });

  it("checks standalone 6-digit Indian PIN codes deterministically", () => {
    const reply = getChatbotReply("Check PIN 560001", ctx);
    expect(reply.text).toContain("560001");
    expect(reply.text).toContain("Metro Express Hub");
  });

  it("does NOT falsely trigger COD on the word 'code'", () => {
    const reply = getChatbotReply("where do I put my code?", ctx);
    expect(reply.text.toLowerCase()).not.toContain("cash on delivery is available");
  });

  it("does NOT falsely trigger payment on the word 'display'", () => {
    const reply = getChatbotReply("the display looks weird", ctx);
    expect(reply.text.toLowerCase()).not.toContain("upi, card");
  });
});
