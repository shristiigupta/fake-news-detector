// ============================================================
// src/services/aiSummary.js
// Local rule-based summary — no API needed, works offline
// ============================================================

export function generateAISummary(text, predictionResult) {
    const { credibility, confidence, risk, insights } = predictionResult;
    const isReal = credibility === "Likely Real";

    // Build feature lookup map from insights array
    const fm = {};
    (insights || []).forEach(({ feature, value }) => {
        const key = feature.toLowerCase().replace(/ /g, "_");
        fm[key] = value;
    });

    const lines = [];

    // ── POINT 1: Verdict + Confidence ──
    if (isReal) {
        lines.push(confidence >= 85
            ? `This article is assessed as likely credible with high confidence (${confidence}%), exhibiting linguistic patterns consistent with professional, fact-based journalism.`
            : `This article is assessed as likely credible at ${confidence}% confidence, though some mixed signals are present and independent verification is still recommended.`
        );
    } else {
        lines.push(confidence >= 85
            ? `This article has been flagged as likely misleading with high confidence (${confidence}%), showing multiple linguistic patterns strongly associated with sensationalized or manipulative content.`
            : `This article shows signs of potential misinformation at ${confidence}% confidence — several detected patterns warrant caution and fact-checking before sharing.`
        );
    }

    // ── POINT 2: Strongest Signal ──
    const certainty   = fm["certainty_ratio"] || 0;
    const hedging     = fm["hedging_ratio"] || 0;
    const sensational = (fm["sensational_ratio_body"] || 0) + (fm["sensational_ratio_title"] || 0);
    const pronouns    = fm["pronoun_ratio"] || 0;
    const objective   = fm["objective_ratio"] || 0;

    if (!isReal && sensational > 0.04) {
        lines.push(`The most prominent warning sign is sensational vocabulary — words like "shocking", "exposed", "secret", or "conspiracy" designed to provoke emotional reaction rather than inform objectively.`);
    } else if (!isReal && certainty > 0.06) {
        lines.push(`The strongest red flag is heavy use of absolute language — "proven", "undeniable", "always", "never" — presenting unverified claims as established facts to sound authoritative.`);
    } else if (!isReal && pronouns > 0.07) {
        lines.push(`The most significant warning is heavy pronoun use — "we", "they", "you", "our" — a manipulation technique creating us-versus-them dynamics to bypass rational thinking.`);
    } else if (isReal && hedging > 0.03) {
        lines.push(`The strongest credibility signal is consistent qualifying language — "may", "allegedly", "according to", "suggests" — showing the author acknowledges uncertainty rather than overstating claims.`);
    } else if (isReal && objective > 0.03) {
        lines.push(`The strongest credibility marker is source attribution — references to data, officials, studies, or evidence — a hallmark of responsible journalism that supports claims with verifiable sources.`);
    } else if (!isReal && hedging < 0.01) {
        lines.push(`A key concern is the complete absence of qualifying language — every claim is stated as absolute fact, which is unusual for legitimate journalism dealing with complex topics.`);
    } else {
        lines.push(`The overall linguistic profile shows ${isReal
            ? "a measured, objective tone with no significant manipulation signals detected"
            : "an elevated emotional tone with limited objective sourcing, raising credibility concerns"}.`
        );
    }

    // ── POINT 3: Writing Style ──
    const avgLen     = fm["avg_sentence_length"] || 0;
    const subjectivity = fm["subjectivity"] || 0;
    const negEmotion = fm["neg_emotion_ratio"] || 0;
    const capsBody   = fm["capital_word_ratio_body"] || 0;

    if (capsBody > 0.05) {
        lines.push(`The writing style is aggressive — ALL CAPS words for emphasis is something professional news organizations never use, as legitimate reporting informs rather than shouts at its readers.`);
    } else if (negEmotion > 0.03 || subjectivity > 0.6) {
        lines.push(`The writing leans heavily toward opinion and emotional framing — fear-based language elevates the subjective tone well beyond what objective news reporting typically employs.`);
    } else if (avgLen > 20) {
        lines.push(`The writing is structured and complex with long sentences averaging ${avgLen.toFixed(0)} words, characteristic of careful journalism that provides context and nuance.`);
    } else if (avgLen > 0 && avgLen < 12) {
        lines.push(`The writing favors short, punchy sentences averaging only ${avgLen.toFixed(0)} words — common in content designed for rapid emotional impact rather than thoughtful reporting.`);
    } else {
        lines.push(`The writing style is relatively neutral with no extreme stylistic choices that would strongly indicate professional journalism or deliberate manipulation.`);
    }

    // ── POINT 4: Action ──
    lines.push(isReal
        ? `Always cross-check important claims with at least one other established news source — credible writing style does not guarantee factual accuracy, and healthy skepticism is always a good habit.`
        : `Before believing or sharing this content, verify claims using trusted news outlets or fact-checking sites like FactCheck.org or Snopes — misleading content is designed to feel urgent and true.`
    );

    return lines.join("\n\n");
}