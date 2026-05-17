import { useState, useCallback, type ReactElement } from "react";

// ─── Types ─────────────────────────────────────────────────────────────────────

type Category = "anatomy" | "spacing" | "classification" | "layout" | "properties";
type Mode = "home" | "study" | "quiz" | "browse";
type Rating = "again" | "good" | "easy";

interface Term {
  id: string;
  term: string;
  category: Category;
  tagline: string;
  definition: string;
  designerSays: string;
  aiPrompt: string;
  difficulty: "beginner" | "intermediate" | "advanced";
}

interface Progress {
  level: number;
  nextReview: number;
  totalSeen: number;
  correct: number;
}

interface AppProgress {
  [termId: string]: Progress;
}

// ─── Data ──────────────────────────────────────────────────────────────────────

const CATEGORY_META: Record<Category, { label: string; color: string; bg: string; icon: string }> = {
  anatomy:        { label: "Type Anatomy",   color: "#7C3AED", bg: "#F5F3FF", icon: "◈" },
  spacing:        { label: "Spacing",        color: "#2563EB", bg: "#EFF6FF", icon: "↔" },
  classification: { label: "Classification", color: "#D97706", bg: "#FFFBEB", icon: "Aa" },
  layout:         { label: "Layout",         color: "#059669", bg: "#ECFDF5", icon: "⊞" },
  properties:     { label: "Properties",     color: "#DB2777", bg: "#FDF2F8", icon: "◐" },
};

