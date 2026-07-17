import { describe, it, expect } from "vitest";
import { extractKeywords } from "../sources";

describe("extractKeywords", () => {
  it("extracts meaningful keywords from an idea", () => {
    const idea =
      "A platform that uses AI to help indie game developers automate playtesting and bug detection";
    const keywords = extractKeywords(idea);
    expect(keywords.length).toBeGreaterThan(0);
    expect(keywords).toContain("platform");
    expect(keywords).toContain("developers");
  });

  it("filters out short words and stopwords", () => {
    const idea = "An app for the web that does things";
    const keywords = extractKeywords(idea);
    expect(keywords).not.toContain("an");
    expect(keywords).not.toContain("for");
    expect(keywords).not.toContain("the");
  });

  it("returns empty for very short input", () => {
    const keywords = extractKeywords("a an");
    expect(keywords).toEqual([]);
  });
});
