import { countOccurrences, pageWords } from "@/lib/keyword-metrics";
import type { ReadabilityAnalysisResult, SeoCheckItem } from "@/lib/cms-types";
import { extractMarkdownFeatures } from "@/lib/rich-text";

export const READABILITY_DISCLAIMER =
  "Readability metrics are advisory editorial guidance to make guides easy for parents and students to scan. They never block publishing.";

const ENGLISH_TRANSITION_WORDS = [
  "however",
  "therefore",
  "moreover",
  "furthermore",
  "additionally",
  "in addition",
  "for example",
  "for instance",
  "as a result",
  "consequently",
  "meanwhile",
  "similarly",
  "finally",
  "first",
  "second",
  "third",
  "next",
  "then",
  "because",
  "since",
  "although",
  "while",
  "overall",
  "in summary",
  "specifically",
  "importantly",
];

const transitionPattern = new RegExp(
  "\\b(?:" + ENGLISH_TRANSITION_WORDS.join("|").replaceAll(" ", "[ \\t]+") + ")\\b", "i",
);
const allTransitions = new RegExp(transitionPattern.source, "gi");

const ENGLISH_STOPWORDS = new Set([
  "the", "and", "for", "that", "with", "this", "you", "your", "from", "are",
  "have", "has", "was", "were", "will", "can", "all", "not", "but", "they",
  "their", "our", "out", "into", "more", "about", "what", "when", "which",
  "who", "how", "one", "two", "also", "been", "each", "than", "then",
  "some", "any", "most", "many", "very", "such", "may", "only", "make",
  "every", "through", "between", "after", "before", "during", "while",
]);

function countSyllables(word: string): number {
  const clean = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!clean) return 0;
  if (clean.length <= 3) return 1;
  const trimmed = clean.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "");
  const matches = trimmed.match(/[aeiouy]{1,2}/g);
  return Math.max(1, matches ? matches.length : 1);
}

function detectLanguage(text: string): "en" | "other" {
  const arabicMatches = text.match(/[\u0600-\u06FF]/g)?.length || 0;
  const latinMatches = text.match(/[a-zA-Z]/g)?.length || 0;
  if (arabicMatches > latinMatches * 0.45 && arabicMatches > 25) {
    return "other";
  }
  if (latinMatches < 20) return "other";
  return "en";
}

