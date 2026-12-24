const { readFileSync } = require("node:fs")
const { join } = require("node:path")
const assert = require("node:assert/strict")
const test = require("node:test")
const React = require("react")
const { renderToStaticMarkup } = require("react-dom/server")
const ts = require("typescript")

function load(file, imports = {}) {
  const { outputText } = ts.transpileModule(readFileSync(join(__dirname, "..", file), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 },
  })
  const exports = {}
  new Function("exports", "require", outputText)(exports, name => imports[name] ?? require(name))
  return exports
}

const research = load("lib/research.ts")
const section = load("components/research-section.tsx", {
  "next/link": { default: ({ prefetch, ...props }) => React.createElement("a", props) },
  "@/lib/research": research,
})

test("Homepage research section has two versioned DOI links and a crawlable research link", () => {
  const html = renderToStaticMarkup(React.createElement(section.default))
  assert.match(html, /href="\/research"/)
  assert.equal([...html.matchAll(/href="https:\/\/doi\.org\/(.*?)"/g)].map(match => match[1]).join(","), "10.5281/zenodo.21300368,10.5281/zenodo.21306634")
  assert.match(html, /reference estimates, not GPU measurements/)
  assert.match(html, /150 synthetic severance letters/)
})

test("Research page metadata and public scholarly records agree with the visible citations", () => {
  const site = "https://anamay.vercel.app"
  const page = load("app/research/page.tsx", {
    "next/link": { default: props => React.createElement("a", props) },
    "@/components/research-section": section,
    "@/lib/portfolio": { profile: { site } },
    "@/lib/research": research,
  })
  assert.equal(page.metadata.alternates.canonical, site + "/research")
  const html = renderToStaticMarkup(React.createElement(page.default))
  assert.equal((html.match(/<h2\b/g) ?? []).length, 2)
  assert.match(html, /not listed as peer-reviewed/)
  const [, script] = html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)
  const records = JSON.parse(script)["@graph"]
  assert.equal(records.length, 2)
  for (const record of records) {
    assert.equal(record.author.name, "Anamay Tripathy")
    assert.equal(record.author.url, site)
    assert.ok(html.includes(`href="${record.url}"`))
  }
})

test("Sitemap lists the canonical research route once", () => {
  const sitemap = load("app/sitemap.ts", {
    "@/lib/blog-data": { blogPosts: [] },
    "@/lib/case-studies": { caseStudies: [] },
  })
  assert.equal(sitemap.default().filter(entry => entry.url === "https://anamay.vercel.app/research").length, 1)
})
