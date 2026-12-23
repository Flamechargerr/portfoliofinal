export interface BlogPost {
    id: number
    slug: string
    title: string
    excerpt: string
    content: string
    date: string
    readTime: string
    category: string
    image: string
    tags: string[]
    author: {
        name: string
        avatar: string
        role: string
    }
}

const articles: Omit<BlogPost, "readTime">[] = [
    {
        id: 7,
        slug: "medrag-production-hardened-clinical-genai-rag-platform",
        title: "MedRAG and the evidence behind an answer",
        excerpt: "How I built a biomedical literature search prototype and checked how closely its answers follow the retrieved passages.",
        date: "June 1, 2026",
        category: "AI & ML",
        image: "/images/project-medrag-retrieval.webp",
        tags: ["Python", "FAISS", "Flask", "MedCPT", "Next.js"],
        author: {
            name: "Anamay Tripathy",
            avatar: "/images/anamay-profile.png",
            role: "Author"
        },
        content: `
## What does the citation actually support?

A link at the bottom of an answer leaves the reader with another task. Which sentence came from which passage? I built MedRAG to put the retrieved text next to the answer so readers can check the connection themselves.

## From a question to a passage

The browser sends a question to a Flask service. The service searches for relevant biomedical passages. It can use MedCPT with multiple collections when those indexes are available, or a smaller FAISS index for local experiments.

The interface streams the answer and displays the sources. Without a model provider, the offline path can still show relevant excerpts. That makes it possible to inspect retrieval before spending time on generation.

## Two different checks

I use sentence-level grounding to look for statements that lack support in the passages. When a reference answer is available, ROUGE-L lets me compare the wording of the generated and reference answers. The two checks answer different questions. A response can repeat a reference phrase while leaving out a critical condition.

This is a research prototype. Neither metric establishes clinical accuracy or suitability for patient care.

[View MedRAG on GitHub](https://github.com/Flamechargerr/MedRAG)
        `
    },
    {
        id: 6,
        slug: "chargeros-interactive-browser-desktop-simulation",
        title: "ChargerOS: Building a Fully-Featured Desktop Simulator in React",
        excerpt: "How I engineered a complete browser-based operating system shell simulation with a draggable window manager, Unix-style virtual filesystem, persistent storage, and a suite of 59 built-in apps.",
        date: "May 1, 2026",
        category: "Systems",
        image: "/images/project-chargeros-apps.webp",
        tags: ["React", "TypeScript", "Vite", "Window Manager", "Tailwind CSS"],
        author: {
            name: "Anamay Tripathy",
            avatar: "/images/anamay-profile.png",
            role: "Author"
        },
        content: `
## The Vision

What started as a simple experiment in window management evolved into a fully realized desktop operating system simulation inside a browser tab. ChargerOS 🔥 recreates a complete computing environment — complete with authentication, wallpaper configuration, panels, taskbars, draggable/resizable windows, an interactive command-line terminal, a Unix-style virtual filesystem, and a suite of **59 built-in applications**.

The ultimate goal was to build a system that was decoupled, performant, and completely client-side.

## Core Architectural Concepts

Operating systems are complex states of coordinates, processes, and data. In a React framework, managing this without triggering laggy global re-renders required decoupling the OS shell state from individual application modules.

\`\`\`
  +-------------------------------------------------+
  |                  Vite / React                   |
  +-------------------------------------------------+
                           |
                           v
                  +-----------------+
                  |   AuthContext   |
                  +-----------------+
                           |
                           v
                +---------------------+
                |  FileSystemContext  |
                +---------------------+
                           |
                           v
                +---------------------+
                |   DesktopContext    |
                +---------------------+
                           |
                           +---------> [Desktop Shell]
                           +---------> [Taskbar & App Menu]
                           +---------> [Window Manager]
                                             |
                                             v
                                      [59 App Modules]
\`\`\`

### 1. Draggable & Resizable Window Manager
Each window is treated as an active process with coordinates (\`x, y\`), dimensions (\`width, height\`), a minimize/maximize state, and a dynamic \`zIndex\`. Focus tracking is managed through an array of open window IDs, where clicking any window moves its ID to the top of the stack, dynamically updates the z-indices, and triggers hardware-accelerated transforms.

### 2. Unix-Style Virtual Filesystem
To make the OS simulation feel authentic, I built a hierarchical virtual filesystem tree from scratch in TypeScript. 
- Directories like \`/home\`, \`/etc\`, \`/var\`, and \`/tmp\` are stored as recursive JSON nodes.
- Exposes standard filesystem APIs: \`readFile\`, \`writeFile\`, \`createFolder\`, \`deleteFile\`, and \`listDir\`.
- Exposes persistent synchronization to the browser's \`localStorage\` API, ensuring folders and customized configurations persist across browser sessions.

## The Interactive Terminal

One of the most complex apps is the simulated **Terminal**. It integrates directly with the virtual filesystem, allowing users to run interactive commands.

\`\`\`typescript
// Command dispatcher interface
interface ShellCommand {
    name: string;
    execute: (args: string[]) => string;
}

const commands: Record<string, ShellCommand> = {
    ls: {
        name: "ls",
        execute: (args) => {
            const contents = fileSystem.listDir(currentPath);
            return contents.map(item => item.name).join("  ");
        }
    },
    cd: {
        name: "cd",
        execute: (args) => {
            const target = args[0] || "/home";
            if (fileSystem.changeDirectory(target)) {
                setCurrentPath(target);
                return "";
            }
            return \`cd: no such file or directory: \${target}\`;
        }
    },
    neofetch: {
        name: "neofetch",
        execute: () => \`
   /\\_/\\      ChargerOS 🔥 2026
  ( o.o )     OS: React 19 / TS 5.9
   > ^ <      Shell: Terminal Emulator
  /     \\     Uptime: \${Math.floor(performance.now() / 1000)}s
  \\_____/     Persistence: LocalStorage
\`
    }
};
\`\`\`

## Scaling to 59 Apps

Managing 59 separate apps inside a single React bundle would typically create a heavy initial download size. I solved this by leveraging a register-pattern database, decoupling app metadata (icon, categories, dimensions) from their runtime dependencies. The suite spans:
- **Productivity & Office**: Word Writer, Spreadsheet engine, Todo list, PDF Reader, Calendar.
- **Media & Design**: Music Player, Canvas Paint program, ASCII Art generator.
- **Utilities**: Network tools, Scientific calculators, password generator.
- **Games**: Solitaire, Chess, Minesweeper, Tetris, Snake.

## Lessons Learned

1. **Keep CSS Hardware-Accelerated:** Using CSS margins or layout triggers (like grid changes) for window dragging is too expensive. We use \`transform: translate3d(x, y, 0)\` to offload window movements directly to the GPU.
2. **Persistence Compression:** Browsers cap \`localStorage\` at 5MB. As users build files, we compress the virtual filesystem JSON serialization to save bandwidth.
3. **Decoupled Providers:** Keeping the file system, authentication, and window managers as separate React context providers keeps the codebase modular and readable.

Check out the full repository and deployment instructions at [github.com/Flamechargerr/ChargerOS](https://github.com/Flamechargerr/ChargerOS).
        `
    },
    {
        id: 1,
        slug: "building-crimeconnect-fbi-graph-intelligence",
        title: "CrimeConnect and the design of a case dashboard",
        excerpt: "How I organized a case management prototype around linked records, timelines and map views.",
        date: "Apr 15, 2026",
        category: "Full Stack",
        image: "/images/project-crimeconnect-dashboard.webp",
        tags: ["Next.js", "React", "Prisma", "Leaflet"],
        author: {
            name: "Anamay Tripathy",
            avatar: "/images/anamay-profile.png",
            role: "Author"
        },
        content: `
## Start with one case

A dashboard can summarize hundreds of records and still make it hard to find one event. In CrimeConnect, I used the individual case as the starting point. A reader can move from a case overview to its investigation timeline and related evidence.

## Three ways to find a record

The command palette is useful when someone knows a name or identifier. A timeline puts events in order. A Leaflet map makes locations easier to compare. Each view answers a different question about the same collection of records.

## Keeping the prototype understandable

The interface uses Next.js and React, with Prisma for the data layer. For a walkthrough, I start on the dashboard, open a case and follow it into the timeline. This gives the summary counts context. CrimeConnect is a portfolio project with a fictional agency theme. It has no official agency affiliation.

[View crime-connect-fbi on GitHub](https://github.com/Flamechargerr/crime-connect-fbi)
        `
    },
    {
        id: 2,
        slug: "vartificial-intelligence-football-prediction",
        title: "Predicting Premier League results before kickoff",
        excerpt: "How I used rolling form, Elo ratings and a time-based test split to compare three match outcomes.",
        date: "Apr 8, 2026",
        category: "Machine Learning",
        image: "/images/project-vartificial.png",
        tags: ["Python", "NumPy", "Flask", "SQLite", "Elo"],
        author: {
            name: "Anamay Tripathy",
            avatar: "/images/anamay-profile.png",
            role: "Author"
        },
        content: `
## What could the model know at kickoff?

When predicting a match, the most important boundary is time. Including the shots or cards from the match being predicted would let the model see part of the outcome. VARtificial uses information available before kickoff, including rolling form, Elo ratings and head-to-head history.

## Estimating three outcomes

The model uses multinomial logistic regression implemented in NumPy. A softmax converts the three scores to probabilities for a home win, draw and away win. A Flask API serves predictions to a React interface.

## Testing on later seasons

I split matches chronologically and calculate the feature means and standard deviations using only training matches. I then apply those same values to later seasons. Predicting a home win every time gives a simple baseline.

Accuracy counts only the most likely class. Log loss also reflects how confident the model was. An overconfident wrong prediction costs more than a close call. The repository documents the evaluation period, baseline and results for the current model.

[View VARtificial-Intelligence on GitHub](https://github.com/Flamechargerr/VARtificial-Intelligence)
        `
    },
    {
        id: 3,
        slug: "hadoop-3-node-cluster-twitter-sentiment",
        title: "Hadoop on 3 Nodes: Building a Twitter Sentiment Pipeline the Hard Way",
        excerpt: "How our team built a real distributed Hadoop cluster across two machines (a MacBook and a WSL node called Manas), deployed a Spark streaming processor, and visualised real-time Twitter sentiment on a live dashboard.",
        date: "Apr 12, 2026",
        category: "Big Data",
        image: "/images/tech-workspace.png",
        tags: ["Hadoop", "Spark", "Kafka", "Big Data", "Distributed Systems"],
        author: {
            name: "Anamay Tripathy",
            avatar: "/images/anamay-profile.png",
            role: "Author"
        },
        content: `
## Why Do This on Real Hardware?

Most "distributed system" tutorials run three Docker containers on a single laptop. That's fine for learning the API but it teaches you nothing about the actual pain of distributed computing — network partitions, SSH trust, port firewalls, hostname resolution, clock drift.

For our Big Data (BDAT) course at MIT Manipal, our team decided to run a real 3-node Hadoop cluster: my MacBook as the master (NameNode + ResourceManager), a Windows Subsystem for Linux box ("Manas") as a DataNode, and a third virtual node.

## The Setup

**Node 1 — MacBook (Master)**
- Hadoop 3.3.6, Java 11, macOS 14
- NameNode, ResourceManager, HistoryServer

**Node 2 — Manas (WSL2 on Windows)**
- Ubuntu 22.04 inside WSL2
- DataNode, NodeManager

The very first problem: WSL2 dynamically reassigns its IP on every restart. We solved it by binding a static IP via \`.wslconfig\` and adding a \`hosts\` entry on the Mac.

\`\`\`bash
# /etc/hosts on MacBook
192.168.1.42  manas
192.168.1.42  manas.local
\`\`\`

## Getting SSH to Work

Hadoop requires passwordless SSH between all nodes. This took an embarrassing 4 hours to debug — the issue was that WSL2's SSH server wasn't starting automatically.

\`\`\`bash
# On Manas (WSL)
sudo service ssh start
sudo ufw allow 22

# On Mac (test)
ssh hadoop@manas "echo 'Connected'"
\`\`\`

## HDFS and MapReduce

Once the cluster was up, we ran a MapReduce word count on a 500MB Twitter dataset to verify everything worked:

\`\`\`bash
hdfs dfs -put tweets_500mb.json /input/

hadoop jar $HADOOP_HOME/share/hadoop/mapreduce/hadoop-mapreduce-examples-*.jar \
  wordcount /input/tweets_500mb.json /output/wordcount

hdfs dfs -cat /output/wordcount/part-r-00000 | sort -k2 -rn | head -20
\`\`\`

Completion time: **4 min 12 sec** across our 2-node cluster. On my laptop alone: 11 min 40 sec. Real distributed speedup on real hardware.

## Kafka + Spark Streaming Sentiment

The real project was a live sentiment pipeline:

\`\`\`
Twitter API → Kafka topic → Spark Structured Streaming → Postgres → Dashboard
\`\`\`

\`\`\`python
from pyspark.sql import SparkSession
from pyspark.sql.functions import from_json, col, udf
from pyspark.sql.types import StringType, StructType, StructField
from transformers import pipeline

# Load sentiment model (DistilBERT fine-tuned on Twitter data)
sentiment = pipeline("sentiment-analysis", model="cardiffnlp/twitter-roberta-base-sentiment")

@udf(StringType())
def get_sentiment(text):
    if not text:
        return "NEUTRAL"
    result = sentiment(text[:512])[0]
    return result["label"]

spark = SparkSession.builder \
    .appName("TwitterSentiment") \
    .config("spark.jars.packages", "org.apache.spark:spark-sql-kafka-0-10_2.12:3.4.0") \
    .getOrCreate()

schema = StructType([StructField("text", StringType()), StructField("created_at", StringType())])

df = spark.readStream \
    .format("kafka") \
    .option("kafka.bootstrap.servers", "localhost:9092") \
    .option("subscribe", "tweets") \
    .load() \
    .select(from_json(col("value").cast("string"), schema).alias("data")) \
    .select("data.*") \
    .withColumn("sentiment", get_sentiment(col("text")))

df.writeStream \
    .foreachBatch(write_to_postgres) \
    .outputMode("append") \
    .start() \
    .awaitTermination()
\`\`\`

## The Dashboard

The monitoring dashboard showed cluster health, HDFS utilisation, active Spark jobs, and a live sentiment gauge — all updating every 5 seconds. Getting it to show real DataNode metrics (not just "Unknown") required fixing the \`dfs.datanode.hostname\` config to broadcast the actual LAN IP instead of localhost.

## Biggest Lessons

1. **Hostname resolution is everything** — When a node fails to connect, check DNS and hosts files on each machine.
2. **WSL2 networking is awkward** — It's a NAT'd VM, not a real LAN node. Plan for this.
3. **Start with small data first** — Test your pipeline on 100 lines before throwing 500MB at it.
4. **Spark's web UI is your best friend** — localhost:4040 shows exactly where your job is spending time.

This was the most challenging and rewarding project of my second year. Raw distributed systems on real hardware — no Docker shortcuts.

[View project on GitHub →](https://github.com/Flamechargerr/bdat_project_animoXmanas)
        `
    },
    {
        id: 4,
        slug: "smart-maps-3d-webgl-geospatial",
        title: "Previewing a turn in Smart Maps 3D",
        excerpt: "A Mumbai route from CSMT to the Gateway of India shows why a map needs both an overview and a close view of the next turn.",
        date: "Mar 25, 2026",
        category: "WebGL",
        image: "/images/project-smartmaps-route.webp",
        tags: ["MapLibre", "TypeScript", "OpenStreetMap"],
        author: {
            name: "Anamay Tripathy",
            avatar: "/images/anamay-profile.png",
            role: "Author"
        },
        content: `
## A route through Mumbai

Search for the Gateway of India and choose Chhatrapati Shivaji Maharaj Terminus as the starting point. Switching between walking, cycling and driving recalculates the route. The overview helps compare the paths, but a whole-city view makes an individual turn hard to read.

## Move from overview to street level

Selecting an instruction highlights a numbered pin and aligns the camera with the direction of travel. That makes it easier to tell which road the instruction refers to. The overview control brings the entire route back into view.

On a phone, the directions sit below the map. That keeps the selected intersection visible while the user reads the maneuver.

## Where the map comes from

MapLibre GL JS renders the streets and buildings. OpenFreeMap provides the map style, with data from OpenStreetMap contributors. Search and routing depend on network services, so their availability matters separately from the rendering speed of the map.

[View smart-maps-3d on GitHub](https://github.com/Flamechargerr/smart-maps-3d)
        `
    },
    {
        id: 5,
        slug: "internmailer-bulk-email-automation",
        title: "Organizing an internship search with InternMailer",
        excerpt: "A look at how I connected job discovery, résumé comparison and application tracking in a Python project.",
        date: "Mar 10, 2026",
        category: "Python",
        image: "/images/project-emiplatform.png",
        tags: ["Python", "Flask", "Job tracking"],
        author: {
            name: "Anamay Tripathy",
            avatar: "/images/anamay-profile.png",
            role: "Author"
        },
        content: `
## What belongs in the tracker?

An internship search creates a record for every role. I want to know where the posting came from, what the employer asked for, which résumé I prepared and what happened next. InternMailer puts those tasks in one dashboard.

## From a job description to a draft

The project reads a résumé and compares it with a job description. A match score can help order the review queue. The useful step is reading the requirements and finding concrete evidence in a project or internship. A missing skill is a gap to review, never a reason to invent experience.

## Keeping the record accurate

A prepared application and a submitted application are different states. A useful tracker keeps them separate so a draft cannot be mistaken for an application or a response. The repository describes the Flask dashboard and the available automation options.

[View InternMailer on GitHub](https://github.com/Flamechargerr/InternMailer)
        `
    },
]

export const blogPosts: BlogPost[] = articles.map(post => ({
    ...post,
    readTime: `${Math.max(1, Math.ceil(post.content.trim().split(/\s+/).length / 200))} min read`,
})).sort((a, b) => Date.parse(b.date) - Date.parse(a.date))

export function getBlogPost(slug: string): BlogPost | undefined {
    return blogPosts.find(post => post.slug === slug)
}

export function getAllBlogSlugs(): string[] {
    return blogPosts.map(post => post.slug)
}