const TERMS: Term[] = [
  // ── Anatomy ──────────────────────────────────────────────────────────────────
  {
    id: "baseline",
    term: "Baseline",
    category: "anatomy",
    tagline: "Where letters stand",
    definition: `The invisible horizontal line on which most letters sit. Descending letters like g, j, p, q, and y extend below it. Every solid typographic system is anchored to this line.`,
    designerSays: `"The text is sitting below the baseline — nudge it up 2px to align properly."`,
    aiPrompt: `"Align all text elements to a baseline grid of 8px" or "The subheading baseline should align with the icon center."`,
    difficulty: "beginner",
  },
  {
    id: "x-height",
    term: "X-Height",
    category: "anatomy",
    tagline: "The height of lowercase letters",
    definition: `The height of a typeface's lowercase letters, specifically measured using the letter 'x'. A large x-height improves readability at small sizes. Typefaces with tall x-heights like Inter feel open and legible.`,
    designerSays: `"This typeface has a tall x-height, so it reads well at 12px in the UI."`,
    aiPrompt: `"Choose a typeface with a generous x-height for the body copy — legibility is key at small sizes."`,
    difficulty: "beginner",
  },
  {
    id: "ascender",
    term: "Ascender",
    category: "anatomy",
    tagline: "Strokes that reach upward",
    definition: `The part of a lowercase letter that extends above the x-height. Found in b, d, f, h, k, l, and t. Long ascenders give a typeface an elegant, classical feel.`,
    designerSays: `"The ascenders on this serif are clipping the line above — increase the leading."`,
    aiPrompt: `"Use a typeface with tall ascenders for the editorial headline — it will feel more refined."`,
    difficulty: "beginner",
  },
  {
    id: "descender",
    term: "Descender",
    category: "anatomy",
    tagline: "Strokes that reach downward",
    definition: `The part of a lowercase letter that extends below the baseline. Found in g, j, p, q, and y. Deep descenders need more leading to prevent collisions with the line below.`,
    designerSays: `"The descenders in the footer text are getting cut off — the container needs more bottom padding."`,
    aiPrompt: `"Increase line height to 1.6 — the descenders in this paragraph are colliding with the row below."`,
    difficulty: "beginner",
  },
  {
    id: "counter",
    term: "Counter",
    category: "anatomy",
    tagline: "The enclosed space inside a letter",
    definition: `The partially or fully enclosed negative space within a letterform — the bowl of 'o', the eye of 'e', the inner space of 'B'. Large counters improve legibility at small sizes.`,
    designerSays: `"The counters in this display font close up at small sizes — don't use it below 24px."`,
    aiPrompt: `"Pick a typeface with open counters for the product UI — it needs to be readable at 11px."`,
    difficulty: "intermediate",
  },
  {
    id: "serif",
    term: "Serif",
    category: "anatomy",
    tagline: "Small finishing strokes",
    definition: `The small strokes or feet at the ends of the main strokes in a letterform. Serifs originated from chisel marks in Roman stone inscriptions. They guide the eye horizontally, making long text easier to read in print.`,
    designerSays: `"Let's use a serif for the body copy — this is a long-form editorial piece."`,
    aiPrompt: `"Use an elegant transitional serif like Freight Text for the article body to improve readability."`,
    difficulty: "beginner",
  },
  {
    id: "stem",
    term: "Stem",
    category: "anatomy",
    tagline: "The main vertical stroke",
    definition: `The principal vertical or diagonal stroke of a letter — the vertical part of l, b, d, p. The stem's weight determines the overall visual heaviness of a typeface.`,
    designerSays: `"The stems on this bold weight feel too heavy next to the icon — try the semibold."`,
    aiPrompt: `"The headline weight feels too heavy — step down to a semibold where the stems are thinner."`,
    difficulty: "intermediate",
  },
  {
    id: "ligature",
    term: "Ligature",
    category: "anatomy",
    tagline: "Two letters merged into one glyph",
    definition: `A single glyph formed by joining two or more letters, preventing awkward collisions. Common ligatures: fi, fl, ff. Enabling ligatures gives text a more refined, typeset quality.`,
    designerSays: `"Enable ligatures in the CSS — the fi and fl combinations look awkward without them."`,
    aiPrompt: `"Enable OpenType ligatures for the logotype — it will smooth out the character combinations."`,
    difficulty: "advanced",
  },
  {
    id: "aperture",
    term: "Aperture",
    category: "anatomy",
    tagline: "The opening of a partially enclosed space",
    definition: `The partially open negative space in letters like c, e, s, and n. A wide aperture makes a typeface feel open and humanist. A narrow aperture gives a more formal, classical feel.`,
    designerSays: `"This typeface has a narrow aperture — it reads dense. Use something more open for the app UI."`,
    aiPrompt: `"Use a humanist sans-serif with wide aperture for the interface text — it will feel friendlier and more open."`,
    difficulty: "advanced",
  },
  // ── Spacing ───────────────────────────────────────────────────────────────────
  {
    id: "kerning",
    term: "Kerning",
    category: "spacing",
    tagline: "Space between specific letter pairs",
    definition: `The manual adjustment of space between specific pairs of letters to achieve optically even spacing. Problematic pairs include AV, WA, To, and VA. Bad kerning is immediately obvious to trained eyes.`,
    designerSays: `"The kerning on the logo is off — the AV pair is too loose and the To is too tight."`,
    aiPrompt: `"Apply optical kerning to the logotype — adjust the VA pair specifically, it looks too wide."`,
    difficulty: "beginner",
  },
  {
    id: "tracking",
    term: "Tracking",
    category: "spacing",
    tagline: "Uniform spacing across all characters",
    definition: `The uniform adjustment of spacing across a range of characters or an entire block of text. Also called letter-spacing. Tight tracking feels dense and editorial. Loose tracking on uppercase text adds elegance — often used in luxury branding.`,
    designerSays: `"Add some tracking to the all-caps label — it feels cramped right now."`,
    aiPrompt: `"Increase letter-spacing on the navigation items to 0.1em — uppercase labels need more tracking."`,
    difficulty: "beginner",
  },
  {
    id: "leading",
    term: "Leading",
    category: "spacing",
    tagline: "Vertical space between lines",
    definition: `The vertical distance between lines of text, measured from baseline to baseline. Named after the lead strips used in manual typesetting. Too tight and text feels suffocating; too loose and it falls apart. Body text typically needs 1.4–1.6x the font size.`,
    designerSays: `"The leading on this paragraph is way too tight — bump it up to 1.6 so it breathes."`,
    aiPrompt: `"Set line-height to 1.6 for the article body — the current leading makes paragraphs hard to scan."`,
    difficulty: "beginner",
  },
  {
    id: "word-spacing",
    term: "Word Spacing",
    category: "spacing",
    tagline: "Space between words",
    definition: `The horizontal space between words in a line of text. Usually equal to the width of a lowercase 'i'. Justified text often suffers from uneven word spacing — visible as rivers running through the paragraph.`,
    designerSays: `"The word spacing in this justified column is inconsistent — we're getting rivers throughout."`,
    aiPrompt: `"Avoid full justification here — the word spacing becomes uneven and creates rivers in the text."`,
    difficulty: "intermediate",
  },
  // ── Classification ────────────────────────────────────────────────────────────
  {
    id: "sans-serif",
    term: "Sans-Serif",
    category: "classification",
    tagline: "Typefaces without finishing strokes",
    definition: `Typefaces that lack serifs on their letterforms. 'Sans' is French for 'without.' Subcategories include Grotesque (Helvetica), Geometric (Futura), and Humanist (Gill Sans). Dominate screen interfaces due to clean rendering.`,
    designerSays: `"Let's go sans-serif for the UI — serifs don't render as cleanly at small sizes on screen."`,
    aiPrompt: `"Use a geometric sans-serif like Söhne or GT Walsheim for the headline — it should feel modern and confident."`,
    difficulty: "beginner",
  },
  {
    id: "humanist",
    term: "Humanist",
    category: "classification",
    tagline: "Sans-serifs inspired by handwriting",
    definition: `A subcategory of sans-serif typefaces modeled on the proportions of classical calligraphic letterforms. They have varying stroke widths and open apertures. Examples: Gill Sans, Optima, Myriad. They feel warmer and more approachable than geometric sans-serifs.`,
    designerSays: `"For the healthcare brand, use a humanist sans — it's warmer than Helvetica but still clean."`,
    aiPrompt: `"Pair the geometric display font with a humanist sans for body copy — the contrast will feel intentional."`,
    difficulty: "advanced",
  },
  {
    id: "display",
    term: "Display",
    category: "classification",
    tagline: "Typefaces made for large sizes",
    definition: `Typefaces designed specifically for use at large sizes — headlines, posters, covers. They often have extreme contrast, delicate details, or expressive features that would break down at small sizes. Not suitable for body copy.`,
    designerSays: `"That display font is gorgeous at 80px but please don't use it for the body copy — it's unreadable."`,
    aiPrompt: `"Use a high-contrast display serif for the hero headline — it should feel editorial and dramatic at 96px."`,
    difficulty: "beginner",
  },
  {
    id: "monospace",
    term: "Monospace",
    category: "classification",
    tagline: "Every character has equal width",
    definition: `Typefaces where every character occupies the same horizontal width. Originally designed for typewriters and terminals. Essential for code, aligned data, and tabular numbers. Examples: Courier, Fira Mono, JetBrains Mono.`,
    designerSays: `"Use a monospace font for the code blocks — the proportional font looks wrong in that context."`,
    aiPrompt: `"Display user-generated code snippets in JetBrains Mono — a monospace typeface designed for legibility at code sizes."`,
    difficulty: "beginner",
  },
  {
    id: "slab-serif",
    term: "Slab Serif",
    category: "classification",
    tagline: "Thick, block-like serifs",
    definition: `Typefaces with thick, square-edged serifs of equal or near-equal weight to the main strokes. Also called Egyptian or Mechanistic. Examples: Rockwell, Clarendon, Archer. They feel bold, sturdy, and confident — great for headlines and branding that needs punch.`,
    designerSays: `"The headline needs more presence — try a slab serif instead of the thin grotesque."`,
    aiPrompt: `"Use a slab serif like Clarendon for the campaign headline — it needs to feel strong and impactful."`,
    difficulty: "intermediate",
  },
  {
    id: "old-style",
    term: "Old Style",
    category: "classification",
    tagline: "Classical Renaissance-era serifs",
    definition: `Serif typefaces modeled on 15th-17th century type designs from Venice and Rome. Characterized by angled stress, low contrast, and bracketed serifs. Examples: Garamond, Bembo, Palatino. They feel timeless and literary.`,
    designerSays: `"For the book interior, let's use an old style serif — Garamond will give it that classic literary feel."`,
    aiPrompt: `"Set the editorial body copy in Garamond — an old style serif that reads beautifully at 11-12pt in print."`,
    difficulty: "advanced",
  },
  // ── Layout ────────────────────────────────────────────────────────────────────
  {
    id: "hierarchy",
    term: "Hierarchy",
    category: "layout",
    tagline: "Visual order of importance",
    definition: `The organization of typographic elements to guide the reader's eye and signal importance. Created through differences in size, weight, color, spacing, and typeface. A clear hierarchy tells readers where to look first, second, and third.`,
    designerSays: `"There's no hierarchy here — the headline, subhead, and body are all the same visual weight."`,
    aiPrompt: `"Create a 3-level typographic hierarchy: 48px bold headline, 20px medium subheading, 16px regular body."`,
    difficulty: "beginner",
  },
  {
    id: "measure",
    term: "Measure",
    category: "layout",
    tagline: "The width of a block of text",
    definition: `The length of a line of text, also called line length. The ideal measure for body copy is 45-75 characters per line (about 2-3 alphabets). Too short and the eye jumps back too often; too long and it's hard to find the next line.`,
    designerSays: `"The measure on this body copy is way too wide — we need a max-width column to control it."`,
    aiPrompt: `"Constrain the article body to 680px max-width — the measure needs to stay within 65-70 characters per line."`,
    difficulty: "intermediate",
  },
  {
    id: "widow",
    term: "Widow",
    category: "layout",
    tagline: "A lone word at the end of a paragraph",
    definition: `A single short word or syllable left alone on the last line of a paragraph. Widows disrupt the visual shape of a paragraph and look unfinished. Fixed by editing copy, adjusting tracking, or tweaking the column width.`,
    designerSays: `"We've got a widow at the bottom of this paragraph — tighten the tracking slightly to pull it up."`,
    aiPrompt: `"The last line of this paragraph has a widow — adjust the text slightly or tighten tracking to fix the rag."`,
    difficulty: "intermediate",
  },
  {
    id: "orphan",
    term: "Orphan",
    category: "layout",
    tagline: "A lone line stranded at the top of a column",
    definition: `The first line of a paragraph left alone at the top of a new column or page, separated from the rest. Like widows, orphans break reading flow and look unprofessional in print and long-form digital content.`,
    designerSays: `"There's an orphan at the top of column two — adjust the copy or add a line to the previous column."`,
    aiPrompt: `"Ensure no orphaned lines at column or page breaks — adjust leading or copy length to prevent single lines stranding."`,
    difficulty: "intermediate",
  },
  {
    id: "rag",
    term: "Rag",
    category: "layout",
    tagline: "The uneven edge of unjustified text",
    definition: `The irregular right (or left) edge of unjustified text. A good rag has gentle, organic variation — no lines dramatically shorter or longer than neighbors. A bad rag creates distracting shapes that pull the eye away from reading.`,
    designerSays: `"The rag on this text block is terrible — there are huge short lines creating a jagged staircase effect."`,
    aiPrompt: `"Edit the copy slightly to improve the rag — avoid lines that are much shorter than the surrounding text."`,
    difficulty: "advanced",
  },
  {
    id: "rivers",
    term: "Rivers",
    category: "layout",
    tagline: "Visual gaps threading through justified text",
    definition: `Streaks of white space that appear to flow through a block of justified text when word spaces align vertically across multiple lines. Rivers are a common problem with narrow justified columns and a sign of poor typesetting.`,
    designerSays: `"Justified text in this narrow column is creating rivers — switch to flush left or widen the column."`,
    aiPrompt: `"Avoid full justification in columns narrower than 40 characters — word spacing becomes uneven and rivers appear."`,
    difficulty: "advanced",
  },
  // ── Properties ────────────────────────────────────────────────────────────────
  {
    id: "weight",
    term: "Weight",
    category: "properties",
    tagline: "Thickness of letter strokes",
    definition: `The visual heaviness of a typeface, determined by the thickness of its strokes. Typically ranges from Thin (100) through Regular (400) to Bold (700) and Black (900). Weight is the most powerful tool for creating typographic contrast and hierarchy.`,
    designerSays: `"Step up the headline to Black weight — the Bold isn't creating enough contrast with the body."`,
    aiPrompt: `"Use font-weight 800 for the headline and 400 for the body — weight contrast creates hierarchy without needing size differences."`,
    difficulty: "beginner",
  },
  {
    id: "contrast",
    term: "Stroke Contrast",
    category: "properties",
    tagline: "Difference between thick and thin strokes",
    definition: `The degree of difference between the thick and thin strokes within a letterform. Low contrast (like Helvetica) reads cleanly at all sizes. High contrast (like Bodoni) is dramatic at large sizes but thin strokes disappear when small.`,
    designerSays: `"Bodoni is beautiful for the poster but the high contrast makes the hairlines disappear at 10px."`,
    aiPrompt: `"Use a high-contrast serif for the luxury brand headline — the dramatic thick-thin stroke contrast signals premium quality."`,
    difficulty: "intermediate",
  },
  {
    id: "typeface-vs-font",
    term: "Typeface vs Font",
    category: "properties",
    tagline: "The distinction designers get wrong",
    definition: `A typeface is the overall design of a letterform system (like Helvetica). A font is the specific file or instance of that typeface (like Helvetica Bold 12pt). Saying 'I love this font' when you mean the design should be 'I love this typeface.'`,
    designerSays: `"Helvetica is the typeface. Helvetica Bold Italic is the font. Know the difference."`,
    aiPrompt: `"The Neue Haas Grotesk typeface — use the Medium weight font for headings and Regular for body."`,
    difficulty: "beginner",
  },
  {
    id: "optical-size",
    term: "Optical Size",
    category: "properties",
    tagline: "Designs tuned for specific size ranges",
    definition: `A variation axis in variable fonts that adjusts letterform details based on the intended display size. At small sizes, strokes thicken and spacing opens up. At large sizes, contrast increases and forms become more refined.`,
    designerSays: `"Enable optical sizing on this variable font — it will automatically optimize for caption vs headline sizes."`,
    aiPrompt: `"Use font-optical-sizing: auto in CSS to let the variable font adjust its design for different sizes automatically."`,
    difficulty: "advanced",
  },
];

