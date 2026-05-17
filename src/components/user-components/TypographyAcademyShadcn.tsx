import { useState, useCallback, type ReactElement } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  BookOpen, Zap, LayoutGrid, ChevronDown, ChevronUp,
  Flame, Trophy, Clock, RotateCcw, CheckCircle2, XCircle,
  Moon, Sun,
} from "lucide-react";

// ─── Types ──────────────────────────────────────────────────────────────────────

type Category = "anatomy" | "spacing" | "classification" | "layout" | "properties";
type StudyMode = "idle" | "study" | "quiz" | "quizdone";
type Rating = "again" | "good" | "easy";

interface Term {
  id: string;
  term: string;
  category: Category;
  tagline: string;
  definition: string;
  designerSays: string;
  aiPrompt: string;
}

interface CardProgress {
  level: number;
  nextReview: number;
  totalSeen: number;
  correct: number;
}

interface AppProgress { [id: string]: CardProgress }

// ─── Category config ─────────────────────────────────────────────────────────────

const CAT: Record<Category, { label: string; color: string; icon: string }> = {
  anatomy:        { label: "Type Anatomy",   color: "violet",  icon: "◈" },
  spacing:        { label: "Spacing",        color: "blue",    icon: "↔" },
  classification: { label: "Classification", color: "amber",   icon: "Aa" },
  layout:         { label: "Layout",         color: "emerald", icon: "⊞" },
  properties:     { label: "Properties",     color: "rose",    icon: "◐" },
};

const CAT_BADGE_CLASS: Record<Category, string> = {
  anatomy:        "bg-violet-100 text-violet-700 border-violet-200",
  spacing:        "bg-blue-100 text-blue-700 border-blue-200",
  classification: "bg-amber-100 text-amber-700 border-amber-200",
  layout:         "bg-emerald-100 text-emerald-700 border-emerald-200",
  properties:     "bg-rose-100 text-rose-700 border-rose-200",
};

const CAT_BAR_CLASS: Record<Category, string> = {
  anatomy:        "bg-violet-500",
  spacing:        "bg-blue-500",
  classification: "bg-amber-500",
  layout:         "bg-emerald-500",
  properties:     "bg-rose-500",
};

// ─── Terms data ───────────────────────────────────────────────────────────────────

