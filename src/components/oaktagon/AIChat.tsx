import { Send, Sparkles } from "lucide-react";

const messages = [
  {
    role: "user" as const,
    text: "How many units of Product A are left?",
  },
  {
    role: "assistant" as const,
    text: "47 units. Last updated 3 hours ago.",
    meta: "queried inventory.db · products WHERE name = 'Product A'",
  },
];

export function AIChat() {
  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 space-y-3 px-3 py-3">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[85%] rounded-md border px-3 py-2 text-[13px] leading-snug ${
                m.role === "user"
                  ? "border-border-strong bg-surface-3 text-foreground"
                  : "border-primary/30 bg-primary/10 text-foreground"
              }`}
            >
              {m.role === "assistant" && (
                <div className="mb-1 flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-primary">
                  <Sparkles className="h-3 w-3" /> Oaktagon
                </div>
              )}
              <p>{m.text}</p>
              {m.meta && (
                <p className="mt-1.5 font-mono text-[10px] text-muted-foreground">{m.meta}</p>
              )}
            </div>
          </div>
        ))}
      </div>
      <div className="border-t border-border bg-surface-2 p-2">
        <div className="flex items-center gap-2 rounded-md border border-border-strong bg-background px-2.5 py-1.5">
          <input
            disabled
            placeholder="Ask Oaktagon about your data…"
            className="flex-1 bg-transparent text-[12px] text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <button
            disabled
            className="flex h-6 w-6 items-center justify-center rounded-sm bg-primary text-primary-foreground"
          >
            <Send className="h-3 w-3" />
          </button>
        </div>
      </div>
    </div>
  );
}
