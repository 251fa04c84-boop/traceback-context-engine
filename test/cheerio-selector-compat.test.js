"use strict";

const assert = require("node:assert/strict");
const { test } = require("node:test");
const cheerio = require("cheerio");

// @forge/manifest pulls Cheerio and cheerio-select transitively. This test
// protects the pinned css-select/css-what compatibility override from silently
// breaking Cheerio's CommonJS and jQuery positional-selector path.
test("Cheerio selector stack supports positional selectors with patched css-what", () => {
  const $ = cheerio.load(
    "<ul><li class=\"item\">first</li><li class=\"item\">second</li></ul>"
  );

  assert.equal($("li.item:first").text(), "first");
  assert.equal($("li.item:eq(1)").text(), "second");
  assert.equal($("li.item:not(:first)").text(), "second");
});