const TERMS: Term[] = [
  {
    id: "baseline", term: "Baseline", category: "anatomy", tagline: "Where letters stand",
    definition: `The invisible horizontal line on which most letters sit. Descending letters like g, j, p, q, and y extend below it. Every solid typographic system is anchored to this line.`,
    designerSays: `"The text is sitting below the baseline — nudge it up 2px to align properly."`,
    aiPrompt: `"Align all text elements to a baseline grid of 8px" or "The subheading baseline should align with the icon center."`,
  },
  {
    id: "x-height", term: "X-Height", category: "anatomy", tagline: "The height of lowercase letters",
    definition: `The height of a typeface's lowercase letters, measured using the letter 'x'. A large x-height improves readability at small sizes. Typefaces with tall x-heights like Inter feel open and legible.`,
    designerSays: `"This typeface has a tall x-height, so it reads well at 12px in the UI."`,
    aiPrompt: `"Choose a typeface with a generous x-height for the body copy — legibility is key at small sizes."`,
  },
  {
    id: "ascender", term: "Ascender", category: "anatomy", tagline: "Strokes that reach upward",
    definition: `The part of a lowercase letter that extends above the x-height. Found in b, d, f, h, k, l, and t. Long ascenders give a typeface an elegant, classical feel.`,
    designerSays: `"The ascenders on this serif are clipping the line above — increase the leading."`,
    aiPrompt: `"Use a typeface with tall ascenders for the editorial headline — it will feel more refined."`,
  },
  {
    id: "descender", term: "Descender", category: "anatomy", tagline: "Strokes that reach downward",
    definition: `The part of a lowercase letter that extends below the baseline. Found in g, j, p, q, and y. Deep descenders need more leading to prevent collisions with the line below.`,
    designerSays: `"The descenders in the footer text are getting cut off — the container needs more bottom padding."`,
    aiPrompt: `"Increase line height to 1.6 — the descenders in this paragraph are colliding with the row below."`,
  },
  {
    id: "counter", term: "Counter", category: "anatomy", tagline: "The enclosed space inside a letter",
    definition: `The partially or fully enclosed negative space within a letterform — the bowl of 'o', the eye of 'e', the inner space of 'B'. Large counters improve legibility at small sizes.`,
    designerSays: `"The counters in this display font close up at small sizes — don't use it below 24px."`,
    aiPrompt: `"Pick a typeface with open counters for the product UI — it needs to be readable at 11px."`,
  },
  {
    id: "serif", term: "Serif", category: "anatomy", tagline: "Small finishing strokes",
    definition: `The small strokes or feet at the ends of the main strokes in a letterform. Serifs originated from chisel marks in Roman stone inscriptions. They guide the eye horizontally, aiding readability in long-form print.`,
    designerSays: `"Let's use a serif for the body copy — this is a long-form editorial piece."`,
    aiPrompt: `"Use an elegant transitional serif like Freight Text for the article body to improve readability."`,
  },
  {
    id: "ligature", term: "Ligature", category: "anatomy", tagline: "Two letters merged into one glyph",
    definition: `A single glyph formed by joining two or more letters, preventing awkward collisions. Common ligatures: fi, fl, ff. Enabling ligatures gives text a more refined, typeset quality.`,
    designerSays: `"Enable ligatures in the CSS — the fi and fl combinations look awkward without them."`,
    aiPrompt: `"Enable OpenType ligatures for the logotype — it will smooth out the character combinations."`,
  },
  {
    id: "aperture", term: "Aperture", category: "anatomy", tagline: "The opening of a partially enclosed space",
    definition: `The partially open negative space in letters like c, e, s, and n. A wide aperture makes a typeface feel open and humanist. A narrow aperture gives a more formal, classical feel.`,
    designerSays: `"This typeface has a narrow aperture — it reads dense. Use something more open for the app UI."`,
    aiPrompt: `"Use a humanist sans-serif with wide aperture for the interface text — it will feel friendlier."`,
  },
  {
    id: "kerning", term: "Kerning", category: "spacing", tagline: "Space between specific letter pairs",
    definition: `The manual adjustment of space between specific pairs of letters to achieve optically even spacing. Problematic pairs include AV, WA, To, and VA. Bad kerning is immediately obvious to trained eyes.`,
    designerSays: `"The kerning on the logo is off — the AV pair is too loose and the To is too tight."`,
    aiPrompt: `"Apply optical kerning to the logotype — adjust the VA pair specifically, it looks too wide."`,
  },
  {
    id: "tracking", term: "Tracking", category: "spacing", tagline: "Uniform spacing across all characters",
    definition: `The uniform adjustment of spacing across a range of characters or an entire block of text. Tight tracking feels dense and editorial. Loose tracking on uppercase text adds elegance — often used in luxury branding.`,
    designerSays: `"Add some tracking to the all-caps label — it feels cramped right now."`,
    aiPrompt: `"Increase letter-spacing on the navigation items to 0.1em — uppercase labels need more tracking."`,
  },
  {
    id: "leading", term: "Leading", category: "spacing", tagline: "Vertical space between lines",
    definition: `The vertical distance between lines of text, measured from baseline to baseline. Named after lead strips used in manual typesetting. Body text typically needs 1.4-1.6x the font size for comfortable reading.`,
    designerSays: `"The leading on this paragraph is way too tight — bump it up to 1.6 so it breathes."`,
    aiPrompt: `"Set line-height to 1.6 for the article body — the current leading makes paragraphs hard to scan."`,
  },
  {
    id: "word-spacing", term: "Word Spacing", category: "spacing", tagline: "Space between words",
    definition: `The horizontal space between words in a line of text. Usually equal to the width of a lowercase 'i'. Justified text often suffers from uneven word spacing — visible as rivers running through the paragraph.`,
    designerSays: `"The word spacing in this justified column is inconsistent — we're getting rivers throughout."`,
    aiPrompt: `"Avoid full justification here — the word spacing becomes uneven and creates rivers in the text."`,
  },
  {
    id: "sans-serif", term: "Sans-Serif", category: "classification", tagline: "Typefaces without finishing strokes",
    definition: `Typefaces that lack serifs on their letterforms. 'Sans' is French for 'without.' Subcategories: Grotesque (Helvetica), Geometric (Futura), Humanist (Gill Sans). Dominate screen interfaces due to clean rendering.`,
    designerSays: `"Let's go sans-serif for the UI — serifs don't render as cleanly at small sizes on screen."`,
    aiPrompt: `"Use a geometric sans-serif like GT Walsheim for the headline — it should feel modern and confident."`,
  },
  {
    id: "humanist", term: "Humanist", category: "classification", tagline: "Sans-serifs inspired by handwriting",
    definition: `A subcategory of sans-serif typefaces modeled on classical calligraphic letterforms. They have varying stroke widths and open apertures. Examples: Gill Sans, Optima. They feel warmer and more approachable than geometric sans-serifs.`,
    designerSays: `"For the healthcare brand, use a humanist sans — it's warmer than Helvetica but still clean."`,
    aiPrompt: `"Pair the geometric display font with a humanist sans for body copy — the contrast will feel intentional."`,
  },
  {
    id: "display", term: "Display", category: "classification", tagline: "Typefaces made for large sizes",
    definition: `Typefaces designed specifically for use at large sizes — headlines, posters, covers. They often have extreme contrast, delicate details, or expressive features that would break down at small sizes.`,
    designerSays: `"That display font is gorgeous at 80px but please don't use it for body copy — it's unreadable."`,
    aiPrompt: `"Use a high-contrast display serif for the hero headline — editorial and dramatic at 96px."`,
  },
  {
    id: "monospace", term: "Monospace", category: "classification", tagline: "Every character has equal width",
    definition: `Typefaces where every character occupies the same horizontal width. Originally for typewriters and terminals. Essential for code, aligned data, and tabular numbers. Examples: Courier, Fira Mono, JetBrains Mono.`,
    designerSays: `"Use a monospace font for the code blocks — the proportional font looks wrong in that context."`,
    aiPrompt: `"Display code snippets in JetBrains Mono — a monospace typeface designed for legibility at code sizes."`,
  },
  {
    id: "slab-serif", term: "Slab Serif", category: "classification", tagline: "Thick, block-like serifs",
    definition: `Typefaces with thick, square-edged serifs of equal or near-equal weight to the main strokes. Also called Egyptian. Examples: Rockwell, Clarendon, Archer. They feel bold, sturdy, and confident.`,
    designerSays: `"The headline needs more presence — try a slab serif instead of the thin grotesque."`,
    aiPrompt: `"Use a slab serif like Clarendon for the campaign headline — it needs to feel strong and impactful."`,
  },
  {
    id: "hierarchy", term: "Hierarchy", category: "layout", tagline: "Visual order of importance",
    definition: `The organization of typographic elements to guide the reader's eye and signal importance. Created through differences in size, weight, color, spacing, and typeface. A clear hierarchy tells readers where to look first.`,
    designerSays: `"There's no hierarchy here — the headline, subhead, and body are all the same visual weight."`,
    aiPrompt: `"Create a 3-level typographic hierarchy: 48px bold headline, 20px medium subheading, 16px regular body."`,
  },
  {
    id: "measure", term: "Measure", category: "layout", tagline: "The width of a block of text",
    definition: `The length of a line of text, also called line length. The ideal measure for body copy is 45-75 characters per line. Too short and the eye jumps back too often; too long and it's hard to find the next line.`,
    designerSays: `"The measure on this body copy is way too wide — we need a max-width column to control it."`,
    aiPrompt: `"Constrain the article body to 680px max-width — the measure needs to stay within 65-70 chars per line."`,
  },
  {
    id: "widow", term: "Widow", category: "layout", tagline: "A lone word at the end of a paragraph",
    definition: `A single short word or syllable left alone on the last line of a paragraph. Widows disrupt the visual shape of a paragraph and look unfinished. Fixed by editing copy or adjusting tracking.`,
    designerSays: `"We've got a widow at the bottom of this paragraph — tighten the tracking slightly to pull it up."`,
    aiPrompt: `"The last line has a widow — adjust the text slightly or tighten tracking to fix the rag."`,
  },
  {
    id: "orphan", term: "Orphan", category: "layout", tagline: "A lone line at the top of a column",
    definition: `The first line of a paragraph left alone at the top of a new column or page. Like widows, orphans break reading flow and look unprofessional in print and long-form content.`,
    designerSays: `"There's an orphan at the top of column two — adjust the copy to prevent single lines stranding."`,
    aiPrompt: `"Ensure no orphaned lines at column breaks — adjust leading or copy length to fix the issue."`,
  },
  {
    id: "rivers", term: "Rivers", category: "layout", tagline: "Visual gaps threading through justified text",
    definition: `Streaks of white space that appear to flow through a block of justified text when word spaces align vertically across multiple lines. Common with narrow justified columns and a sign of poor typesetting.`,
    designerSays: `"Justified text in this narrow column is creating rivers — switch to flush left or widen the column."`,
    aiPrompt: `"Avoid full justification in columns narrower than 40 characters — rivers will appear."`,
  },
  {
    id: "weight", term: "Weight", category: "properties", tagline: "Thickness of letter strokes",
    definition: `The visual heaviness of a typeface, determined by stroke thickness. Ranges from Thin (100) through Regular (400) to Bold (700) and Black (900). Weight is the most powerful tool for creating typographic hierarchy.`,
    designerSays: `"Step up the headline to Black weight — Bold isn't creating enough contrast with the body."`,
    aiPrompt: `"Use font-weight 800 for the headline and 400 for the body — weight contrast creates hierarchy without size differences."`,
  },
  {
    id: "contrast", term: "Stroke Contrast", category: "properties", tagline: "Difference between thick and thin strokes",
    definition: `The degree of difference between thick and thin strokes within a letterform. Low contrast (Helvetica) reads cleanly at all sizes. High contrast (Bodoni) is dramatic at large sizes but hairlines vanish when small.`,
    designerSays: `"Bodoni is beautiful for the poster but the high contrast makes hairlines disappear at 10px."`,
    aiPrompt: `"Use a high-contrast serif for the luxury headline — thick-thin stroke contrast signals premium quality."`,
  },
  {
    id: "typeface-vs-font", term: "Typeface vs Font", category: "properties", tagline: "The distinction designers often get wrong",
    definition: `A typeface is the overall design of a letterform system (Helvetica). A font is the specific file or instance (Helvetica Bold 12pt). Saying 'I love this font' when you mean the design should be 'I love this typeface.'`,
    designerSays: `"Helvetica is the typeface. Helvetica Bold Italic is the font. Know the difference."`,
    aiPrompt: `"Neue Haas Grotesk typeface — use the Medium weight font for headings and Regular for body."`,
  },
  {
    id: "optical-size", term: "Optical Size", category: "properties", tagline: "Designs tuned for specific size ranges",
    definition: `A variation axis in variable fonts that adjusts letterform details based on the intended display size. At small sizes, strokes thicken and spacing opens. At large sizes, contrast increases and forms become more refined.`,
    designerSays: `"Enable optical sizing on this variable font — it optimizes automatically for caption vs headline sizes."`,
    aiPrompt: `"Use font-optical-sizing: auto in CSS to let the variable font adjust its design for different sizes."`,
  },
];

