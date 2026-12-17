import { getImage } from "astro:assets";
import path from "node:path";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { visit } from "unist-util-visit";
import { resolveImageAsset } from "./asset-utils";

const parser = unified().use(remarkParse);

// 只处理清洗后的正文。按节点位置倒序替换，保留代码示例和其余 Markdown 原文。
export async function resolveLlmsImages(
	markdown: string,
	filePath: string | undefined,
	site: string,
): Promise<string> {
	let body = markdown;
	if (!filePath || !body.includes("![")) return body;
	const base = path.relative(path.resolve("src"), path.dirname(filePath));
	const images: { start: number; end: number; url: string }[] = [];
	visit(parser.parse(body), "image", ({ position, url }) => {
		const start = position?.start.offset;
		const end = position?.end.offset;
		if (
			start === undefined ||
			end === undefined ||
			!url ||
			/^(?:[a-z]+:|#)/i.test(url)
		)
			return;
		images.push({ start, end, url });
	});
	for (const { start, end, url } of images.reverse()) {
		const source = body.slice(start, end);
		const offset = source.indexOf(url, source.lastIndexOf("](") + 2);
		if (offset < 0) continue;
		let src = url;
		if (!url.startsWith("/")) {
			let decoded: string;
			try {
				decoded = decodeURIComponent(url);
			} catch {
				continue;
			}
			const asset = await resolveImageAsset(decoded, base);
			if (typeof asset === "string") continue;
			src = (await getImage({ src: asset })).src;
		}
		const at = start + offset;
		body =
			body.slice(0, at) + new URL(src, site).href + body.slice(at + url.length);
	}
	return body;
}