// ─── Spaced Repetition ──────────────────────────────────────────────────────────

const INTERVALS = [1, 3, 7, 14, 30];

function getNextReview(level: number): number {
  const days = INTERVALS[Math.min(level, INTERVALS.length - 1)];
  return Date.now() + days * 86_400_000;
}

function isDue(p: Progress): boolean {
  return p.nextReview <= Date.now();
}

// ─── localStorage hook ──────────────────────────────────────────────────────────

function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const s = localStorage.getItem(key);
      return s ? (JSON.parse(s) as T) : initial;
    } catch {
      return initial;
    }
  });

  const set = useCallback(
    (v: T | ((prev: T) => T)) => {
      setValue(prev => {
        const next = typeof v === "function" ? (v as (p: T) => T)(prev) : v;
        localStorage.setItem(key, JSON.stringify(next));
        return next;
      });
    },
    [key],
  );

  return [value, set] as const;
}

// ─── Visual Specimens ───────────────────────────────────────────────────────────

function BaselineVisual() {
  return (
    <div className="relative flex items-end select-none" style={{ height: 80, fontFamily: "Georgia, serif", fontSize: 52, fontWeight: 700, lineHeight: 1 }}>
      <span style={{ color: "#1A1814" }}>Typog</span>
      <span style={{ color: "#1A1814", marginBottom: -18, display: "inline-block" }}>y</span>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 2, background: "#2563EB" }} />
      <div style={{ position: "absolute", bottom: 4, right: 0, color: "#2563EB", fontSize: 10, fontFamily: "monospace", letterSpacing: "0.05em" }}>BASELINE</div>
    </div>
  );
}