// ─── Spaced repetition ────────────────────────────────────────────────────────────

const INTERVALS = [1, 3, 7, 14, 30];

function getNextReview(level: number) {
  return Date.now() + INTERVALS[Math.min(level, INTERVALS.length - 1)] * 86_400_000;
}

function isDue(p: CardProgress) { return p.nextReview <= Date.now(); }

// ─── localStorage hook ────────────────────────────────────────────────────────────

function useLocalStorage<T>(key: string, init: T) {
  const [val, setVal] = useState<T>(() => {
    try { const s = localStorage.getItem(key); return s ? (JSON.parse(s) as T) : init; }
    catch { return init; }
  });
  const set = useCallback((v: T | ((p: T) => T)) => {
    setVal(prev => {
      const next = typeof v === "function" ? (v as (p: T) => T)(prev) : v;
      localStorage.setItem(key, JSON.stringify(next));
      return next;
    });
  }, [key]);
  return [val, set] as const;
}

// ─── Visual specimens ─────────────────────────────────────────────────────────────

function BaselineVisual() {
  return (
    <div className="relative flex items-end select-none" style={{ height: 72, fontFamily: "Georgia, serif", fontSize: 46, fontWeight: 700, lineHeight: 1 }}>
      <span className="text-foreground">Typog</span>
      <span className="text-foreground" style={{ marginBottom: -14, display: "inline-block" }}>y</span>
      <div className="absolute left-0 right-0 bottom-0 h-0.5 bg-blue-500" />
      <span className="absolute bottom-1 right-0 text-blue-500 font-mono" style={{ fontSize: 9, letterSpacing: "0.08em" }}>BASELINE</span>
    </div>
  );
}

