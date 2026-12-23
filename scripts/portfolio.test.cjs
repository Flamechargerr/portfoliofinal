// Run with node --test scripts/portfolio.test.cjs after npm ci.
const test = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")
const ts = require("typescript")
const path = require("node:path")
const root = path.join(__dirname, "..")

// Transpile only the units under test, with no network or production cache.
function load(file, imports = {}) {
    const source = fs.readFileSync(path.join(root, file), "utf8")
    const { outputText } = ts.transpileModule(source, {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    })
    const exports = {}
    new Function("exports", "require", outputText)(exports, name => {
        assert.ok(Object.hasOwn(imports, name), "Unexpected import " + name)
        return imports[name]
    })
    return exports
}
const data = load("lib/github-data.ts")
const profile = load("lib/portfolio.ts", { "./github-data": data })
const repo = (i, fields = {}) => ({
    name: "example-" + i, private: false, fork: false, archived: false, stargazers_count: 2,
    forks_count: 1, language: "TypeScript", pushed_at: "2026-03-01T00:00:00Z", homepage: null, ...fields,
})
const days = Array.from({ length: 365 }, (_, i) => ({
    date: new Date(Date.now() - (364 - i) * 86400000).toISOString().slice(0, 10),
    count: i % 2, level: i % 2,
}))

test("Complete pages, owned counts, zero stars and recent order", async () => {
    const pages = [Array.from({ length: 100 }, (_, i) => repo(i)),
        [repo(100, { fork: true }), repo(101, { archived: true }),
            repo(102, { name: "mEdRaG", stargazers_count: 0, homepage: "javascript:void(0)", pushed_at: "2026-12-01T00:00:00Z" })]]
    const result = await data.repositories(async url => pages[Number(new URL(url, "https://example.org").searchParams.get("page")) - 1])
    assert.equal(result.publicRepos, 103)
    assert.equal(result.stars, 200)
    assert.equal(result.forks, 101)
    assert.equal(result.projects[0].name, "mEdRaG")
    assert.equal(result.projects[0].homepage, null)
    const cards = profile.projectCards(result)
    assert.equal(cards.find(p => p.title === "MedRAG").stars, 0)
    assert.ok(cards.filter(p => p.caseStudy).every(p => !p.githubUrl))
    assert.equal(cards.find(p => p.title === "WordForge").liveUrl, "https://wordforge.in/")
    assert.equal((await data.repositories(async () => [])).stars, 0)
})

test("Partial, private, duplicate and malformed repository responses cannot produce totals", async () => {
    for (const payload of [null, {}, [repo(1, {private:true})], [repo(1),repo(1)], [repo(1,{forks_count:-1})]]) {
        await assert.rejects(data.repositories(async () => payload))
    }
    await assert.rejects(data.repositories(async url => {
        if (url.endsWith("page=2")) throw Error("Rate limited")
        return Array.from({ length: 100 }, (_, i) => repo(i))
    }))
})

test("Chart and displayed count come from exactly the same dates", () => {
    assert.equal(data.calendar({contributions:days, total:{lastYear:9999}}).total, 182)
    assert.throws(() => data.calendar({contributions:days.slice(1)}))
    assert.throws(() => data.calendar({contributions:days}, Date.now() + 9 * 86400000))
    assert.throws(() => data.calendar({contributions:[days[1], ...days.slice(1)]}))
    assert.throws(() => data.calendar({contributions:[{...days[0], level:5}, ...days.slice(1)]}))
})

