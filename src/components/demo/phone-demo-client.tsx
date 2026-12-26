"use client";

import { useEffect, useRef, useState } from "react";
import type { PhoneDemoData, PhoneScreen } from "@/lib/demo-types";
import { NextIcon, PrevIcon, RestartIcon } from "./icons";

type Screen<K extends PhoneScreen["kind"]> = Extract<PhoneScreen, { kind: K }>;

export function PhoneDemoClient({ demo }: { demo: PhoneDemoData }) {
  const { screens } = demo;
  const [index, setIndex] = useState(0);
  // A chat screen shows its button only after its last message has appeared.
  const [ready, setReady] = useState(true);
  const screen = screens[index];
  const last = index === screens.length - 1;

  function go(next: number) {
    const target = Math.min(screens.length - 1, Math.max(0, next));
    setReady(screens[target].kind !== "chat");
    setIndex(target);
  }

  // The last screen's button goes back to the conversation, if there is one.
  function act() {
    if (!last) return go(index + 1);
    const chat = screens.findIndex((s) => s.kind === "chat");
    go(chat === -1 ? 0 : chat);
  }

  return (
    <section className="not-prose my-8 overflow-hidden rounded-xl border border-line bg-bg">
      <header className="border-b border-line px-4 py-4 sm:px-5">
        <p className="text-xs font-medium tracking-wide text-accent uppercase">Interactive demo</p>
        <h3 className="mt-0.5 font-semibold">{demo.title}</h3>
        {demo.description && <p className="mt-1 text-sm leading-6 text-muted">{demo.description}</p>}
        {demo.source && <p className="mt-2 text-xs leading-5 text-faint">{demo.source}</p>}
      </header>

      <div className="bg-surface px-4 pt-5 pb-3 sm:px-5">
        <p aria-live="polite" className="mb-3 text-center text-sm font-medium text-muted">
          {screen.step}
        </p>

        <div className="mx-auto flex h-[40rem] w-full max-w-[20rem] flex-col overflow-hidden rounded-[1.75rem] border border-line bg-bg">
          <div className="flex h-13 shrink-0 items-center gap-1 border-b border-line px-2">
            <button
              type="button"
              aria-label="Previous step"
              onClick={() => go(index - 1)}
              disabled={index === 0}
              className="grid size-8 place-items-center rounded-md transition-colors hover:bg-surface disabled:opacity-30"
            >
              <ChevronIcon />
            </button>
            <p className="font-bold">{screen.title}</p>
          </div>

          <ScreenBody key={index} screen={screen} onReady={() => setReady(true)} />

          {screen.action && ready && (
            <div className="shrink-0 px-5 pt-3 pb-5">
              <button
                type="button"
                onClick={act}
                className="h-12 w-full rounded-xl bg-fg text-[0.94rem] font-medium text-bg transition-opacity hover:opacity-85"
              >
                {screen.action}
              </button>
            </div>
          )}
        </div>

        <div className="mt-3 flex items-center justify-center gap-1">
          <StepButton label="Restart" onClick={() => go(0)} disabled={index === 0}>
            <RestartIcon />
          </StepButton>
          <StepButton label="Previous step" onClick={() => go(index - 1)} disabled={index === 0}>
            <PrevIcon />
          </StepButton>
          <span className="w-12 text-center text-xs tabular-nums text-muted">
            {index + 1} / {screens.length}
          </span>
          <StepButton label="Next step" onClick={() => go(index + 1)} disabled={last}>
            <NextIcon />
          </StepButton>
        </div>
      </div>
    </section>
  );
}

function ScreenBody({ screen, onReady }: { screen: PhoneScreen; onReady: () => void }) {
  switch (screen.kind) {
    case "listing":
      return <Listing screen={screen} />;
    case "settings":
      return <Settings screen={screen} />;
    case "status":
      return <Status screen={screen} />;
    case "chat":
      return <Chat screen={screen} onReady={onReady} />;
    case "result":
      return <Result screen={screen} />;
  }
}