function KerningVisual() {
  return (
    <div className="flex gap-6 items-center select-none">
      <div>
        <p className="text-xs font-mono text-muted-foreground mb-1" style={{ fontSize: 10 }}>BAD</p>
        <span className="text-destructive font-bold" style={{ fontFamily: "Georgia, serif", fontSize: 40, letterSpacing: "-0.06em" }}>AV</span>
      </div>
      <Separator orientation="vertical" className="h-10" />
      <div>
        <p className="text-xs font-mono text-muted-foreground mb-1" style={{ fontSize: 10 }}>KERNED</p>
        <span className="text-emerald-600 font-bold" style={{ fontFamily: "Georgia, serif", fontSize: 40, letterSpacing: "-0.025em" }}>AV</span>
      </div>
    </div>
  );
}

function LeadingVisual() {
  return (
    <div className="flex gap-4 select-none text-sm">
      <div>
        <p className="font-mono text-muted-foreground mb-1" style={{ fontSize: 9 }}>TIGHT 1.1×</p>
        <p className="text-foreground" style={{ fontFamily: "Georgia, serif", fontSize: 12, lineHeight: 1.1, maxWidth: 95 }}>The quick brown fox jumps over the lazy dog.</p>
      </div>
      <Separator orientation="vertical" />
      <div>
        <p className="font-mono text-muted-foreground mb-1" style={{ fontSize: 9 }}>OPEN 1.6×</p>
        <p className="text-foreground" style={{ fontFamily: "Georgia, serif", fontSize: 12, lineHeight: 1.6, maxWidth: 95 }}>The quick brown fox jumps over the lazy dog.</p>
      </div>
    </div>
  );
}

function TrackingVisual() {
  return (
    <div className="flex flex-col gap-1.5 select-none">
      {([["TIGHT", "-0.05em"], ["NORMAL", "0em"], ["WIDE", "0.15em"], ["VERY WIDE", "0.35em"]] as [string, string][]).map(([l, ls]) => (
        <span key={l} className="font-mono text-foreground" style={{ letterSpacing: ls, fontSize: 11 }}>{l}</span>
      ))}
    </div>
  );
}

function WeightVisual() {
  return (
    <div className="flex flex-col gap-0.5 select-none">
      {([["Thin", 100], ["Regular", 400], ["Bold", 700], ["Black", 900]] as [string, number][]).map(([l, w]) => (
        <div key={w} className="flex items-center gap-3">
          <span className="text-foreground" style={{ fontWeight: w, fontSize: 15, fontFamily: "system-ui", minWidth: 72 }}>Hamburgefons</span>
          <span className="text-muted-foreground font-mono" style={{ fontSize: 9 }}>{l}</span>
        </div>
      ))}
    </div>
  );
}

function HierarchyVisual() {
  return (
    <div className="flex flex-col gap-1 select-none">
      <div className="text-foreground font-black" style={{ fontSize: 20, lineHeight: 1.1 }}>Headline</div>
      <div className="text-foreground/70 font-medium" style={{ fontSize: 13 }}>Subheading</div>
      <div className="text-muted-foreground" style={{ fontSize: 11, lineHeight: 1.5 }}>Body copy — the quick brown fox jumps over the lazy dog.</div>
      <div className="text-muted-foreground font-mono uppercase tracking-widest" style={{ fontSize: 9 }}>Caption label</div>
    </div>
  );
}