test("Repository and calendar outages are independent. No invented counters.", async t => {
    const api = load("app/api/github-stats/route.ts", {
        "@/lib/github-data": data, "next/cache": { unstable_cache: fn => fn },
    })
    for (const [repos, activity] of [[true,true], [false,true], [true,false], [false,false]]) {
        const mock = t.mock.method(globalThis, "fetch", async url => {
            const isRepo = url.startsWith("https://api.github.com/")
            if (!(isRepo ? repos : activity)) return new Response(null, {status:429})
            return Response.json(isRepo ? [repo(1)] : {contributions:days})
        })
        const response = await api.GET()
        const body = await response.json()
        assert.equal(response.status, repos || activity ? 200 : 503)
        assert.equal(body.stats?.stars, repos ? 2 : undefined)
        assert.equal(body.activity?.total, activity ? 182 : undefined)
        mock.mock.restore()
    }
})
test("No duplicate records, job simulations in employment, or private invitation links", () => {
    const {credentials, achievements, simulations, timeline, featured, trainingText} = profile
    assert.equal(new Set(achievements.map(x => x.id)).size, achievements.length)
    assert.equal(new Set(featured.map(x => x.slug)).size, featured.length)
    assert.equal(credentials.filter(c => /McKinsey/.test(c.title)).length, 1)
    assert.match(credentials.find(c => /McKinsey/.test(c.title)).credentialUrl, /^https:\/\/www\.credly\.com\/badges\/[a-f0-9-]+$/)
    assert.ok(simulations.every(c => /Forage/.test(c.event)))
    assert.ok(!credentials.some(c => /Forage/.test(c.event)))
    assert.doesNotMatch(JSON.stringify(timeline), /McKinsey|Forage|Morgan|Mastercard|Google Developer/)
    assert.match(trainingText, /McKinsey\.org Forward Program/)
    assert.doesNotMatch(JSON.stringify(achievements), /credly\.com\/go|mail\.google/)
})

test("An expired server cache cannot masquerade as fresh data", async () => {
    const cached = [ { fetchedAt: "2000-01-01T00:00:00Z" }, { days: [{date:"2000-01-01"}] } ]
    const api = load("app/api/github-stats/route.ts", {
        "@/lib/github-data": data,
        "next/cache": { unstable_cache: () => async () => cached.shift() },
    })
    assert.equal((await api.GET()).status, 503)
})

test("Blog routes stay unique with reading times calculated from current copy", () => {
    const blog = load("lib/blog-data.ts")
    assert.equal(new Set(blog.getAllBlogSlugs()).size, blog.blogPosts.length)
    for (const post of blog.blogPosts) {
        assert.equal(blog.getBlogPost(post.slug), post)
        assert.equal(post.readTime, Math.ceil(post.content.trim().split(/\s+/).length / 200) + " min read")
    }
})

test("Recent cards and language bars use public data and render the outage state", async () => {
    const React = require("react")
    const { renderToStaticMarkup } = require("react-dom/server")
    const source = fs.readFileSync(path.join(root, "components/current-work-section.tsx"), "utf8")
    const { outputText } = ts.transpileModule(source, {
        compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    })
    let snapshot
    const mocks = {
        "react": React,
        "react/jsx-runtime": require("react/jsx-runtime"),
        "framer-motion": { motion: { div: "div" }, useInView: () => true },
        "./github-provider": { useGitHub: () => snapshot },
        "@/lib/github-data": data,
        "@/lib/portfolio": profile,
    }
    const exports = {}
    new Function("exports", "require", outputText)(exports, name => mocks[name])
    const render = () => renderToStaticMarkup(React.createElement(exports.default))
    assert.match(render(), /Loading activity/)
    snapshot = { stats: null, activity: null }
    assert.match(render(), /Repository details unavailable/)
    assert.doesNotMatch(render(), /% of repos|Pushed [0-9]/)
    snapshot.stats = await data.repositories(async () => [
        repo(1, { name: "first", language: "Go", pushed_at: "2026-12-20T12:00:00Z" }),
        repo(2, { language: "Python" }),
        repo(3, { language: "Go", fork: true }),
    ])
    const cards = render()
    assert.match(cards, /Pushed 2026-12-20 UTC/)
    assert.match(cards, /github.com\/Flamechargerr\/first/)
    assert.match(cards, /50% of repos/)
    assert.doesNotMatch(cards, /NaN|undefined|viewing now/)
})
