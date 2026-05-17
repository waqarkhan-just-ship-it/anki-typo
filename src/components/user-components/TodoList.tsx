import { useState } from "react";

interface Todo {
  id: number;
  text: string;
  completed: boolean;
}

type Mode = "cool" | "neon" | "ember";

// ─── Shadow tokens (top-lit, consistent direction throughout) ───────────────
const SH = {
  // Large raised panel / shell
  raised: [
    "0 1px 0.5px #ffffff1a inset",
    "0 1px 2px #ffffff35 inset",
    "0 10px 10px -9px #00000070",
    "0 20px 20px -14px #00000060",
    "0 0px 6px 0px #00000060",
  ].join(", "),
  // Medium raised element (todo row)
  raisedMd: [
    "0 1px 0.5px #ffffff18 inset",
    "0 0.5px 1px #ffffff28 inset",
    "0 4px 8px -4px #00000075",
    "0 8px 12px -6px #00000055",
  ].join(", "),
  // Small raised element (buttons)
  raisedSm: [
    "0 0.5px 0.5px #ffffff15 inset",
    "0 1px 0.5px #ffffff20 inset",
    "0 2px 4px -2px #00000065",
  ].join(", "),
  // Inset cavity (inputs, tracks, wells)
  inset: "0 0.5px 0 #ffffff50, 0 2px 6px #00000090 inset",
  insetSm: "0 0.5px 0 #ffffff40, 0 2px 4px #00000085 inset",
};

// ─── Accent palettes ────────────────────────────────────────────────────────
const ACCENTS: Record<Mode, {
  label: string;
  color: string;
  gradFrom: string;
  gradTo: string;
  glow: string;
  textOn: string;
}> = {
  cool: {
    label: "COOL",
    color: "#60a5fa",
    gradFrom: "#5ca3f8",
    gradTo: "#3b82f6",
    glow: "0 0 10px #60a5fa55, 0 0 22px #60a5fa22",
    textOn: "#ffffff",
  },
  neon: {
    label: "NEON",
    color: "#a3e635",
    gradFrom: "#b8f44a",
    gradTo: "#84cc16",
    glow: "0 0 10px #a3e63555, 0 0 22px #a3e63522",
    textOn: "#0e1f00",
  },
  ember: {
    label: "EMBER",
    color: "#fb923c",
    gradFrom: "#fd9b4d",
    gradTo: "#ea6c1a",
    glow: "0 0 10px #fb923c55, 0 0 22px #fb923c22",
    textOn: "#2a1200",
  },
};

// ─── Keyframes for all CRUD animations ──────────────────────────────────────
const KEYFRAMES = `
  @keyframes todoEnter {
    from { opacity: 0; transform: translateY(-10px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes todoExit {
    0%   { opacity: 1; transform: translateX(0);    max-height: 80px; margin-bottom: 0; }
    50%  { opacity: 0; transform: translateX(28px); max-height: 80px; }
    100% { opacity: 0; transform: translateX(28px); max-height: 0;    margin-bottom: 0; }
  }
  @keyframes checkPop {
    0%   { transform: scale(0.5);  }
    55%  { transform: scale(1.28); }
    80%  { transform: scale(0.91); }
    100% { transform: scale(1);    }
  }
  @keyframes drawCheck {
    from { stroke-dashoffset: 12; }
    to   { stroke-dashoffset: 0;  }
  }
  @keyframes rowSettle {
    0%   { opacity: 1;    }
    30%  { opacity: 0.4;  }
    100% { opacity: 1;    }
  }
  @keyframes editIn {
    from { opacity: 0; transform: scaleX(0.88); }
    to   { opacity: 1; transform: scaleX(1);    }
  }
  @keyframes saveNudge {
    0%   { transform: translateX(0);   }
    30%  { transform: translateX(6px); }
    65%  { transform: translateX(-2px); }
    100% { transform: translateX(0);   }
  }

  /* Utility hover/active states via class */
  .skeuo-mode-btn:hover   { filter: brightness(1.08); }
  .skeuo-add-btn:hover    { filter: brightness(1.12); }
  .skeuo-add-btn:active   { filter: brightness(0.92); transform: scale(0.97); }
  .skeuo-edit-btn:hover   { filter: brightness(1.15); }
  .skeuo-del-btn:hover    { filter: brightness(1.25); }
  .skeuo-save-btn:hover   { filter: brightness(1.1); }
  .skeuo-cancel-btn:hover { filter: brightness(1.15); }
  .skeuo-check:hover      { filter: brightness(1.12); }
  .skeuo-input::placeholder { color: #3a3a3a; font-size: 13px; }
`;

