import { expect, test } from "@playwright/test";

test("robots points to the sitemap and allows article assets", async ({
	request,
}) => {
	const response = await request.get("/robots.txt");
	expect(response.status()).toBe(200);
	const text = await response.text();
	expect(text).toMatch(/User-agent: \*\s+Allow: \//);
	expect(text).not.toContain("Disallow: /_astro/");
	expect(text).toMatch(/^Sitemap: https?:\/\/\S+\/sitemap-index\.xml$/m);
});

test("the public article directory and full archive agree", async ({
	request,
}) => {
	const index = await request.get("/llms.txt");
	const full = await request.get("/llms-full.txt");
	for (const response of [index, full]) {
		expect(response.status()).toBe(200);
		expect(response.headers()["content-type"]).toMatch(
			/^text\/(markdown|plain)/,
		);
	}
	const directory = await index.text();
	const archive = await full.text();
	const title = directory.split("\n")[0];
	expect(title).toMatch(/^# .+/);
	expect(archive).toContain(`${title} - Full Content Archive`);
	expect(directory).toContain("/llms-full.txt");
	const articles = directory.split("## Articles\n")[1].split("\n\n")[0];
	const urls = Array.from(
		articles.matchAll(/\]\((https?:\/\/[^)]+)\)/g),
		(m) => m[1],
	);
	expect(urls.length).toBeGreaterThan(0);
	expect(
		Array.from(archive.matchAll(/^- \*\*URL\*\*: (.+)$/gm), (m) => m[1]),
	).toEqual(urls);
	for (const text of [directory, archive]) {
		expect(text).not.toMatch(
			/encrypted-demo|This is a draft post|Encrypted Post Demo|This content is password-protected|shirone2026/,
		);
	}
	for (const match of archive.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)) {
		expect(match[1]).toMatch(/^https?:\/\//);
	}
});