function XHeightVisual() {
  return (
    <div className="relative select-none" style={{ height: 90, fontFamily: "Georgia, serif", fontSize: 58, fontWeight: 700, lineHeight: 1 }}>
      <span style={{ color: "#1A1814", position: "absolute", bottom: 0 }}>xhbd</span>
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 2, background: "#6B7280" }} />
      <div style={{ position: "absolute", bottom: 38, left: 0, right: 0, height: 2, background: "#DB2777" }} />
      <div style={{ position: "absolute", bottom: 40, right: 0, color: "#DB2777", fontSize: 10, fontFamily: "monospace" }}>X-HEIGHT</div>
    </div>
  );
}

function KerningVisual() {
  return (
    <div className="flex gap-6 items-center select-none">
      <div>
        <div style={{ color: "#6B7280", letterSpacing: "0.05em", fontSize: 10, fontFamily: "monospace", marginBottom: 4 }}>BAD KERNING</div>
        <div style={{ fontFamily: "Georgia, serif", fontSize: 42, fontWeight: 700, letterSpacing: "-0.06em", color: "#E8350A" }}>AV</div>
      </div>
      <div style={{ width: 1, height: 48, background: "#E2DDD6" }} />
      <div>
        <div style={{ color: "#6B7280", letterSpacing: "0.05em", fontSize: 10, fontFamily: "monospace", marginBottom: 4 }}>KERNED</div>
        <div style={{ fontFamily: "Georgia, serif", fontSize: 42, fontWeight: 700, letterSpacing: "-0.03em", color: "#059669" }}>AV</div>
      </div>
    </div>
  );
}

function LeadingVisual() {
  return (
    <div className="flex gap-6 select-none">
      <div>
        <div style={{ color: "#6B7280", fontSize: 10, fontFamily: "monospace", letterSpacing: "0.05em", marginBottom: 4 }}>TIGHT (1.1x)</div>
        <p style={{ fontFamily: "Georgia, serif", fontSize: 13, lineHeight: 1.1, color: "#1A1814", maxWidth: 100 }}>
          The quick brown fox jumps over the lazy dog in the field.
        </p>
      </div>
      <div style={{ width: 1, background: "#E2DDD6" }} />
      <div>
        <div style={{ color: "#6B7280", fontSize: 10, fontFamily: "monospace", letterSpacing: "0.05em", marginBottom: 4 }}>OPEN (1.6x)</div>
        <p style={{ fontFamily: "Georgia, serif", fontSize: 13, lineHeight: 1.6, color: "#1A1814", maxWidth: 100 }}>
          The quick brown fox jumps over the lazy dog in the field.
        </p>
      </div>
    </div>
  );
}

function TrackingVisual() {
  return (
    <div className="flex flex-col gap-2 select-none">
      {[
        ["TIGHT TRACKING", "-0.04em"],
        ["NORMAL TRACKING", "0em"],
        ["WIDE TRACKING", "0.2em"],
        ["VERY WIDE TRACKING", "0.4em"],
      ].map(([label, ls]) => (
        <div key={label} style={{ fontFamily: "monospace", letterSpacing: ls, color: "#1A1814", fontSize: 12 }}>{label}</div>
      ))}
    </div>
  );
}

function ClassificationVisual() {
  return (
    <div className="flex flex-col gap-2 select-none">
      {[
        ["Ag", "Georgia, serif", "Serif"],
        ["Ag", "system-ui, sans-serif", "Sans-Serif"],
        ["Ag", "Courier, monospace", "Monospace"],
      ].map(([glyph, ff, label]) => (
        <div key={label} className="flex items-baseline gap-3">
          <span style={{ fontFamily: ff, fontSize: 24, color: "#1A1814" }}>{glyph}</span>
          <span style={{ fontSize: 12, color: "#7A746E", fontFamily: "system-ui" }}>{label}</span>
        </div>
      ))}
    </div>
  );
}

function WeightVisual() {
  return (
    <div className="flex flex-col gap-1 select-none">
      {([["Thin", 100], ["Light", 300], ["Regular", 400], ["Medium", 500], ["Bold", 700], ["Black", 900]] as [string, number][]).map(([label, w]) => (
        <div key={w} className="flex items-center gap-3">
          <span style={{ fontFamily: "system-ui", fontWeight: w, fontSize: 16, color: "#1A1814", minWidth: 90 }}>Hamburgefons</span>
          <span style={{ color: "#7A746E", fontFamily: "monospace", fontSize: 10 }}>{label} {w}</span>
        </div>
      ))}
    </div>
  );
}

function HierarchyVisual() {
  return (
    <div className="flex flex-col gap-1 select-none">
      <div style={{ fontFamily: "system-ui", fontWeight: 800, fontSize: 22, color: "#1A1814", lineHeight: 1.1 }}>Headline</div>
      <div style={{ fontFamily: "system-ui", fontWeight: 500, fontSize: 15, color: "#4A4440", lineHeight: 1.3 }}>Subheading level two</div>
      <div style={{ fontFamily: "system-ui", fontWeight: 400, fontSize: 12, color: "#7A746E", lineHeight: 1.5 }}>Body copy — the quick brown fox jumps over the lazy dog sitting in the warm afternoon sun.</div>
      <div style={{ fontFamily: "monospace", fontWeight: 400, fontSize: 10, color: "#9A948E", letterSpacing: "0.1em", textTransform: "uppercase" }}>Caption / Label</div>
    </div>
  );
}

