import { toAbsoluteUrl } from "@utils/url-utils";
import type { APIRoute } from "astro";
import { llmsConfig } from "@/config/llmsConfig";

export const GET: APIRoute = ({ site }) => {
	// 文章配图和渲染资源也由 /_astro/ 提供。
	const lines = [
		"User-agent: *",
		"Allow: /",
		"",
		`Sitemap: ${toAbsoluteUrl("/sitemap-index.xml", site)}`,
	];
	if (llmsConfig.enable) {
		lines.push(`# ${toAbsoluteUrl("/llms.txt", site)}`);
	}
	return new Response(`${lines.join("\n")}\n`, {
		headers: { "Content-Type": "text/plain; charset=utf-8" },
	});
};