function GenericVisual({ letter }: { letter: string }) {
  return (
    <div className="flex items-center justify-center" style={{ height: 52 }}>
      <span className="text-border font-bold select-none" style={{ fontFamily: "Georgia, serif", fontSize: 56 }}>{letter}</span>
    </div>
  );
}

const VISUAL_MAP: Record<string, () => ReactElement> = {
  baseline: BaselineVisual,
  "x-height": BaselineVisual,
  kerning: KerningVisual,
  leading: LeadingVisual,
  tracking: TrackingVisual,
  weight: WeightVisual,
  hierarchy: HierarchyVisual,
};

function TermVisual({ id, term }: { id: string; term: string }) {
  const V = VISUAL_MAP[id];
  return V ? <V /> : <GenericVisual letter={term.charAt(0)} />;
}

// ─── Flip card CSS ───────────────────────────────────────────────────────────────

const FLIP_CSS = `
  .sc-wrap { perspective: 1200px; }
  .sc-inner { transform-style: preserve-3d; transition: transform 0.5s cubic-bezier(0.4,0,0.2,1); position: relative; }
  .sc-inner.flipped { transform: rotateY(180deg); }
  .sc-face { backface-visibility: hidden; -webkit-backface-visibility: hidden; position: absolute; inset: 0; }
  .sc-back { transform: rotateY(180deg); }
  @keyframes sc-in { from { opacity:0; transform:translateY(6px) } to { opacity:1; transform:translateY(0) } }
  .sc-in { animation: sc-in 0.2s ease-out both; }
`;

// ─── Main component ───────────────────────────────────────────────────────────────