export default function TodoList() {
  const [mode, setMode] = useState<Mode>("cool");
  const [todos, setTodos] = useState<Todo[]>([
    { id: 1, text: "Review design system tokens", completed: false },
    { id: 2, text: "Align with stakeholders",     completed: true  },
    { id: 3, text: "Ship the component library",  completed: false },
  ]);
  const [input, setInput]       = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editText, setEditText]   = useState("");
  const [inputFocused, setInputFocused] = useState(false);

  // Per-operation animation sets
  const [addingIds,    setAddingIds]    = useState<Set<number>>(new Set());
  const [deletingIds,  setDeletingIds]  = useState<Set<number>>(new Set());
  const [checkPopIds,  setCheckPopIds]  = useState<Set<number>>(new Set());
  const [rowSettleIds, setRowSettleIds] = useState<Set<number>>(new Set());
  const [savingIds,    setSavingIds]    = useState<Set<number>>(new Set());

  const a = ACCENTS[mode];

  // ── CRUD handlers ──────────────────────────────────────────────────────────

  const addTodo = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    const id = Date.now();
    setTodos((prev) => [...prev, { id, text: trimmed, completed: false }]);
    setAddingIds((prev) => new Set(prev).add(id));
    setInput("");
  };

  const deleteTodo = (id: number) => {
    setDeletingIds((prev) => new Set(prev).add(id));
  };

  const toggleTodo = (id: number) => {
    const target = todos.find((t) => t.id === id);
    if (target && !target.completed) {
      setCheckPopIds((prev)  => new Set(prev).add(id));
      setRowSettleIds((prev) => new Set(prev).add(id));
    }
    setTodos((prev) => prev.map((t) => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const startEdit = (todo: Todo) => {
    setEditingId(todo.id);
    setEditText(todo.text);
  };

  const saveEdit = (id: number) => {
    const trimmed = editText.trim();
    if (trimmed) {
      setTodos((prev) => prev.map((t) => t.id === id ? { ...t, text: trimmed } : t));
      setSavingIds((prev) => new Set(prev).add(id));
    }
    setEditingId(null);
  };

  const clearCompleted = () => {
    const ids = todos.filter((t) => t.completed).map((t) => t.id);
    setDeletingIds((prev) => new Set([...prev, ...ids]));
  };

  const removeFrom = (setter: React.Dispatch<React.SetStateAction<Set<number>>>, id: number) => {
    setter((prev) => { const n = new Set(prev); n.delete(id); return n; });
  };

  const remaining = todos.filter((t) => !t.completed).length;
  const total     = todos.length;
  const pct       = total > 0 ? ((total - remaining) / total) * 100 : 0;

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0f0f0f",
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
        padding: "56px 16px",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      }}
    >
      <style>{KEYFRAMES}</style>

      {/* ── Main raised panel ──────────────────────────────────────────── */}
      <div
        style={{
          width: "100%",
          maxWidth: 440,
          background: "linear-gradient(to bottom, #202020, #191919)",
          boxShadow: SH.raised,
          borderRadius: 18,
          padding: "26px 22px 24px",
        }}
      >

        {/* ── Mode switcher ───────────────────────────────────────────── */}
        <div style={{ display: "flex", gap: 7, marginBottom: 26 }}>
          {(Object.keys(ACCENTS) as Mode[]).map((m) => {
            const isActive = mode === m;
            const ac = ACCENTS[m];
            return (
              <button
                key={m}
                className="skeuo-mode-btn"
                onClick={() => setMode(m)}
                style={{
                  flex: 1,
                  padding: "7px 0",
                  background: isActive
                    ? "linear-gradient(to bottom, #141414, #1c1c1c)"
                    : "linear-gradient(to bottom, #202020, #191919)",
                  boxShadow: isActive ? SH.insetSm : SH.raisedSm,
                  border: "none",
                  borderRadius: 8,
                  color: isActive ? ac.color : "#3a3a3a",
                  fontSize: 10,
                  fontWeight: 800,
                  letterSpacing: "0.15em",
                  cursor: "pointer",
                  fontFamily: "inherit",
                  transition: "color 0.2s, box-shadow 0.2s, background 0.2s",
                  textShadow: isActive ? `0 0 8px ${ac.color}70` : "none",
                }}
              >
                {ac.label}
              </button>
            );
          })}
        </div>

        {/* ── Header ──────────────────────────────────────────────────── */}
        <div style={{ marginBottom: 20 }}>
          <p style={{
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: "0.22em",
            color: a.color,
            margin: "0 0 5px",
            textTransform: "uppercase",
            textShadow: `0 0 10px ${a.color}60`,
            transition: "color 0.25s, text-shadow 0.25s",
          }}>
            Task Board
          </p>
          <p style={{ margin: 0, lineHeight: 1.1 }}>
            <span style={{ fontSize: 32, fontWeight: 800, color: "#d8d8d8", letterSpacing: "-1.5px" }}>
              {remaining}
            </span>
            <span style={{ fontSize: 18, fontWeight: 400, color: "#444444", marginLeft: 8 }}>
              remaining
            </span>
            <span style={{ fontSize: 13, fontWeight: 300, color: "#2e2e2e", marginLeft: 6 }}>
              / {total}
            </span>
          </p>
        </div>

        {/* ── Progress track (inset) ───────────────────────────────────── */}
        <div
          style={{
            height: 5,
            background: "#0e0e0e",
            boxShadow: SH.insetSm,
            borderRadius: 3,
            marginBottom: 22,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${pct}%`,
              background: `linear-gradient(to right, ${a.gradTo}, ${a.gradFrom})`,
              boxShadow: a.glow,
              borderRadius: 3,
              transition: "width 0.4s ease, box-shadow 0.25s",
            }}
          />
        </div>

        {/* ── Add input row ───────────────────────────────────────────── */}
        <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
          {/* Inset input well */}
          <div
            style={{
              flex: 1,
              background: "#0e0e0e",
              boxShadow: inputFocused
                ? `0 0.5px 0 #ffffff50, 0 2px 6px #00000090 inset, 0 0 0 1.5px ${a.color}45`
                : SH.inset,
              borderRadius: 8,
              display: "flex",
              alignItems: "center",
              padding: "0 12px",
              transition: "box-shadow 0.2s",
            }}
          >
            <input
              className="skeuo-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addTodo()}
              onFocus={() => setInputFocused(true)}
              onBlur={() => setInputFocused(false)}
              placeholder="New task…"
              style={{
                flex: 1,
                background: "transparent",
                border: "none",
                outline: "none",
                color: "#cccccc",
                fontSize: 13,
                fontWeight: 400,
                fontFamily: "inherit",
                padding: "11px 0",
              }}
            />
          </div>

          {/* Raised ADD button (accent) */}
          <button
            className="skeuo-add-btn"
            onClick={addTodo}
            style={{
              padding: "10px 16px",
              background: `linear-gradient(to bottom, ${a.gradFrom}, ${a.gradTo})`,
              boxShadow: `${SH.raisedSm}, ${a.glow}`,
              border: "none",
              borderRadius: 8,
              color: a.textOn,
              fontSize: 10,
              fontWeight: 800,
              letterSpacing: "0.14em",
              cursor: "pointer",
              fontFamily: "inherit",
              transition: "box-shadow 0.25s",
            }}
          >
            ADD
          </button>
        </div>

        {/* ── Todo list ────────────────────────────────────────────────── */}
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {todos.length === 0 && (
            <p style={{
              color: "#2e2e2e",
              fontSize: 12,
              textAlign: "center",
              padding: "36px 0",
              letterSpacing: "0.08em",
              margin: 0,
            }}>
              No tasks. Add one above.
            </p>
          )}

          {todos.map((todo) => {
            const isDeleting    = deletingIds.has(todo.id);
            const isAdding      = addingIds.has(todo.id);
            const isCheckPopping = checkPopIds.has(todo.id);
            const isRowSettling = rowSettleIds.has(todo.id);
            const isSaving      = savingIds.has(todo.id);

            const wrapperAnim = isDeleting ? "todoExit 0.38s ease forwards"
                               : isAdding  ? "todoEnter 0.28s ease forwards"
                               : "none";

            const innerAnim   = isSaving      ? "saveNudge 0.35s ease forwards"
                               : isRowSettling ? "rowSettle 0.42s ease forwards"
                               : "none";

            const checkboxAnim = isCheckPopping
              ? "checkPop 0.38s cubic-bezier(0.34,1.56,0.64,1) forwards"
              : "none";

            return (
              // Wrapper: controls height collapse on exit, slide on enter
              <div
                key={todo.id}
                style={{ overflow: "hidden", borderRadius: 10, animation: wrapperAnim }}
                onAnimationEnd={(e) => {
                  if (e.target !== e.currentTarget) return;
                  if (isDeleting) {
                    setTodos((prev) => prev.filter((t) => t.id !== todo.id));
                    removeFrom(setDeletingIds, todo.id);
                  }
                  if (isAdding) removeFrom(setAddingIds, todo.id);
                }}
              >
                {/* Raised todo row shell */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    background: "linear-gradient(to bottom, #1e1e1e, #181818)",
                    boxShadow: SH.raisedMd,
                    borderRadius: 10,
                    padding: "10px 12px",
                    animation: innerAnim,
                  }}
                  onAnimationEnd={(e) => {
                    if (e.target !== e.currentTarget) return;
                    if (isSaving)      removeFrom(setSavingIds, todo.id);
                    if (isRowSettling) removeFrom(setRowSettleIds, todo.id);
                  }}
                >
                  {/* Checkbox — inset well → raised accent when checked */}
                  <div
                    className="skeuo-check"
                    onClick={() => toggleTodo(todo.id)}
                    style={{
                      width: 20,
                      height: 20,
                      flexShrink: 0,
                      cursor: "pointer",
                      borderRadius: 5,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: todo.completed
                        ? `linear-gradient(to bottom, ${a.gradFrom}, ${a.gradTo})`
                        : "#0d0d0d",
                      boxShadow: todo.completed
                        ? `0 1px 0.5px #ffffff30 inset, 0 0.5px 1.5px #ffffff20 inset, 0 3px 5px -2px #00000080, ${a.glow}`
                        : SH.insetSm,
                      transition: "background 0.2s ease, box-shadow 0.2s ease",
                      animation: checkboxAnim,
                    }}
                    onAnimationEnd={(e) => {
                      if (e.target !== e.currentTarget) return;
                      removeFrom(setCheckPopIds, todo.id);
                    }}
                  >
                    {todo.completed && (
                      <svg width="10" height="8" viewBox="0 0 10 8" fill="none" style={{ display: "block" }}>
                        <path
                          d="M1 4L4 7L9 1"
                          stroke="#ffffff"
                          strokeWidth="1.8"
                          strokeLinecap="square"
                          strokeDasharray="12"
                          strokeDashoffset="0"
                          style={{ animation: "drawCheck 0.28s ease forwards" }}
                        />
                      </svg>
                    )}
                  </div>

                  {/* Text / Edit input */}
                  {editingId === todo.id ? (
                    // Inset edit well
                    <div style={{
                      flex: 1,
                      background: "#0d0d0d",
                      boxShadow: `0 0.5px 0 #ffffff40, 0 2px 4px #00000085 inset, 0 0 0 1.5px ${a.color}45`,
                      borderRadius: 5,
                      display: "flex",
                      alignItems: "center",
                      padding: "0 8px",
                    }}>
                      <input
                        className="skeuo-input"
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") saveEdit(todo.id);
                          if (e.key === "Escape") setEditingId(null);
                        }}
                        autoFocus
                        style={{
                          flex: 1,
                          background: "transparent",
                          border: "none",
                          outline: "none",
                          color: "#cccccc",
                          fontSize: 13,
                          fontWeight: 400,
                          fontFamily: "inherit",
                          padding: "6px 0",
                          transformOrigin: "left center",
                          animation: "editIn 0.2s ease forwards",
                        }}
                      />
                    </div>
                  ) : (
                    // Text with animated strikethrough
                    <span style={{
                      flex: 1,
                      position: "relative",
                      display: "flex",
                      alignItems: "center",
                      overflow: "hidden",
                    }}>
                      <span style={{
                        fontSize: 13,
                        fontWeight: 400,
                        color: todo.completed ? "#2e2e2e" : "#909090",
                        letterSpacing: "0.01em",
                        transition: "color 0.3s ease",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}>
                        {todo.text}
                      </span>
                      {/* Animated strikethrough */}
                      <span style={{
                        position: "absolute",
                        top: "50%",
                        left: 0,
                        height: 1,
                        background: "#333333",
                        width: todo.completed ? "100%" : "0%",
                        transition: "width 0.38s ease",
                        pointerEvents: "none",
                      }} />
                    </span>
                  )}

                  {/* Action buttons */}
                  <div style={{ display: "flex", gap: 5, flexShrink: 0 }}>
                    {editingId === todo.id ? (
                      <>
                        {/* SAVE — accent raised */}
                        <button
                          className="skeuo-save-btn"
                          onClick={() => saveEdit(todo.id)}
                          style={{
                            padding: "4px 11px",
                            background: `linear-gradient(to bottom, ${a.gradFrom}, ${a.gradTo})`,
                            boxShadow: `${SH.raisedSm}, ${a.glow}`,
                            border: "none",
                            borderRadius: 5,
                            color: a.textOn,
                            fontSize: 9,
                            fontWeight: 800,
                            letterSpacing: "0.1em",
                            cursor: "pointer",
                            fontFamily: "inherit",
                          }}
                        >
                          SAVE
                        </button>
                        {/* CANCEL — neutral raised */}
                        <button
                          className="skeuo-cancel-btn"
                          onClick={() => setEditingId(null)}
                          style={{
                            padding: "4px 9px",
                            background: "linear-gradient(to bottom, #202020, #191919)",
                            boxShadow: SH.raisedSm,
                            border: "none",
                            borderRadius: 5,
                            color: "#484848",
                            fontSize: 10,
                            fontWeight: 700,
                            cursor: "pointer",
                            fontFamily: "inherit",
                          }}
                        >
                          ✕
                        </button>
                      </>
                    ) : (
                      <>
                        {/* EDIT — neutral raised */}
                        <button
                          className="skeuo-edit-btn"
                          onClick={() => startEdit(todo)}
                          style={{
                            padding: "4px 11px",
                            background: "linear-gradient(to bottom, #202020, #191919)",
                            boxShadow: SH.raisedSm,
                            border: "none",
                            borderRadius: 5,
                            color: "#555555",
                            fontSize: 9,
                            fontWeight: 700,
                            letterSpacing: "0.08em",
                            cursor: "pointer",
                            fontFamily: "inherit",
                          }}
                        >
                          EDIT
                        </button>
                        {/* DEL — warm-tinted raised */}
                        <button
                          className="skeuo-del-btn"
                          onClick={() => deleteTodo(todo.id)}
                          style={{
                            padding: "4px 11px",
                            background: "linear-gradient(to bottom, #201616, #171010)",
                            boxShadow: [
                              "0 0.5px 0.5px #ffffff10 inset",
                              "0 1px 0.5px #ffffff14 inset",
                              "0 2px 4px -2px #00000070",
                            ].join(", "),
                            border: "none",
                            borderRadius: 5,
                            color: "#7a3333",
                            fontSize: 9,
                            fontWeight: 700,
                            letterSpacing: "0.08em",
                            cursor: "pointer",
                            fontFamily: "inherit",
                          }}
                        >
                          DEL
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ── Clear completed ───────────────────────────────────────────── */}
        {todos.some((t) => t.completed) && (
          <button
            onClick={clearCompleted}
            style={{
              marginTop: 18,
              background: "none",
              border: "none",
              color: "#2e2e2e",
              fontSize: 9,
              fontWeight: 700,
              letterSpacing: "0.15em",
              cursor: "pointer",
              padding: 0,
              textTransform: "uppercase",
              textDecoration: "underline",
              fontFamily: "inherit",
            }}
          >
            Clear completed
          </button>
        )}
      </div>
    </div>
  );
}