function Listing({ screen }: { screen: Screen<"listing"> }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-5">
      <div className="grid h-48 shrink-0 place-items-center rounded-xl bg-surface">
        <ProductGraphic label={screen.photoAlt} />
      </div>
      <div>
        <p className="text-[1.06rem] font-medium">{screen.item}</p>
        <p className="text-2xl leading-9 font-bold">{screen.price}</p>
      </div>
      <hr className="border-line" />
      <div className="flex items-center gap-2.5">
        <span className="size-9 shrink-0 rounded-full border border-line bg-surface" />
        <div>
          <p className="text-sm font-medium">{screen.seller}</p>
          <p className="text-xs text-muted">{screen.sellerNote}</p>
        </div>
      </div>
    </div>
  );
}

function Settings({ screen }: { screen: Screen<"settings"> }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-5">
      <div className="flex items-center gap-3 rounded-xl bg-surface px-3.5 py-3">
        {screen.summary.photoAlt && (
          <span className="grid size-14 shrink-0 place-items-center rounded-lg bg-bg">
            <ProductGraphic label={screen.summary.photoAlt} height={46} />
          </span>
        )}
        <div>
          <p className="text-sm font-medium">{screen.summary.title}</p>
          <p className="text-[0.81rem] text-muted">{screen.summary.text}</p>
        </div>
      </div>
      {screen.fields.map((field) => (
        <div key={field.label}>
          <p className="text-[0.81rem] text-muted">{field.label}</p>
          <p className="mt-1.5 flex h-12 items-center rounded-[0.625rem] border border-line px-3.5 font-medium">
            {field.value}
          </p>
          <p className="mt-1.5 flex items-center gap-1 text-xs text-faint">
            {field.locked && <LockIcon />}
            {field.help}
          </p>
        </div>
      ))}
      <p className="text-[0.81rem] leading-5 text-muted">{screen.note}</p>
    </div>
  );
}

function Status({ screen }: { screen: Screen<"status"> }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-5">
      <div className="flex flex-col gap-4 rounded-xl border border-line px-3.5 py-4">
        {screen.rows.map((row) => (
          <div key={row.title} className="flex gap-2.5">
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent-soft text-accent">
              <CheckIcon size={14} />
            </span>
            <div>
              <p className="text-sm font-medium">{row.title}</p>
              <p className="text-xs text-muted">{row.text}</p>
            </div>
          </div>
        ))}
      </div>
      <p className="text-[0.81rem] leading-5 text-muted">{screen.note}</p>
    </div>
  );
}