function MeasureVisual() {
  return (
    <div className="flex flex-col gap-3 select-none">
      <div>
        <div style={{ color: "#E8350A", fontSize: 10, fontFamily: "monospace", marginBottom: 4 }}>TOO WIDE</div>
        <p style={{ fontFamily: "Georgia, serif", fontSize: 12, lineHeight: 1.5, color: "#1A1814", maxWidth: 340, borderLeft: "2px solid #E8350A", paddingLeft: 8 }}>
          The quick brown fox jumps over the lazy dog and keeps running all the way to the other side of the field.
        </p>
      </div>
      <div>
        <div style={{ color: "#059669", fontSize: 10, fontFamily: "monospace", marginBottom: 4 }}>IDEAL (45-75 chars/line)</div>
        <p style={{ fontFamily: "Georgia, serif", fontSize: 12, lineHeight: 1.5, color: "#1A1814", maxWidth: 200, borderLeft: "2px solid #059669", paddingLeft: 8 }}>
          The quick brown fox jumps over the lazy dog and keeps running.
        </p>
      </div>
    </div>
  );
}

function GenericVisual({ letter }: { letter: string }) {
  return (
    <div className="flex items-center justify-center select-none" style={{ height: 60 }}>
      <div style={{ fontFamily: "Georgia, serif", fontSize: 64, fontWeight: 700, color: "#E2DDD6", letterSpacing: "-0.02em" }}>{letter}</div>
    </div>
  );
}

const VISUAL_MAP: Record<string, () => ReactElement> = {
  baseline:         BaselineVisual,
  "x-height":       XHeightVisual,
  kerning:          KerningVisual,
  leading:          LeadingVisual,
  tracking:         TrackingVisual,
  "sans-serif":     ClassificationVisual,
  monospace:        ClassificationVisual,
  display:          ClassificationVisual,
  "slab-serif":     ClassificationVisual,
  "old-style":      ClassificationVisual,
  humanist:         ClassificationVisual,
  weight:           WeightVisual,
  hierarchy:        HierarchyVisual,
  measure:          MeasureVisual,
};

function TermVisual({ id, term }: { id: string; term: string }) {
  const V = VISUAL_MAP[id];
  return V ? <V /> : <GenericVisual letter={term.charAt(0)} />;
}

// ─── CSS ────────────────────────────────────────────────────────────────────────

const GLOBAL_CSS = `
  .ta-wrap { perspective: 1200px; }
  .ta-inner {
    transform-style: preserve-3d;
    transition: transform 0.55s cubic-bezier(0.4,0,0.2,1);
    position: relative;
  }
  .ta-inner.flipped { transform: rotateY(180deg); }
  .ta-face {
    backface-visibility: hidden;
    -webkit-backface-visibility: hidden;
    position: absolute;
    inset: 0;
  }
  .ta-back { transform: rotateY(180deg); }
  @keyframes ta-pop { from { opacity:0; transform:scale(0.97) } to { opacity:1; transform:scale(1) } }
  .ta-pop { animation: ta-pop 0.18s ease-out both; }
`;

// ─── Component ──────────────────────────────────────────────────────────────────