export function evaluateReadability(input: {
  entityType?: "page" | "blog";
  contentMarkdown: string;
  renderedText?: string;
  renderedSubheadings?: number;
  focusKeyword?: string;
}): ReadabilityAnalysisResult {
  const isBlog = input.entityType === "blog";
  const features = extractMarkdownFeatures(input.contentMarkdown || "");
  const plainText = input.renderedText ?? features.plainText;
  const paragraphs = input.renderedText?.split(/\n+/).filter(Boolean) ?? features.paragraphs;
  const words = input.renderedText !== undefined ? pageWords(plainText) : plainText ? plainText.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const language = detectLanguage(plainText);

  const sentences = plainText
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.split(/\s+/).filter(Boolean).length >= 2);
  const sentenceCount = Math.max(sentences.length, wordCount > 0 ? 1 : 0);
  const paragraphCount = paragraphs.length;

  const sentenceLengths = sentences.map((s) => s.split(/\s+/).filter(Boolean).length);
  const avgSentenceLength =
    sentenceLengths.length > 0
      ? Number(
          (sentenceLengths.reduce((a, b) => a + b, 0) / sentenceLengths.length).toFixed(1),
        )
      : wordCount;
  const longSentences = sentenceLengths.filter((len) => len > 22).length;
  const longSentencePct =
    sentenceCount > 0 ? Number(((longSentences / sentenceCount) * 100).toFixed(1)) : 0;

  const longParagraphCount = paragraphs.filter(
    (p) => p.split(/\s+/).filter(Boolean).length > 140,
  ).length;

  // Subheading distribution: average words between headings
  const subheadingsCount = input.renderedSubheadings ?? features.headings.length;
  const avgWordsPerSection =
    subheadingsCount > 0 ? Math.round(wordCount / (subheadingsCount + 1)) : wordCount;

  // Repeated non-stopwords
  const freqMap = new Map<string, number>();
  for (const raw of words) {
    const clean = raw.toLowerCase().replace(/[^a-z0-9-]/g, "");
    if (clean.length < 4 || ENGLISH_STOPWORDS.has(clean)) continue;
    freqMap.set(clean, (freqMap.get(clean) || 0) + 1);
  }
  const topRepeatedWords = Array.from(freqMap.entries())
    .map(([word, count]) => ({
      word,
      count,
      pct: wordCount > 0 ? Number(((count / wordCount) * 100).toFixed(2)) : 0,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const focusClean = String(input.focusKeyword || "").trim().toLowerCase();
  const focusMatches = countOccurrences(plainText, focusClean);
  const focusWords = Math.max(1, focusClean.split(/\s+/).filter(Boolean).length);
  const focusDensity = wordCount > 0 ? ((focusMatches * focusWords) / wordCount) * 100 : 0;
  const maxRepeatedPct = topRepeatedWords[0]?.pct || 0;
  const hasStuffing = focusDensity > 3.2 || maxRepeatedPct > 4.2;

  const supportsEnglishLinguistics = language === "en" && wordCount >= 30;

  let passiveVoicePct: number | null = null;
  let transitionWordPct: number | null = null;
  let fleschReadingEase: number | null = null;
  let fleschKincaidGrade: number | null = null;

  if (supportsEnglishLinguistics) {
    const passiveRegex =
      /\b(am|is|are|was|were|be|been|being)\s+(?:[a-z]+ly\s+)?([a-z]+ed|written|spoken|known|taught|chosen|taken|given|shown|built|made|read|learned)\b/i;
    const passiveCount = sentences.filter((s) => passiveRegex.test(s)).length;
    passiveVoicePct = Number(((passiveCount / Math.max(1, sentenceCount)) * 100).toFixed(1));

    const totalSyllables = words.reduce((acc, w) => acc + countSyllables(w), 0);
    const wordsPerSentence = wordCount / Math.max(1, sentenceCount);
    const syllablesPerWord = totalSyllables / Math.max(1, wordCount);
    fleschReadingEase = Number(
      Math.max(
        0,
        Math.min(100, 206.835 - 1.015 * wordsPerSentence - 84.6 * syllablesPerWord),
      ).toFixed(1),
    );
    fleschKincaidGrade = Number(
      Math.max(0, 0.39 * wordsPerSentence + 11.8 * syllablesPerWord - 15.59).toFixed(1),
    );
  }

  const checks: SeoCheckItem[] = [];

  // 1. Sentence length (20 pts)
  const sentOk = wordCount > 0 && longSentencePct <= 25 && avgSentenceLength <= 20;
  const sentWarn = wordCount > 0 && longSentencePct <= 40 && avgSentenceLength <= 25;
  checks.push({
    id: "sentence_length",
    label: "Sentence length",
    category: "Flow",
    status: wordCount === 0 ? "fail" : sentOk ? "pass" : sentWarn ? "warn" : "fail",
    weight: 20,
    earned: wordCount === 0 ? 0 : sentOk ? 20 : sentWarn ? 12 : 4,
    message: `Average ${avgSentenceLength} words/sentence; ${longSentencePct}% exceed 22 words (target <= 25%).`,
    fix: sentOk ? undefined : "Split long compound sentences into shorter, clearer sentences.",
  });

  // 2. Paragraph length (15 pts)
  const paraOk = paragraphCount > 0 && longParagraphCount === 0;
  checks.push({
    id: "paragraph_length",
    label: "Paragraph length",
    category: "Formatting",
    status: paragraphCount === 0 ? "fail" : paraOk ? "pass" : "warn",
    weight: 15,
    earned: paragraphCount === 0 ? 0 : paraOk ? 15 : 6,
    message:
      paragraphCount === 0
        ? "No body paragraphs detected."
        : paraOk
          ? `All ${paragraphCount} paragraphs are crisp and scannable (<= 140 words each).`
          : `${longParagraphCount} paragraph(s) exceed 140 words.`,
    fix: paraOk ? undefined : "Break long walls of text into 2–4 sentence paragraphs.",
  });

  // 3. Subheading distribution (15 pts)
  const subOk = wordCount < 250 ? subheadingsCount >= 1 : avgWordsPerSection <= 300 && subheadingsCount >= 2;
  checks.push({
    id: "subheading_distribution",
    label: "Subheading distribution",
    category: "Structure",
    status: wordCount === 0 ? "fail" : subOk ? "pass" : "warn",
    weight: 15,
    earned: wordCount === 0 ? 0 : subOk ? 15 : 6,
    message: `${subheadingsCount} subheading(s) (~${avgWordsPerSection} words per section; aim for <= 300 words).`,
    fix: subOk ? undefined : "Add H2 or H3 subheadings every 200–300 words.",
  });

  // 4. Repeated words & keyword stuffing (15 pts)
  checks.push({
    id: "repetition_stuffing",
    label: "Repeated words & keyword stuffing",
    category: "Style",
    status: wordCount === 0 ? "fail" : !hasStuffing ? "pass" : "fail",
    weight: 15,
    earned: wordCount === 0 ? 0 : !hasStuffing ? 15 : 3,
    message: !hasStuffing
      ? "Natural vocabulary variety with no keyword stuffing detected."
      : `Over-repetition detected (${topRepeatedWords[0]?.word || focusClean} appears frequently).`,
    fix: !hasStuffing
      ? undefined
      : "Replace repetitive words with natural synonyms or pronouns.",
  });

  // 5. Reading difficulty (15 pts)
  if (!supportsEnglishLinguistics) {
    checks.push({
      id: "reading_difficulty",
      label: "Reading difficulty (Flesch-Kincaid)",
      category: "Clarity",
      status: "unavailable",
      weight: 15,
      earned: 0,
      message:
        language === "other"
          ? "Unavailable for non-English scripts; Flesch reading ease requires English prose."
          : "Unavailable until the draft has at least 30 words of prose.",
    });
  } else {
    const ease = fleschReadingEase ?? 0;
    const easeOk = ease >= 55;
    const easeWarn = ease >= 40;
    checks.push({
      id: "reading_difficulty",
      label: "Reading difficulty (Flesch Reading Ease)",
      category: "Clarity",
      status: easeOk ? "pass" : easeWarn ? "warn" : "fail",
      weight: 15,
      earned: easeOk ? 15 : easeWarn ? 10 : 4,
      message: `Flesch score ${fleschReadingEase} (Grade ${fleschKincaidGrade}). Target >= 55 for broad parent/student readability.`,
      fix: easeOk ? undefined : "Prefer simpler everyday words and shorter clauses.",
    });
  }

  // 6. Passive voice (10 pts)
  if (!supportsEnglishLinguistics) {
    checks.push({
      id: "passive_voice",
      label: "Passive voice ratio",
      category: "Style",
      status: "unavailable",
      weight: 10,
      earned: 0,
      message:
        language === "other"
          ? "Unavailable: English passive-voice rules do not apply to non-English text."
          : "Unavailable until the draft reaches 30+ words.",
    });
  } else {
    const pv = passiveVoicePct ?? 0;
    const pvOk = pv <= 12;
    const pvWarn = pv <= 22;
    checks.push({
      id: "passive_voice",
      label: "Passive voice ratio",
      category: "Style",
      status: pvOk ? "pass" : pvWarn ? "warn" : "fail",
      weight: 10,
      earned: pvOk ? 10 : pvWarn ? 6 : 2,
      message: `${pv}% of sentences use passive voice (recommended <= 12%).`,
      fix: pvOk ? undefined : "Rewrite passive verbs in active voice (e.g., 'Certified tutors teach...' instead of 'Students are taught by...').",
    });
  }

  // Pages mix prose, navigation, pricing and headings. Only articles have a sentence target.
  if (!isBlog) {
    const measured = input.renderedText !== undefined && language === "en" && wordCount > 0;
    const matches = measured ? (plainText.match(allTransitions) ?? []).reduce(
      (sum, term) => sum + term.split(/\s+/).length, 0,
    ) : 0;
    transitionWordPct = measured ? Number((100 * matches / wordCount).toFixed(2)) : null;
    checks.push({
      id: "transition_words",
      label: "Transition words usage",
      category: "Flow",
      status: "advisory",
      weight: 0,
      earned: 0,
      message: measured
        ? `${transitionWordPct}% of page words match the transition list (${matches} of ${wordCount}). No target or score impact.`
        : "Requires the full English page preview. No target or score impact.",
    });
  } else if (!supportsEnglishLinguistics) {
    checks.push({
      id: "transition_words",
      label: "Transition words usage",
      category: "Flow",
      status: "unavailable",
      weight: 10,
      earned: 0,
      message:
        language === "other"
          ? "Unavailable for non-English scripts."
          : "Unavailable until the draft reaches 30+ words.",
    });
  } else {
    const transitionCount = sentences.filter(sentence => transitionPattern.test(sentence)).length;
    const tw = Number((100 * transitionCount / sentenceCount).toFixed(1));
    transitionWordPct = tw;
    const twOk = tw >= 20;
    const twWarn = tw >= 10;
    checks.push({
      id: "transition_words",
      label: "Transition words usage",
      category: "Flow",
      status: twOk ? "pass" : twWarn ? "warn" : "fail",
      weight: 10,
      earned: twOk ? 10 : twWarn ? 6 : 2,
      message: `${tw}% of sentences contain transition words (target >= 20%).`,
      fix: twOk
        ? undefined
        : "Connect ideas using transition words such as 'because', 'however', 'for example', or 'therefore'.",
    });
  }

  const availableWeight = checks
    .filter((c) => c.status !== "unavailable")
    .reduce((acc, c) => acc + c.weight, 0);
  const earnedSum = checks
    .filter((c) => c.status !== "unavailable")
    .reduce((acc, c) => acc + c.earned, 0);
  const score =
    availableWeight > 0 ? Math.round((earnedSum / availableWeight) * 100) : 0;

  const statusLabel: ReadabilityAnalysisResult["statusLabel"] =
    score >= 75 ? "Easy to Read" : score >= 50 ? "Moderate" : "Needs Simplification";

  const summary =
    wordCount === 0
      ? "Write content to calculate readability."
      : `Readability score is ${score}% (${statusLabel}). ${
          !supportsEnglishLinguistics
            ? "English grammar checks are marked unavailable."
            : "Advisory only — does not block publishing."
        }`;

  return {
    score,
    statusLabel,
    editorialDisclaimer: READABILITY_DISCLAIMER,
    summary,
    language,
    checks,
    metrics: {
      wordCount,
      sentenceCount,
      paragraphCount,
      avgSentenceLength,
      longSentencePct,
      longParagraphCount,
      passiveVoicePct,
      transitionWordPct,
      fleschReadingEase,
      fleschKincaidGrade,
      topRepeatedWords,
    },
  };
}
