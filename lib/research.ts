export const preprints = [
  {
    slug: "llm-inference-efficiency",
    topic: "ML systems",
    title: "A Reproducible Protocol for Benchmarking Inference Efficiency of Sub-3B Open-Weight Language Models on Commodity GPUs, with Reference Estimates",
    summary: "A reproducible protocol for comparing peak GPU memory, time to first token, and decoding throughput across three open-weight models on an NVIDIA T4. The paper reports reference estimates, not GPU measurements.",
    date: "2026-07-10",
    doi: "10.5281/zenodo.21300368",
  },
  {
    slug: "severance-letter-red-flags",
    topic: "Applied NLP",
    title: "Rule-Based vs. LLM-Based Red-Flag Detection in Severance Letters: A Comparative Analysis Grounded in Indian and US Employment Law",
    summary: "Compares a statute-grounded rules engine with an LLM baseline on 150 synthetic severance letters covering 22 red-flag types. The rules engine found more of the labeled flags and the paper proposes using an LLM to explain the results.",
    date: "2026-07-11",
    doi: "10.5281/zenodo.21306634",
  },
] as const

export const doiUrl = (doi: string) => `https://doi.org/${doi}`