// Messages appear one at a time, the way they would while the agents talk.
function Chat({ screen, onReady }: { screen: Screen<"chat">; onReady: () => void }) {
  const { messages } = screen;
  const [shown, setShown] = useState(1);
  const listRef = useRef<HTMLDivElement>(null);
  const done = shown >= messages.length;

  useEffect(() => {
    if (done) return onReady();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const current = messages[shown - 1];
    const length = current.text.length + (current.thought?.length ?? 0) + (current.rejected?.text.length ?? 0);
    const delay = reduce ? 0 : Math.min(4000, 700 + length * 20);
    const timer = setTimeout(() => setShown((n) => n + 1), delay);
    return () => clearTimeout(timer);
  }, [done, shown, messages, onReady]);

  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTo({ top: list.scrollHeight });
  }, [shown, done]);

  return (
    <div ref={listRef} aria-live="polite" className="flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto p-4 [scrollbar-width:none]">
      <p className="text-center text-[0.7rem] text-faint">{screen.notice}</p>
      {messages.slice(0, shown).map((message, i) => {
        const out = message.side === "out";
        return (
          <div key={i} className={`flex flex-col gap-1 ${out ? "items-end" : "items-start"}`}>
            <p className="px-0.5 text-[0.7rem] font-medium text-muted">{message.name}</p>
            {message.rejected && (
              <div className="max-w-[15rem] rounded-xl bg-danger/10 px-3 py-2 text-xs leading-5 text-muted">
                <p className="mb-0.5 flex items-center gap-1 font-medium text-danger">
                  <WarningIcon />
                  {message.rejected.label}
                </p>
                {message.rejected.text}
              </div>
            )}
            {message.thought && (
              <div className="max-w-[15rem] rounded-xl border border-dashed border-line px-3 py-2 text-xs leading-5 text-muted">
                {screen.thoughtLabel && (
                  <p className="mb-0.5 flex items-center gap-1 font-medium text-faint">
                    <LockIcon />
                    {screen.thoughtLabel}
                  </p>
                )}
                {message.thought}
              </div>
            )}
            <p
              className={`max-w-[15rem] rounded-2xl px-3.5 py-2 text-sm leading-[1.5] ${
                out ? "bg-accent-soft" : "bg-surface"
              }`}
            >
              {message.text}
            </p>
            {(message.chip || message.check) && (
              <div className="flex items-center gap-1.5 text-[0.7rem] font-medium">
                {message.chip && (
                  <span className="rounded-full border border-line px-2 py-0.5 text-muted">{message.chip}</span>
                )}
                {message.check && (
                  <span className="flex items-center gap-0.5 text-accent">
                    <CheckIcon size={11} />
                    {message.check}
                  </span>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function Result({ screen }: { screen: Screen<"result"> }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center overflow-y-auto px-5 pt-9 pb-5 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-accent-soft text-accent">
        <CheckIcon size={28} />
      </span>
      <p className="mt-4 text-[0.94rem] font-medium text-muted">{screen.headline}</p>
      <p className="mt-1 text-[2rem] leading-[1.35] font-bold">{screen.amount}</p>
      <p className="mt-1 text-sm font-medium text-accent">{screen.delta}</p>
      <dl className="mt-6 flex w-full flex-col gap-2.5 rounded-xl bg-surface p-3.5 text-sm">
        {screen.rows.map((row) => (
          <div key={row.label} className="flex justify-between gap-3">
            <dt className="text-muted">{row.label}</dt>
            <dd className="font-medium tabular-nums">{row.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

// A stand-in for the product photo: the back of a phone, drawn in the page's own colors.
function ProductGraphic({ label, height = 150 }: { label: string; height?: number }) {
  return (
    <svg role="img" aria-label={label} width={height * 0.64} height={height} viewBox="0 0 96 150" fill="none">
      <ellipse cx="48" cy="143" rx="34" ry="4" fill="var(--line)" />
      <rect x="14" y="6" width="68" height="132" rx="14" fill="var(--bg)" stroke="var(--faint)" strokeWidth="2" />
      <rect x="21" y="13" width="30" height="30" rx="9" fill="var(--surface)" stroke="var(--faint)" strokeWidth="1.5" />
      <circle cx="30.5" cy="22.5" r="5" fill="var(--bg)" stroke="var(--muted)" strokeWidth="1.5" />
      <circle cx="41.5" cy="33.5" r="5" fill="var(--bg)" stroke="var(--muted)" strokeWidth="1.5" />
      <circle cx="42" cy="21" r="1.8" fill="var(--faint)" />
    </svg>
  );
}

function StepButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="grid size-8 place-items-center rounded-md text-muted transition-colors hover:bg-bg hover:text-fg disabled:opacity-30"
    >
      {children}
    </button>
  );
}

function StrokeIcon({ size, children }: { size: number; children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const ChevronIcon = () => (
  <StrokeIcon size={22}>
    <path d="m15 18-6-6 6-6" />
  </StrokeIcon>
);

const CheckIcon = ({ size }: { size: number }) => (
  <StrokeIcon size={size}>
    <path d="M20 6 9 17l-5-5" />
  </StrokeIcon>
);

const WarningIcon = () => (
  <StrokeIcon size={12}>
    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
    <path d="M12 9v4" />
    <path d="M12 17h.01" />
  </StrokeIcon>
);

const LockIcon = () => (
  <StrokeIcon size={12}>
    <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </StrokeIcon>
);
