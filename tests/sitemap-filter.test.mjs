import assert from "node:assert/strict";
import test from "node:test";
import {
	getDisabledPages,
	isSitemapPageAllowed,
} from "../src/config/sitemapFilter.ts";

test("sitemap filters only disabled route roots under the configured base", () => {
	for (const section of getDisabledPages()) {
		assert.equal(
			isSitemapPageAllowed(`/blog/${section}/item/`, "/blog"),
			false,
		);
		assert.equal(
			isSitemapPageAllowed(`/blog/posts/${section}/`, "/blog/"),
			true,
		);
	}
	assert.equal(isSitemapPageAllowed("/404.html", "/"), false);
});
