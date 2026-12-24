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
    const wordforge = cards.find(p => p.title === "WordForge")
    assert.equal(wordforge.liveUrl, "https://wordforge.in/")
    assert.match(wordforge.description, /Classroom with free printable lessons and worksheets/)
    assert.ok(fs.existsSync(path.join(root, "public", wordforge.image)))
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

test("Every Selected Works button targets the same project as its animated track", () => {
    const { projectAtScroll, scrollForProject } = load("lib/project-navigation.ts")
    for (const viewport of [390, 640, 731, 936, 1080]) {
        for (const section of [9 * viewport - 260, 9 * viewport, 9 * viewport + 155.5]) {
            for (let index = 0; index < 9; index++) {
                const destination = scrollForProject(index, section, viewport, 9)
                assert.equal(projectAtScroll(Math.round(destination), section, viewport, 9), index)
                assert.ok(Math.abs(destination / (section - viewport) * 8 - index) < 1e-9)
            }
            assert.equal(projectAtScroll(-25, section, viewport, 9), 0)
            assert.equal(projectAtScroll(section, section, viewport, 9), 8)
            assert.equal(scrollForProject(-1, section, viewport, 9), 0)
            assert.equal(scrollForProject(10, section, viewport, 9), section - viewport)
        }
    }
    assert.equal(scrollForProject(0, 640, 640, 1), 0)
    assert.equal(projectAtScroll(100, 640, 640, 9), 0)
})


test("Featured project visuals use real sources without illustrating internal banking work", () => {
    const cards = profile.featured
    for (const slug of ["ChargerOS", "MedRAG", "wordforge", "crime-connect-fbi", "smart-maps-3d"]) {
        const project = cards.find(card => card.slug === slug)
        assert.match(project.image, /^\/images\/project-.*\.webp$/)
        assert.ok(fs.existsSync(path.join(root, "public", project.image)))
        assert.ok(project.imageAlt)
    }
    assert.equal(cards.find(card => card.slug === "intellect-emi-platform").image, undefined)
    const summit = cards.find(card => card.slug === "ecell-mes-2025")
    assert.equal(summit.image, undefined)
    assert.equal(summit.liveUrl, "https://www.manipal.edu/news-and-events/news/manipal-entrepreneurship-summit-2025")
    assert.ok(cards.every(card => card.image !== "/images/tech-workspace.png"))
})

test("only the active and neighbouring project images warm near the carousel", () => {
    const { shouldWarmProjectImage } = load("lib/project-navigation.ts")
    assert.deepEqual([0, 1, 2, 3].filter(i => shouldWarmProjectImage(i, 0, false)), [])
    assert.deepEqual([0, 1, 2, 3].filter(i => shouldWarmProjectImage(i, 0, true)), [0, 1])
    assert.deepEqual([4, 5, 6, 7, 8].filter(i => shouldWarmProjectImage(i, 6, true)), [5, 6, 7])
})

test("three distinct case studies link to current featured work; banking stays private", () => {
    const { caseStudies, caseStudyForProject } = load("lib/case-studies.ts")
    assert.equal(new Set(caseStudies.map(x => x.slug)).size, 3)
    for (const study of caseStudies) assert.ok(profile.featured.some(p => p.slug === study.projectSlug))
    const banking = caseStudyForProject("intellect-emi-platform")
    assert.equal(banking.links.length, 0)
    assert.equal(banking.checked, null)
    assert.match(banking.disclosure, /Client data/)
    assert.equal(caseStudyForProject("ChargerOS"), undefined)
})
