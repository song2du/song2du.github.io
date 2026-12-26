// Shape of a demo file in `src/content/demos/<id>.json`.
// Embed one in any MDX page with `<AgentDemo id="<id>" />`.

export type Effort = "low" | "medium" | "high" | "xhigh" | "max";

export type Participant = {
  id: string;
  name: string;
  role?: string; // short label under the name, e.g. "Buyer agent"
};

export type ReplayTurn = {
  speaker: string; // participant id
  text: string;
  // The agent's private reasoning for this turn, revealed with "Show reasoning".
  thought?: string;
  // Small labels under the message, e.g. { "Offer": "₩140,000" }.
  annotations?: Record<string, string | number>;
};

export type LiveConfig = {
  agent: string; // participant id the model plays
  human: string; // participant id the visitor plays
  systemPrompt: string;
  humanBrief?: string; // instructions shown to the visitor before they start
  opening?: string; // fixed first message from the agent (costs nothing)
  model?: string; // defaults to DEFAULT_MODEL
  effort?: Effort; // defaults to DEFAULT_EFFORT
};

export type DemoScenario = {
  title: string;
  description?: string;
  // Shown above the replay, e.g. where the log came from.
  source?: string;
  participants: Participant[];
  replay: ReplayTurn[];
  live?: LiveConfig;
};

export const DEFAULT_MODEL = "claude-opus-5-5";
export const DEFAULT_EFFORT: Effort = "medium";

// --- A demo shown as app screens -------------------------------------------
// `src/content/demos/<id>.json` with a `screens` array, embedded with `<PhoneDemo id="<id>" />`.
// The visitor steps through the screens with each screen's button.

type PhoneScreenBase = {
  step: string; // caption above the phone, e.g. "1. Open the trade"
  title: string; // the screen's top bar
  action?: string; // label of the button at the bottom, which goes to the next screen
};

export type PhoneScreen = PhoneScreenBase &
  (
    | { kind: "listing"; item: string; price: string; seller: string; sellerNote: string; photoAlt: string }
    | {
        kind: "settings";
        // `photoAlt` puts a small product drawing next to the summary; it is the drawing's label.
        summary: { title: string; text: string; photoAlt?: string };
        fields: { label: string; value: string; help: string; locked?: boolean }[];
        note: string;
      }
    | { kind: "status"; rows: { title: string; text: string }[]; note: string }
    | {
        kind: "chat";
        notice: string;
        thoughtLabel?: string; // heading of a thought box, e.g. "My agent's reasoning"
        // "out" is the visitor's own agent (right side), "in" is the other side's.
        // `thought` is that agent's private reasoning, shown above its message.
        // `check` is a note with a check mark under the message, e.g. "Checker passed".
        // `rejected` is shown above the thought: a reply the checker sent back before this one.
        messages: {
          side: "in" | "out";
          name: string;
          text: string;
          thought?: string;
          chip?: string;
          check?: string;
          rejected?: { label: string; text: string };
        }[];
      }
    | { kind: "result"; headline: string; amount: string; delta: string; rows: { label: string; value: string }[] }
  );

export type PhoneDemoData = {
  title: string;
  description?: string;
  // Shown under the title, e.g. where the conversation came from.
  source?: string;
  screens: PhoneScreen[];
};
