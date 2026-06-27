import type { SearchResult } from "./types";

async function serperSearch(query: string): Promise<SearchResult[]> {
  const apiKey = process.env.SERPER_API_KEY;
  if (!apiKey) return [];

  const response = await fetch("https://google.serper.dev/search", {
    method: "POST",
    headers: {
      "X-API-KEY": apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ q: query, num: 10 }),
  });

  if (!response.ok) return [];

  const data = await response.json();
  const results: SearchResult[] = [];

  if (data.organic) {
    for (const item of data.organic) {
      results.push({
        title: item.title || "",
        snippet: item.snippet || "",
        link: item.link || "",
      });
    }
  }

  return results;
}

export async function researchCompany(
  company: string,
  jobTitle: string
): Promise<SearchResult[]> {
  const queries = [
    `"${company}" company culture values mission`,
    `"${company}" "${jobTitle}" interview questions glassdoor`,
    `"${jobTitle}" interview questions common 2025`,
  ];

  const results = await Promise.all(queries.map(serperSearch));
  const allResults = results.flat();

  const seen = new Set<string>();
  return allResults.filter((r) => {
    if (seen.has(r.link)) return false;
    seen.add(r.link);
    return true;
  });
}