export default function TypographyAcademy() {
  const [mode, setMode] = useState<Mode>("home");
  const [progress, setProgress] = useLocalStorage<AppProgress>("typo-progress-v2", {});
  const [streak, setStreak] = useLocalStorage<number>("typo-streak-v2", 0);
  const [lastStudied, setLastStudied] = useLocalStorage<number>("typo-last-v2", 0);

  // Study state
  const [queue, setQueue] = useState<Term[]>([]);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Quiz state
  const [quizTerms, setQuizTerms] = useState<Term[]>([]);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizOptions, setQuizOptions] = useState<string[]>([]);
  const [quizSelected, setQuizSelected] = useState<string | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  // Browse state
  const [filterCat, setFilterCat] = useState<Category | "all">("all");
  const [openTerm, setOpenTerm] = useState<string | null>(null);

  // ── Derived ────────────────────────────────────────────────────────────────

  const totalMastered = TERMS.filter(t => (progress[t.id]?.level ?? 0) >= 4).length;
  const dueCount = TERMS.filter(t => { const p = progress[t.id]; return !p || isDue(p); }).length;
  const currentTerm = queue[idx];
  const currentQuiz = quizTerms[quizIdx];

  // ── Helpers ────────────────────────────────────────────────────────────────

  function touchStreak() {
    const now = Date.now();
    const day = 86_400_000;
    if (now - lastStudied > 2 * day) setStreak(1);
    else if (now - lastStudied > day) setStreak(s => s + 1);
    setLastStudied(now);
  }

  function startStudy(cat?: Category) {
    const pool = cat ? TERMS.filter(t => t.category === cat) : TERMS;
    const due = pool.filter(t => { const p = progress[t.id]; return !p || isDue(p); });
    const notDue = pool.filter(t => { const p = progress[t.id]; return p && !isDue(p); });
    setQueue([...due, ...notDue].slice(0, 20));
    setIdx(0);
    setFlipped(false);
    setMode("study");
    touchStreak();
  }

  function rateCard(rating: Rating) {
    const term = queue[idx];
    const cur = progress[term.id] ?? { level: 0, nextReview: 0, totalSeen: 0, correct: 0 };
    const newLevel = rating === "easy" ? Math.min(cur.level + 2, 4)
      : rating === "good" ? Math.min(cur.level + 1, 4)
      : Math.max(cur.level - 1, 0);
    setProgress(p => ({
      ...p,
      [term.id]: { level: newLevel, nextReview: getNextReview(newLevel), totalSeen: cur.totalSeen + 1, correct: cur.correct + (rating !== "again" ? 1 : 0) },
    }));
    if (idx + 1 >= queue.length) { setMode("home"); return; }
    setIdx(i => i + 1);
    setFlipped(false);
  }

  function buildQuizOptions(correct: Term) {
    const wrong = [...TERMS].filter(t => t.id !== correct.id).sort(() => Math.random() - 0.5).slice(0, 3);
    setQuizOptions([...wrong.map(t => t.term), correct.term].sort(() => Math.random() - 0.5));
    setQuizSelected(null);
  }

  function startQuiz() {
    const shuffled = [...TERMS].sort(() => Math.random() - 0.5).slice(0, 10);
    setQuizTerms(shuffled);
    setQuizIdx(0);
    setQuizScore(0);
    setQuizSelected(null);
    setQuizDone(false);
    buildQuizOptions(shuffled[0]);
    setMode("quiz");
    touchStreak();
  }

  function handleQuizAnswer(answer: string) {
    if (quizSelected) return;
    setQuizSelected(answer);
    const correct = quizTerms[quizIdx];
    const isRight = answer === correct.term;
    if (isRight) setQuizScore(s => s + 1);
    const p = progress[correct.id] ?? { level: 0, nextReview: 0, totalSeen: 0, correct: 0 };
    setProgress(prev => ({ ...prev, [correct.id]: { ...p, totalSeen: p.totalSeen + 1, correct: p.correct + (isRight ? 1 : 0) } }));

    setTimeout(() => {
      const nextIdx = quizIdx + 1;
      if (nextIdx >= quizTerms.length) { setQuizDone(true); return; }
      setQuizIdx(nextIdx);
      buildQuizOptions(quizTerms[nextIdx]);
    }, 1300);
  }

  // ── Palette ────────────────────────────────────────────────────────────────

  const C = CATEGORY_META;

  // ══════════════════════════════════════════════════════════════════════════════
  // HOME
  // ══════════════════════════════════════════════════════════════════════════════
  if (mode === "home") return (
    <div style={{ minHeight: "100vh", background: "#FAFAF8", fontFamily: "system-ui, -apple-system, sans-serif" }}>
      <style>{GLOBAL_CSS}</style>

      <div style={{ borderBottom: "1px solid #E2DDD6", background: "#fff" }}>
        <div style={{ maxWidth: 640, margin: "0 auto", padding: "20px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontWeight: 800, fontSize: 20, letterSpacing: "-0.03em", color: "#1A1814" }}>Typography Academy</div>
            <div style={{ fontSize: 12, color: "#7A746E", marginTop: 2 }}>{TERMS.length} terms · articulate your designs with precision</div>
          </div>
          <button onClick={() => setMode("browse")} style={{ fontSize: 13, color: "#2563EB", fontWeight: 600, background: "none", border: "none", cursor: "pointer" }}>Browse All →</button>
        </div>
      </div>

      <div style={{ maxWidth: 640, margin: "0 auto", padding: "32px 24px" }}>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 28 }}>
          {[
            { label: "Day Streak", value: streak, suffix: "🔥", color: "#D97706" },
            { label: "Mastered", value: totalMastered, suffix: `/${TERMS.length}`, color: "#059669" },
            { label: "Due Today", value: dueCount, suffix: " cards", color: "#2563EB" },
          ].map(s => (
            <div key={s.label} className="ta-pop" style={{ background: "#fff", border: "1px solid #E2DDD6", borderRadius: 16, padding: "16px" }}>
              <div style={{ fontSize: 28, fontWeight: 800, color: s.color, letterSpacing: "-0.03em", lineHeight: 1 }}>
                {s.value}<span style={{ fontSize: 13, fontWeight: 400, color: "#7A746E" }}>{s.suffix}</span>
              </div>
              <div style={{ fontSize: 11, color: "#7A746E", marginTop: 4, textTransform: "uppercase", letterSpacing: "0.07em" }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div style={{ display: "flex", gap: 12, marginBottom: 28 }}>
          <button
            onClick={() => startStudy()}
            style={{ flex: 1, background: "#1A1814", color: "#FAFAF8", border: "none", borderRadius: 14, padding: "16px 0", fontSize: 15, fontWeight: 700, cursor: "pointer" }}
          >
            Study Cards {dueCount > 0 && <span style={{ fontSize: 12, opacity: 0.55 }}>({dueCount} due)</span>}
          </button>
          <button
            onClick={startQuiz}
            style={{ background: "#fff", color: "#1A1814", border: "1px solid #E2DDD6", borderRadius: 14, padding: "16px 24px", fontSize: 15, fontWeight: 600, cursor: "pointer" }}
          >
            Quiz
          </button>
        </div>

        {/* Category list */}
        <div style={{ fontSize: 11, fontWeight: 700, color: "#7A746E", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 10 }}>Study by Category</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {(Object.keys(C) as Category[]).map(cat => {
            const m = C[cat];
            const catTerms = TERMS.filter(t => t.category === cat);
            const mastered = catTerms.filter(t => (progress[t.id]?.level ?? 0) >= 4).length;
            const pct = Math.round((mastered / catTerms.length) * 100);
            return (
              <button
                key={cat}
                onClick={() => startStudy(cat)}
                style={{ display: "flex", alignItems: "center", gap: 14, background: "#fff", border: "1px solid #E2DDD6", borderRadius: 14, padding: "12px 16px", cursor: "pointer", textAlign: "left" }}
              >
                <div style={{ width: 36, height: 36, borderRadius: 10, background: m.bg, color: m.color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 700, flexShrink: 0 }}>{m.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 14, color: "#1A1814" }}>{m.label}</div>
                  <div style={{ fontSize: 12, color: "#7A746E" }}>{catTerms.length} terms</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: 56, height: 4, borderRadius: 2, background: "#E2DDD6", overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${pct}%`, background: m.color, borderRadius: 2 }} />
                  </div>
                  <span style={{ fontSize: 11, color: "#7A746E", minWidth: 28 }}>{pct}%</span>
                </div>
              </button>
            );
          })}
        </div>

        <div style={{ background: "#F0EDE6", border: "1px solid #E2DDD6", borderRadius: 14, padding: 16, marginTop: 28 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: "#7A746E", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 6 }}>Why this matters</div>
          <p style={{ fontSize: 13, color: "#4A4440", lineHeight: 1.65, margin: 0 }}>
            Vocabulary is compressed thinking. When you know the word <em>kerning</em>, you can critique a logo in two seconds. When you know <em>leading</em>, your AI prompts become precise instructions — not vague feelings.
          </p>
        </div>
      </div>
    </div>
  );

  // ══════════════════════════════════════════════════════════════════════════════
  // STUDY
  // ══════════════════════════════════════════════════════════════════════════════
  if (mode === "study" && currentTerm) {
    const cat = C[currentTerm.category];
    const level = progress[currentTerm.id]?.level ?? 0;
    return (
      <div style={{ minHeight: "100vh", background: "#FAFAF8", display: "flex", flexDirection: "column", fontFamily: "system-ui, -apple-system, sans-serif" }}>
        <style>{GLOBAL_CSS}</style>

        <div style={{ borderBottom: "1px solid #E2DDD6", background: "#fff" }}>
          <div style={{ maxWidth: 520, margin: "0 auto", padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <button onClick={() => setMode("home")} style={{ fontSize: 13, color: "#7A746E", background: "none", border: "none", cursor: "pointer" }}>← Back</button>
            <span style={{ fontSize: 12, color: "#7A746E" }}>{idx + 1} / {queue.length}</span>
            <div style={{ width: 80, height: 3, borderRadius: 2, background: "#E2DDD6", overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${((idx + 1) / queue.length) * 100}%`, background: "#1A1814" }} />
            </div>
          </div>
        </div>

        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "32px 20px" }}>
          {/* Flip card */}
          <div className="ta-wrap" style={{ width: "100%", maxWidth: 500, height: 440 }}>
            <div className={`ta-inner ${flipped ? "flipped" : ""}`} style={{ width: "100%", height: 440, cursor: flipped ? "default" : "pointer" }} onClick={() => { if (!flipped) setFlipped(true); }}>

              {/* Front */}
              <div className="ta-face" style={{ background: "#fff", border: "1px solid #E2DDD6", borderRadius: 24, boxShadow: "0 4px 24px rgba(0,0,0,0.07)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 32, textAlign: "center" }}>
                <div style={{ background: cat.bg, color: cat.color, borderRadius: 20, padding: "4px 12px", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 24 }}>
                  {cat.icon} {cat.label}
                </div>
                <div style={{ fontSize: 44, fontWeight: 800, color: "#1A1814", letterSpacing: "-0.04em", lineHeight: 1 }}>{currentTerm.term}</div>
                <div style={{ fontSize: 14, color: "#7A746E", marginTop: 10, fontStyle: "italic" }}>{currentTerm.tagline}</div>
                <div style={{ marginTop: "auto", fontSize: 12, color: "#C4BFB8" }}>Tap to reveal</div>
                <div style={{ display: "flex", gap: 4, marginTop: 12 }}>
                  {[0,1,2,3,4].map(i => <div key={i} style={{ width: 6, height: 6, borderRadius: 3, background: i < level ? cat.color : "#E2DDD6" }} />)}
                </div>
              </div>

              {/* Back */}
              <div className="ta-face ta-back" style={{ background: "#fff", border: "1px solid #E2DDD6", borderRadius: 24, boxShadow: "0 4px 24px rgba(0,0,0,0.07)", overflowY: "auto" }}>
                <div style={{ padding: 24 }}>
                  <div style={{ background: cat.bg, borderRadius: 14, padding: 16, marginBottom: 16 }}>
                    <TermVisual id={currentTerm.id} term={currentTerm.term} />
                  </div>
                  <p style={{ fontSize: 14, color: "#2A2420", lineHeight: 1.65, margin: "0 0 12px" }}>{currentTerm.definition}</p>
                  <div style={{ background: "#F0EDE6", borderLeft: "3px solid #7A746E", borderRadius: "0 8px 8px 0", padding: "10px 12px", marginBottom: 10 }}>
                    <div style={{ fontSize: 10, fontWeight: 700, color: "#7A746E", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Designer Says</div>
                    <div style={{ fontSize: 12, color: "#2A2420", fontStyle: "italic", lineHeight: 1.5 }}>{currentTerm.designerSays}</div>
                  </div>
                  <div style={{ background: "#EFF6FF", borderLeft: "3px solid #2563EB", borderRadius: "0 8px 8px 0", padding: "10px 12px" }}>
                    <div style={{ fontSize: 10, fontWeight: 700, color: "#2563EB", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>AI Prompt</div>
                    <div style={{ fontSize: 12, color: "#1e3a5f", lineHeight: 1.5 }}>{currentTerm.aiPrompt}</div>
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* Rating */}
          {flipped ? (
            <div className="ta-pop" style={{ display: "flex", gap: 12, marginTop: 24, width: "100%", maxWidth: 500 }}>
              {([
                { r: "again" as Rating, label: "Again", color: "#E8350A", bg: "#FFF1EE" },
                { r: "good"  as Rating, label: "Good",  color: "#D97706", bg: "#FFFBEB" },
                { r: "easy"  as Rating, label: "Easy",  color: "#059669", bg: "#ECFDF5" },
              ]).map(b => (
                <button key={b.r} onClick={() => rateCard(b.r)} style={{ flex: 1, background: b.bg, color: b.color, border: `1px solid ${b.color}33`, borderRadius: 14, padding: "14px 0", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>
                  {b.label}
                </button>
              ))}
            </div>
          ) : (
            <div style={{ marginTop: 20, fontSize: 12, color: "#C4BFB8" }}>Rate yourself after revealing</div>
          )}
        </div>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════════════════════
  // QUIZ
  // ══════════════════════════════════════════════════════════════════════════════
  if (mode === "quiz") {
    if (quizDone) return (
      <div style={{ minHeight: "100vh", background: "#FAFAF8", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "system-ui" }}>
        <style>{GLOBAL_CSS}</style>
        <div className="ta-pop" style={{ textAlign: "center" }}>
          <div style={{ fontSize: 52 }}>{quizScore >= 8 ? "🎯" : quizScore >= 5 ? "💪" : "📚"}</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#1A1814", marginTop: 12, letterSpacing: "-0.03em" }}>Quiz done!</div>
          <div style={{ fontSize: 16, color: "#7A746E", marginTop: 6 }}>{quizScore} / {quizTerms.length} correct</div>
          <div style={{ display: "flex", gap: 12, marginTop: 24, justifyContent: "center" }}>
            <button onClick={startQuiz} style={{ background: "#1A1814", color: "#FAFAF8", border: "none", borderRadius: 14, padding: "14px 24px", fontSize: 15, fontWeight: 700, cursor: "pointer" }}>Try Again</button>
            <button onClick={() => setMode("home")} style={{ background: "#fff", color: "#1A1814", border: "1px solid #E2DDD6", borderRadius: 14, padding: "14px 24px", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>Home</button>
          </div>
        </div>
      </div>
    );

    if (!currentQuiz) return null;
    const isRight = quizSelected === currentQuiz.term;

    return (
      <div style={{ minHeight: "100vh", background: "#FAFAF8", display: "flex", flexDirection: "column", fontFamily: "system-ui" }}>
        <style>{GLOBAL_CSS}</style>
        <div style={{ borderBottom: "1px solid #E2DDD6", background: "#fff" }}>
          <div style={{ maxWidth: 520, margin: "0 auto", padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <button onClick={() => setMode("home")} style={{ fontSize: 13, color: "#7A746E", background: "none", border: "none", cursor: "pointer" }}>← Exit</button>
            <span style={{ fontSize: 12, color: "#7A746E" }}>Q{quizIdx + 1}/{quizTerms.length} · {quizScore} correct</span>
            <div style={{ width: 80, height: 3, borderRadius: 2, background: "#E2DDD6", overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${((quizIdx + 1) / quizTerms.length) * 100}%`, background: "#1A1814" }} />
            </div>
          </div>
        </div>

        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "32px 20px", maxWidth: 520, margin: "0 auto", width: "100%" }}>
          <div style={{ width: "100%", background: "#fff", border: "1px solid #E2DDD6", borderRadius: 20, padding: 24, marginBottom: 20, boxShadow: "0 2px 12px rgba(0,0,0,0.05)" }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#7A746E", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 10 }}>Which term matches this definition?</div>
            <p style={{ fontSize: 15, color: "#1A1814", lineHeight: 1.65, margin: 0, fontStyle: "italic" }}>"{currentQuiz.definition}"</p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 10, width: "100%" }}>
            {quizOptions.map(opt => {
              let bg = "#fff", border = "#E2DDD6", color = "#1A1814";
              if (quizSelected) {
                if (opt === currentQuiz.term)  { bg = "#ECFDF5"; border = "#059669"; color = "#059669"; }
                else if (opt === quizSelected) { bg = "#FFF1EE"; border = "#E8350A"; color = "#E8350A"; }
                else                           { bg = "#FAFAF8"; color = "#C4BFB8"; }
              }
              return (
                <button
                  key={opt}
                  onClick={() => handleQuizAnswer(opt)}
                  style={{ background: bg, color, border: `1px solid ${border}`, borderRadius: 14, padding: "16px 20px", textAlign: "left", fontSize: 15, fontWeight: 600, cursor: quizSelected ? "default" : "pointer" }}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {quizSelected && (
            <div className="ta-pop" style={{ marginTop: 16, width: "100%", background: isRight ? "#ECFDF5" : "#FFF1EE", border: `1px solid ${isRight ? "#059669" : "#E8350A"}`, borderRadius: 14, padding: 16 }}>
              <div style={{ fontWeight: 700, fontSize: 13, color: isRight ? "#059669" : "#E8350A", marginBottom: 4 }}>
                {isRight ? "Correct!" : `Answer: ${currentQuiz.term}`}
              </div>
              <div style={{ fontSize: 12, color: "#4A4440", lineHeight: 1.5 }}>{currentQuiz.designerSays}</div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════════════════════
  // BROWSE
  // ══════════════════════════════════════════════════════════════════════════════
  if (mode === "browse") {
    const filtered = filterCat === "all" ? TERMS : TERMS.filter(t => t.category === filterCat);
    return (
      <div style={{ minHeight: "100vh", background: "#FAFAF8", fontFamily: "system-ui" }}>
        <style>{GLOBAL_CSS}</style>
        <div style={{ borderBottom: "1px solid #E2DDD6", background: "#fff", position: "sticky", top: 0, zIndex: 10 }}>
          <div style={{ maxWidth: 640, margin: "0 auto", padding: "16px 20px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <button onClick={() => setMode("home")} style={{ fontSize: 13, color: "#7A746E", background: "none", border: "none", cursor: "pointer" }}>← Back</button>
              <span style={{ fontWeight: 700, fontSize: 15, color: "#1A1814" }}>All Terms</span>
              <div style={{ width: 40 }} />
            </div>
            <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 2 }}>
              {(["all", ...Object.keys(C)] as (Category | "all")[]).map(cat => (
                <button
                  key={cat}
                  onClick={() => setFilterCat(cat)}
                  style={{ background: filterCat === cat ? "#1A1814" : "#F0EDE6", color: filterCat === cat ? "#FAFAF8" : "#4A4440", border: "none", borderRadius: 20, padding: "6px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap" }}
                >
                  {cat === "all" ? "All" : C[cat as Category].label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div style={{ maxWidth: 640, margin: "0 auto", padding: "20px 20px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {filtered.map(term => {
              const m = C[term.category];
              const isOpen = openTerm === term.id;
              const level = progress[term.id]?.level ?? 0;
              return (
                <div key={term.id} style={{ background: "#fff", border: "1px solid #E2DDD6", borderRadius: 16, overflow: "hidden" }}>
                  <button
                    onClick={() => setOpenTerm(isOpen ? null : term.id)}
                    style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", background: "none", border: "none", cursor: "pointer", textAlign: "left" }}
                  >
                    <div style={{ width: 30, height: 30, borderRadius: 8, background: m.bg, color: m.color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, flexShrink: 0 }}>{m.icon}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: 14, color: "#1A1814" }}>{term.term}</div>
                      <div style={{ fontSize: 12, color: "#7A746E" }}>{term.tagline}</div>
                    </div>
                    <div style={{ display: "flex", gap: 3 }}>
                      {[0,1,2,3,4].map(i => <div key={i} style={{ width: 5, height: 5, borderRadius: 3, background: i < level ? m.color : "#E2DDD6" }} />)}
                    </div>
                    <span style={{ color: "#7A746E", fontSize: 11, marginLeft: 4 }}>{isOpen ? "▲" : "▼"}</span>
                  </button>

                  {isOpen && (
                    <div className="ta-pop" style={{ borderTop: "1px solid #F0EDE6", padding: "0 16px 16px" }}>
                      <div style={{ background: m.bg, borderRadius: 12, padding: 14, margin: "12px 0" }}>
                        <TermVisual id={term.id} term={term.term} />
                      </div>
                      <p style={{ fontSize: 13, color: "#2A2420", lineHeight: 1.65, margin: "0 0 10px" }}>{term.definition}</p>
                      <div style={{ background: "#F0EDE6", borderLeft: "3px solid #7A746E", borderRadius: "0 8px 8px 0", padding: "8px 12px", marginBottom: 8 }}>
                        <div style={{ fontSize: 10, fontWeight: 700, color: "#7A746E", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 3 }}>Designer Says</div>
                        <div style={{ fontSize: 12, color: "#2A2420", fontStyle: "italic" }}>{term.designerSays}</div>
                      </div>
                      <div style={{ background: "#EFF6FF", borderLeft: "3px solid #2563EB", borderRadius: "0 8px 8px 0", padding: "8px 12px" }}>
                        <div style={{ fontSize: 10, fontWeight: 700, color: "#2563EB", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 3 }}>AI Prompt</div>
                        <div style={{ fontSize: 12, color: "#1e3a5f", lineHeight: 1.5 }}>{term.aiPrompt}</div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return null;
}