export default function TypographyAcademyShadcn() {
  const [dark, setDark] = useState(false);
  const [progress, setProgress] = useLocalStorage<AppProgress>("typo-progress-v2", {});
  const [streak, setStreak] = useLocalStorage<number>("typo-streak-v2", 0);
  const [lastStudied, setLastStudied] = useLocalStorage<number>("typo-last-v2", 0);

  const [studyMode, setStudyMode] = useState<StudyMode>("idle");
  const [, setStudyCat] = useState<Category | null>(null);
  const [queue, setQueue] = useState<Term[]>([]);
  const [qIdx, setQIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const [quizTerms, setQuizTerms] = useState<Term[]>([]);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizOptions, setQuizOptions] = useState<string[]>([]);
  const [quizSelected, setQuizSelected] = useState<string | null>(null);
  const [quizScore, setQuizScore] = useState(0);

  const [openBrowse, setOpenBrowse] = useState<string | null>(null);
  const [browseFilter, setBrowseFilter] = useState<Category | "all">("all");

  // ── Derived ────────────────────────────────────────────────────────────────────
  const mastered = TERMS.filter(t => (progress[t.id]?.level ?? 0) >= 4).length;
  const dueCount = TERMS.filter(t => { const p = progress[t.id]; return !p || isDue(p); }).length;
  const currentTerm = queue[qIdx];
  const currentQuiz = quizTerms[quizIdx];

  // ── Helpers ────────────────────────────────────────────────────────────────────
  function touchStreak() {
    const now = Date.now(), day = 86_400_000;
    if (now - lastStudied > 2 * day) setStreak(1);
    else if (now - lastStudied > day) setStreak(s => s + 1);
    setLastStudied(now);
  }

  function startStudy(cat?: Category) {
    const pool = cat ? TERMS.filter(t => t.category === cat) : TERMS;
    const due = pool.filter(t => { const p = progress[t.id]; return !p || isDue(p); });
    const later = pool.filter(t => { const p = progress[t.id]; return p && !isDue(p); });
    setQueue([...due, ...later].slice(0, 20));
    setQIdx(0); setFlipped(false); setStudyCat(cat ?? null);
    setStudyMode("study"); touchStreak();
  }

  function rate(r: Rating) {
    const term = queue[qIdx];
    const cur = progress[term.id] ?? { level: 0, nextReview: 0, totalSeen: 0, correct: 0 };
    const lvl = r === "easy" ? Math.min(cur.level + 2, 4) : r === "good" ? Math.min(cur.level + 1, 4) : Math.max(cur.level - 1, 0);
    setProgress(p => ({ ...p, [term.id]: { level: lvl, nextReview: getNextReview(lvl), totalSeen: cur.totalSeen + 1, correct: cur.correct + (r !== "again" ? 1 : 0) } }));
    if (qIdx + 1 >= queue.length) { setStudyMode("idle"); return; }
    setQIdx(i => i + 1); setFlipped(false);
  }

  function buildQuizOpts(correct: Term) {
    const wrong = [...TERMS].filter(t => t.id !== correct.id).sort(() => Math.random() - 0.5).slice(0, 3);
    setQuizOptions([...wrong.map(t => t.term), correct.term].sort(() => Math.random() - 0.5));
    setQuizSelected(null);
  }

  function startQuiz() {
    const shuffled = [...TERMS].sort(() => Math.random() - 0.5).slice(0, 10);
    setQuizTerms(shuffled); setQuizIdx(0); setQuizScore(0);
    buildQuizOpts(shuffled[0]); setStudyMode("quiz"); touchStreak();
  }

  function answerQuiz(answer: string) {
    if (quizSelected) return;
    setQuizSelected(answer);
    const isRight = answer === currentQuiz.term;
    if (isRight) setQuizScore(s => s + 1);
    const p = progress[currentQuiz.id] ?? { level: 0, nextReview: 0, totalSeen: 0, correct: 0 };
    setProgress(prev => ({ ...prev, [currentQuiz.id]: { ...p, totalSeen: p.totalSeen + 1, correct: p.correct + (isRight ? 1 : 0) } }));
    setTimeout(() => {
      const next = quizIdx + 1;
      if (next >= quizTerms.length) { setStudyMode("quizdone"); return; }
      setQuizIdx(next); buildQuizOpts(quizTerms[next]);
    }, 1200);
  }

  // ══════════════════════════════════════════════════════════════════════════════
  // STUDY overlay
  // ══════════════════════════════════════════════════════════════════════════════
  if (studyMode === "study" && currentTerm) {
    const m = CAT[currentTerm.category];
    const level = progress[currentTerm.id]?.level ?? 0;
    return (
      <div className={`${dark ? "dark" : ""} min-h-screen bg-background flex flex-col`}>
        <style>{FLIP_CSS}</style>
        <div className="border-b bg-card px-5 py-3 flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={() => setStudyMode("idle")}>← Back</Button>
          <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground">{qIdx + 1} / {queue.length}</span>
            <Progress value={((qIdx + 1) / queue.length) * 100} className="w-20 h-1.5" />
          </div>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center p-6 max-w-lg mx-auto w-full">
          <div className="sc-wrap w-full" style={{ height: 440 }}>
            <div className={`sc-inner w-full`} style={{ height: 440, cursor: flipped ? "default" : "pointer" }} onClick={() => { if (!flipped) setFlipped(true); }}>

              {/* Front */}
              <div className="sc-face">
                <Card className="absolute inset-0 flex flex-col items-center justify-center text-center p-8 shadow-md">
                  <Badge className={`${CAT_BADGE_CLASS[currentTerm.category]} mb-6 text-xs font-semibold tracking-wider uppercase`}>
                    {m.icon} {m.label}
                  </Badge>
                  <h2 className="text-5xl font-black tracking-tighter text-foreground" style={{ lineHeight: 1 }}>
                    {currentTerm.term}
                  </h2>
                  <p className="text-muted-foreground mt-3 text-sm italic">{currentTerm.tagline}</p>
                  <div className="mt-auto flex gap-1 pt-6">
                    {[0,1,2,3,4].map(i => (
                      <div key={i} className={`w-1.5 h-1.5 rounded-full ${i < level ? CAT_BAR_CLASS[currentTerm.category] : "bg-border"}`} />
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground/50 mt-3">Tap to reveal</p>
                </Card>
              </div>

              {/* Back */}
              <div className="sc-face sc-back">
                <Card className="absolute inset-0 shadow-md overflow-hidden">
                  <ScrollArea className="h-full">
                    <div className="p-5 flex flex-col gap-4">
                      <div className={`rounded-xl p-4 ${["bg-violet-50","bg-blue-50","bg-amber-50","bg-emerald-50","bg-rose-50"][Object.keys(CAT).indexOf(currentTerm.category)]}`}>
                        <TermVisual id={currentTerm.id} term={currentTerm.term} />
                      </div>
                      <p className="text-sm text-foreground leading-relaxed">{currentTerm.definition}</p>
                      <div className="rounded-lg border-l-4 border-l-muted-foreground bg-muted/40 p-3">
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Designer Says</p>
                        <p className="text-xs text-foreground italic leading-relaxed">{currentTerm.designerSays}</p>
                      </div>
                      <div className="rounded-lg border-l-4 border-l-blue-400 bg-blue-50 p-3">
                        <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mb-1">AI Prompt</p>
                        <p className="text-xs text-blue-900 leading-relaxed">{currentTerm.aiPrompt}</p>
                      </div>
                    </div>
                  </ScrollArea>
                </Card>
              </div>

            </div>
          </div>

          {flipped ? (
            <div className="sc-in flex gap-3 mt-5 w-full">
              <Button variant="outline" className="flex-1 border-destructive/30 text-destructive hover:bg-destructive/10" onClick={() => rate("again")}>
                <RotateCcw className="mr-1 h-3.5 w-3.5" /> Again
              </Button>
              <Button variant="outline" className="flex-1 border-amber-300 text-amber-700 hover:bg-amber-50" onClick={() => rate("good")}>
                Good
              </Button>
              <Button variant="outline" className="flex-1 border-emerald-300 text-emerald-700 hover:bg-emerald-50" onClick={() => rate("easy")}>
                <CheckCircle2 className="mr-1 h-3.5 w-3.5" /> Easy
              </Button>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground/50 mt-5">Rate yourself after revealing the answer</p>
          )}
        </div>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════════════════════
  // QUIZ overlay
  // ══════════════════════════════════════════════════════════════════════════════
  if (studyMode === "quiz" && currentQuiz) {
    const isRight = quizSelected === currentQuiz.term;
    return (
      <div className={`${dark ? "dark" : ""} min-h-screen bg-background flex flex-col`}>
        <style>{FLIP_CSS}</style>
        <div className="border-b bg-card px-5 py-3 flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={() => setStudyMode("idle")}>← Exit</Button>
          <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground">Q{quizIdx + 1}/{quizTerms.length} · {quizScore} correct</span>
            <Progress value={((quizIdx + 1) / quizTerms.length) * 100} className="w-20 h-1.5" />
          </div>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center p-6 max-w-lg mx-auto w-full gap-4">
          <Card className="w-full p-6 shadow-sm">
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-3">Which term matches this definition?</p>
            <p className="text-base text-foreground leading-relaxed italic">"{currentQuiz.definition}"</p>
          </Card>

          <div className="flex flex-col gap-2.5 w-full">
            {quizOptions.map(opt => {
              const correct = currentQuiz.term;
              let variant: "default" | "outline" | "destructive" | "secondary" | "ghost" = "outline";
              let extra = "";
              if (quizSelected) {
                if (opt === correct) extra = "border-emerald-500 bg-emerald-50 text-emerald-700 hover:bg-emerald-50";
                else if (opt === quizSelected) extra = "border-destructive bg-destructive/10 text-destructive hover:bg-destructive/10";
                else extra = "opacity-40";
              }
              return (
                <Button
                  key={opt}
                  variant={variant}
                  className={`justify-start h-auto py-3.5 px-5 text-left font-semibold text-sm ${extra}`}
                  onClick={() => answerQuiz(opt)}
                  disabled={!!quizSelected && opt !== correct && opt !== quizSelected}
                >
                  {quizSelected && opt === correct && <CheckCircle2 className="mr-2 h-4 w-4 text-emerald-600" />}
                  {quizSelected && opt === quizSelected && opt !== correct && <XCircle className="mr-2 h-4 w-4 text-destructive" />}
                  {opt}
                </Button>
              );
            })}
          </div>

          {quizSelected && (
            <Card className={`sc-in w-full p-4 ${isRight ? "border-emerald-200 bg-emerald-50" : "border-destructive/20 bg-destructive/5"}`}>
              <p className={`font-bold text-sm mb-1 ${isRight ? "text-emerald-700" : "text-destructive"}`}>
                {isRight ? "Correct!" : `Answer: ${currentQuiz.term}`}
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed">{currentQuiz.designerSays}</p>
            </Card>
          )}
        </div>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════════════════════
  // QUIZ DONE
  // ══════════════════════════════════════════════════════════════════════════════
  if (studyMode === "quizdone") {
    const pct = Math.round((quizScore / quizTerms.length) * 100);
    return (
      <div className={`${dark ? "dark" : ""} min-h-screen bg-background flex items-center justify-center p-6`}>
        <style>{FLIP_CSS}</style>
        <Card className="sc-in max-w-sm w-full p-8 text-center shadow-md">
          <div className="text-5xl mb-4">{pct >= 80 ? "🎯" : pct >= 50 ? "💪" : "📚"}</div>
          <CardTitle className="text-3xl font-black tracking-tighter mb-1">Quiz done</CardTitle>
          <CardDescription className="text-base mb-6">{quizScore} / {quizTerms.length} correct · {pct}%</CardDescription>
          <Progress value={pct} className="mb-6 h-2" />
          <div className="flex gap-3">
            <Button className="flex-1" onClick={startQuiz}>Try Again</Button>
            <Button variant="outline" className="flex-1" onClick={() => setStudyMode("idle")}>Home</Button>
          </div>
        </Card>
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════════════════════
  // MAIN LAYOUT (Tabs)
  // ══════════════════════════════════════════════════════════════════════════════
  const filteredBrowse = browseFilter === "all" ? TERMS : TERMS.filter(t => t.category === browseFilter);

  return (
    <div className={`${dark ? "dark" : ""} min-h-screen bg-background`}>
      <style>{FLIP_CSS}</style>

      {/* Header */}
      <div className="border-b bg-card">
        <div className="max-w-2xl mx-auto px-6 py-5 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-black tracking-tight">Typography Academy</h1>
            <p className="text-xs text-muted-foreground mt-0.5">{TERMS.length} terms · articulate your designs with precision</p>
          </div>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1"><Flame className="h-4 w-4 text-orange-500" />{streak}</span>
            <span className="flex items-center gap-1"><Trophy className="h-4 w-4 text-emerald-500" />{mastered}/{TERMS.length}</span>
            <span className="flex items-center gap-1"><Clock className="h-4 w-4 text-blue-500" />{dueCount} due</span>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setDark(d => !d)}>
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6 py-6">
        <Tabs defaultValue="home">
          <TabsList className="mb-6 w-full">
            <TabsTrigger value="home" className="flex-1"><BookOpen className="h-3.5 w-3.5 mr-1.5" />Home</TabsTrigger>
            <TabsTrigger value="browse" className="flex-1"><LayoutGrid className="h-3.5 w-3.5 mr-1.5" />Browse</TabsTrigger>
          </TabsList>

          {/* ── Home Tab ── */}
          <TabsContent value="home" className="mt-0">
            {/* Action cards */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <Card
                className="p-5 cursor-pointer hover:shadow-md transition-shadow bg-foreground text-background border-0"
                onClick={() => startStudy()}
              >
                <Zap className="h-5 w-5 mb-3 text-background/70" />
                <h3 className="font-bold text-sm">Study Cards</h3>
                <p className="text-xs text-background/60 mt-0.5">{dueCount} due now</p>
              </Card>
              <Card className="p-5 cursor-pointer hover:shadow-md transition-shadow" onClick={startQuiz}>
                <Trophy className="h-5 w-5 mb-3 text-muted-foreground" />
                <h3 className="font-bold text-sm">Take Quiz</h3>
                <p className="text-xs text-muted-foreground mt-0.5">10 random questions</p>
              </Card>
            </div>

            <Separator className="mb-6" />

            {/* Categories */}
            <div>
              <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3">Study by Category</h2>
              <div className="flex flex-col gap-2">
                {(Object.keys(CAT) as Category[]).map(cat => {
                  const m = CAT[cat];
                  const catTerms = TERMS.filter(t => t.category === cat);
                  const catMastered = catTerms.filter(t => (progress[t.id]?.level ?? 0) >= 4).length;
                  const pct = Math.round((catMastered / catTerms.length) * 100);
                  return (
                    <Card
                      key={cat}
                      className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:shadow-sm transition-all"
                      onClick={() => startStudy(cat)}
                    >
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-sm font-bold flex-shrink-0 ${CAT_BADGE_CLASS[cat]}`}>
                        {m.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-semibold text-sm">{m.label}</span>
                          <span className="text-xs text-muted-foreground">{catMastered}/{catTerms.length}</span>
                        </div>
                        <Progress value={pct} className={`h-1.5`} />
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>

            <Card className="mt-6 p-4 bg-muted/40 border-dashed">
              <p className="text-xs text-muted-foreground leading-relaxed">
                <strong className="text-foreground">Why this matters —</strong> When you know the word <em>kerning</em>, you can critique a logo in two seconds. When you know <em>leading</em>, your AI prompts become precise instructions — not vague feelings.
              </p>
            </Card>
          </TabsContent>

          {/* ── Browse Tab ── */}
          <TabsContent value="browse" className="mt-0">
            {/* Filter pills */}
            <div className="flex flex-wrap gap-2 mb-4">
              {(["all", ...Object.keys(CAT)] as (Category | "all")[]).map(cat => (
                <button
                  key={cat}
                  onClick={() => setBrowseFilter(cat)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors border ${
                    browseFilter === cat
                      ? "bg-foreground text-background border-foreground"
                      : "bg-background text-muted-foreground border-border hover:border-foreground"
                  }`}
                >
                  {cat === "all" ? "All" : CAT[cat as Category].label}
                </button>
              ))}
            </div>

            <ScrollArea className="h-[calc(100vh-280px)]">
              <div className="flex flex-col gap-2 pr-4">
                {filteredBrowse.map(term => {
                  const m = CAT[term.category];
                  const isOpen = openBrowse === term.id;
                  const level = progress[term.id]?.level ?? 0;
                  return (
                    <Card key={term.id} className="overflow-hidden">
                      <button
                        className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-muted/30 transition-colors"
                        onClick={() => setOpenBrowse(isOpen ? null : term.id)}
                      >
                        <Badge className={`${CAT_BADGE_CLASS[term.category]} text-xs w-8 h-8 flex items-center justify-center p-0 flex-shrink-0`}>
                          {m.icon}
                        </Badge>
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-sm">{term.term}</div>
                          <div className="text-xs text-muted-foreground truncate">{term.tagline}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex gap-0.5">
                            {[0,1,2,3,4].map(i => (
                              <div key={i} className={`w-1 h-3 rounded-sm ${i < level ? CAT_BAR_CLASS[term.category] : "bg-border"}`} />
                            ))}
                          </div>
                          {isOpen ? <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" /> : <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />}
                        </div>
                      </button>

                      {isOpen && (
                        <div className="sc-in border-t px-4 pb-4 pt-3 flex flex-col gap-3">
                          <div className={`rounded-xl p-3 ${["bg-violet-50","bg-blue-50","bg-amber-50","bg-emerald-50","bg-rose-50"][Object.keys(CAT).indexOf(term.category)]}`}>
                            <TermVisual id={term.id} term={term.term} />
                          </div>
                          <p className="text-sm text-foreground leading-relaxed">{term.definition}</p>
                          <div className="rounded-lg border-l-4 border-l-border bg-muted/40 p-3">
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Designer Says</p>
                            <p className="text-xs italic leading-relaxed">{term.designerSays}</p>
                          </div>
                          <div className="rounded-lg border-l-4 border-l-blue-400 bg-blue-50 p-3">
                            <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mb-1">AI Prompt</p>
                            <p className="text-xs text-blue-900 leading-relaxed">{term.aiPrompt}</p>
                          </div>
                        </div>
                      )}
                    </Card>
                  );
                })}
              </div>
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
