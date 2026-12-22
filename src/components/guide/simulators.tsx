"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import { cn, fill } from "@/lib/utils";
import { Inline } from "./inline";
import { useGuideText } from "./text";

/* ---- Shared pieces ---- */

type FrameText = {
  title: string;
  about: string[];
  words?: string[][];
  code?: unknown;
  steps?: string[];
  lesson?: string;
};

/**
 * Every simulator tells its story in the same order: the scene, what each word
 * means, what to try, the controls and what to take away.
 */
function Frame({
  text: t,
  level = "h3",
  children,
}: {
  text: FrameText;
  /** Heading of the title: it sits inside a lesson except on the imports page. */
  level?: "h2" | "h3";
  children: ReactNode;
}) {
  const guide = useGuideText();
  const id = useId();
  const Title = level;
  const Part = level === "h2" ? "h3" : "h4";
  return (
    <section
      aria-labelledby={id}
      className="guide-prose rounded-2xl border border-line-strong bg-surface/60 p-5 sm:p-8"
    >
      <p className="font-mono text-[0.6875rem] uppercase tracking-[0.14em] !text-accent">{guide.sim.label}</p>
      <Title id={id} className="mt-3 !text-[clamp(1.5rem,1.2rem+1.4vw,2.25rem)]">
        {t.title}
      </Title>
      <div className="guide-flow mt-4">
        {t.about.map((paragraph) => (
          <p key={paragraph}>
            <Inline text={paragraph} />
          </p>
        ))}
      </div>
      {t.words && (
        <>
          <Part className="mt-8 !text-[1.1em]">{guide.sim.words}</Part>
          <dl className="guide-terms mt-2">
            {t.words.map(([term, meaning]) => (
              <div key={term}>
                <dt><Inline text={term} /></dt>
                <dd><Inline text={meaning} /></dd>
              </div>
            ))}
          </dl>
        </>
      )}
      {typeof t.code === "string" && (
        <>
          <Part className="mt-8 !text-[1.1em]">{guide.sim.codeTitle}</Part>
          <Snippet code={t.code} />
        </>
      )}
      {t.steps && (
        <>
          <Part className="mt-8 !text-[1.1em]">{guide.sim.how}</Part>
          <ol className="mt-3">
            {t.steps.map((step) => (
              <li key={step}>
                <Inline text={step} />
              </li>
            ))}
          </ol>
        </>
      )}
      <div className="mt-8">{children}</div>
      {t.lesson && (
        <div className="mt-8 border-t border-line pt-6">
          <Part className="!text-[1.1em]">{guide.sim.lesson}</Part>
          <p className="mt-2">
            <Inline text={t.lesson} />
          </p>
        </div>
      )}
    </section>
  );
}

function Snippet({ code }: { code: string }) {
  const label = useGuideText().codeLabel;
  return (
    <div className="guide-code mt-3">
      <pre tabIndex={0} role="region" aria-label={label}>
        <code>{code}</code>
      </pre>
    </div>
  );
}

function Button({
  children,
  pressed,
  className,
  ...props
}: React.ComponentProps<"button"> & { pressed?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      className={cn(
        "min-h-11 rounded-full border px-4 text-sm font-medium transition-colors disabled:cursor-default disabled:opacity-40",
        pressed
          ? "border-accent-strong bg-accent-strong text-white"
          : "border-line-strong text-fg enabled:hover:border-accent",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

/** An amount written as each language does: "€2" or "2 €". */
function Price({ amount }: { amount: number | string }) {
  return fill(useGuideText().price, { n: amount });
}

function Row({ label, children }: { label?: string; children: ReactNode }) {
  return (
    <div role={label ? "group" : undefined} aria-label={label} className="flex flex-wrap items-center gap-2">
      {label && <span aria-hidden="true" className="mr-1 w-full text-sm text-muted sm:w-auto">{label}</span>}
      {children}
    </div>
  );
}

function Say({ children }: { children: ReactNode }) {
  return (
    <p aria-live="polite" className="mt-6 min-h-14 border-l-2 border-accent pl-4 font-medium !text-fg">
      {children}
    </p>
  );
}

function Phone({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-80 w-full max-w-72 flex-col rounded-[2.25rem] border-4 border-surface-2 bg-bg p-5 pt-8 text-sm outline outline-line-strong">
      {title && <p className="mb-3 text-2xl font-semibold tracking-tight !text-fg">{title}</p>}
      {children}
    </div>
  );
}

function Message({ lines, children }: { lines: string[]; children?: ReactNode }) {
  return (
    <div className="m-auto text-center">
      <p className="font-medium !text-fg">{lines[0]}</p>
      <p>{lines[1]}</p>
      {children}
    </div>
  );
}

const panel = "rounded-xl border bg-bg p-5";
const figure = "block text-4xl font-semibold tracking-tight text-fg";
const split = "grid items-center gap-8 md:grid-cols-[18rem_minmax(0,1fr)]";

/* ---- Module 1: value and reference ---- */

function ValueSimulator() {
  const { value: t } = useGuideText().sim;
  const reset = useGuideText().sim.reset;
  const [kind, setKind] = useState<"struct" | "class">("struct");
  const [values, setValues] = useState({ a: "10", b: "10" });
  const [last, setLast] = useState<"a" | "b">();

  function start(next = kind) {
    setKind(next);
    setValues({ a: "10", b: "10" });
    setLast(undefined);
  }
  function change(name: "a" | "b", raw: string) {
    const clean = raw === "" ? "" : String(Math.min(9999, Math.max(0, Math.round(Number(raw)) || 0)));
    setValues(kind === "class" ? { a: clean, b: clean } : { ...values, [name]: clean });
    setLast(name);
  }

  const other = last === "a" ? "b" : "a";
  const code = [
    `${kind === "class" ? "final class" : "struct"} Expense {`,
    "    var amount = 10",
    "}",
    "",
    "var a = Expense()",
    "var b = a",
    ...(last ? [`${last}.amount = ${values[last] || 0}`] : []),
    "",
    `print(a.amount, b.amount)   // ${values.a || 0}, ${values.b || 0}`,
  ].join("\n");

  return (
    <Frame text={t}>
      <Row label={t.kind}>
        <Button pressed={kind === "struct"} onClick={() => start("struct")}>struct</Button>
        <Button pressed={kind === "class"} onClick={() => start("class")}>class</Button>
      </Row>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {(["a", "b"] as const).map((name) => (
          <div key={name} className={cn(panel, last && (kind === "class" || last === name) ? "border-accent" : "border-line")}>
            <label htmlFor={`amount-${name}`} className="text-sm font-medium text-fg">
              {fill(t.amount, { name })}
            </label>
            <div className="mt-3 grid grid-cols-[2.75rem_minmax(0,1fr)_2.75rem] items-center gap-2">
              <Button aria-label={fill(t.less, { name })} className="!px-0" onClick={() => change(name, String(Number(values[name]) - 10))}>−</Button>
              <input
                id={`amount-${name}`}
                type="number"
                inputMode="numeric"
                min={0}
                max={9999}
                value={values[name]}
                onChange={(event) => change(name, event.target.value)}
                onBlur={() => values[name] === "" && change(name, "0")}
                className="h-14 w-full rounded-lg border border-line-strong bg-surface text-center text-3xl font-semibold text-fg [appearance:textfield] [&::-webkit-inner-spin-button]:hidden"
              />
              <Button aria-label={fill(t.more, { name })} className="!px-0" onClick={() => change(name, String(Number(values[name]) + 10))}>+</Button>
            </div>
          </div>
        ))}
      </div>
      <Snippet code={code} />
      <Say>{!last ? t.idle : fill(kind === "struct" ? t.copy : t.shared, { a: last, b: other })}</Say>
      <div className="mt-4">
        <Button onClick={() => start()}>{reset}</Button>
      </div>
    </Frame>
  );
}

/* ---- Module 2: derived state ---- */

const poolData = [
  { amount: 2, food: true },
  { amount: 3, food: false },
  { amount: 24, food: true },
  { amount: 9, food: false },
];

function StateSimulator() {
  const { state: t } = useGuideText().sim;
  const [items, setItems] = useState([
    { id: 0, title: t.seed[0], amount: 2, food: true },
    { id: 1, title: t.seed[1], amount: 4, food: false },
    { id: 2, title: t.seed[2], amount: 31, food: true },
  ]);
  const [nextId, setNextId] = useState(3);
  const [filter, setFilter] = useState(false);
  const [say, setSay] = useState(t.idle);

  const visible = items.filter((item) => !filter || item.food);
  const total = visible.reduce((sum, item) => sum + item.amount, 0);

  function add() {
    const at = (nextId - 3) % poolData.length;
    setItems([...items, { id: nextId, title: t.pool[at], ...poolData[at] }]);
    setNextId(nextId + 1);
    setSay(t.changedItems);
  }

  return (
    <Frame text={t}>
      <div className={split}>
        <Phone title={t.screen}>
          <ul className="!list-none !pl-0">
            {visible.map((item) => (
              <li key={item.id} className="!mt-0 flex min-h-12 items-center justify-between gap-2 border-b border-line text-fg">
                <span>{item.title}</span>
                <span className="whitespace-nowrap">
                  <Price amount={item.amount} />
                  <button
                    type="button"
                    onClick={() => {
                      setItems(items.filter((other) => other.id !== item.id));
                      setSay(t.changedItems);
                    }}
                    className="ml-2 min-h-11 px-1 text-(--guide-bad)"
                  >
                    {t.remove}
                    <span className="sr-only"> {item.title}</span>
                  </button>
                </span>
              </li>
            ))}
          </ul>
          {visible.length === 0 && <p>{t.empty}</p>}
          <p className="mt-auto pt-4 text-base font-semibold !text-fg">{fill(t.total, { n: total })}</p>
        </Phone>
        <div>
          <Row>
            <Button disabled={items.length > 4} onClick={add}>{t.add}</Button>
            <Button
              pressed={filter}
              onClick={() => {
                setFilter(!filter);
                setSay(t.changedFilter);
              }}
            >
              {t.filter}
            </Button>
          </Row>
          <Say>{say}</Say>
        </div>
      </div>
    </Frame>
  );
}

/* ---- Module 3: loading phases ---- */

type Answer = "ok" | "none" | "error" | "offline";

function NetworkSimulator() {
  const sim = useGuideText().sim;
  const t = sim.network;
  const [answer, setAnswer] = useState<Answer>("ok");
  const [phase, setPhase] = useState<"loading" | "done" | "left">("done");
  const [request, setRequest] = useState(0);

  useEffect(() => {
    if (phase !== "loading") return;
    const timer = setTimeout(() => setPhase("done"), 2200);
    return () => clearTimeout(timer);
  }, [phase, request]);

  function ask(next: Answer) {
    setAnswer(next);
    setPhase("loading");
    setRequest((value) => value + 1);
  }

  const say = phase === "loading" ? t.says.loading : phase === "left" ? t.says.left : t.says[answer];
  const answers: [Answer, string][] = [
    ["ok", t.ok],
    ["none", t.none],
    ["error", t.error],
    ["offline", t.offline],
  ];
  const failed = answer === "error" || answer === "offline";

  return (
    <Frame text={t}>
      <div className={split}>
        <Phone title={phase === "left" ? undefined : sim.state.screen}>
          {phase === "loading" && <Message lines={t.loading} />}
          {phase === "left" && <Message lines={t.leftScreen} />}
          {phase === "done" && answer === "ok" && (
            <ul className="!list-none !pl-0">
              {[2, 4, 31].map((amount, i) => (
                <li key={amount} className="!mt-0 flex min-h-12 items-center justify-between border-b border-line text-fg">
                  <span>{sim.state.seed[i]}</span>
                  <span><Price amount={amount} /></span>
                </li>
              ))}
            </ul>
          )}
          {phase === "done" && answer === "none" && <Message lines={t.emptyScreen} />}
          {phase === "done" && failed && (
            <Message lines={answer === "error" ? t.errorScreen : t.offlineScreen}>
              <Button className="mt-4" onClick={() => ask("ok")}>{t.retry}</Button>
            </Message>
          )}
        </Phone>
        <div>
          <Row>
            {answers.map(([value, label]) => (
              <Button key={value} pressed={answer === value} onClick={() => ask(value)}>{label}</Button>
            ))}
            <Button disabled={phase !== "loading"} onClick={() => setPhase("left")}>{t.leave}</Button>
          </Row>
          <Say>{say}</Say>
        </div>
      </div>
    </Frame>
  );
}

/* ---- Module 4: reference counting ---- */

function MemorySimulator() {
  const sim = useGuideText().sim;
  const t = sim.memory;
  const [back, setBack] = useState<"strong" | "weak">("strong");
  const [held, setHeld] = useState({ owner: true, card: true });

  const cycle = back === "strong";
  const ownerAlive = held.owner || (cycle && (held.card || (!held.owner && !held.card)));
  const cardAlive = held.card || ownerAlive;
  const ownerCount = Number(held.owner) + Number(cycle && cardAlive);
  const cardCount = Number(held.card) + Number(ownerAlive);
  const leak = !held.owner && !held.card && ownerAlive;

  function start(next = back) {
    setBack(next);
    setHeld({ owner: true, card: true });
  }

  const say = leak
    ? t.leak
    : !held.owner && !held.card
      ? t.clean
      : held.owner && held.card
        ? t.idle
        : !ownerAlive
          ? t.ownerFreed
          : held.card
            ? t.ownerGone
            : t.cardGone;

  const holder = (by: false | string) => (by ? [by] : []);
  const objects = [
    {
      name: "Owner",
      alive: ownerAlive,
      count: ownerCount,
      heldBy: [
        ...holder(held.owner && fill(t.variable, { name: "owner" })),
        ...holder(cycle && cardAlive && fill(t.object, { name: "Card" })),
      ],
    },
    {
      name: "Card",
      alive: cardAlive,
      count: cardCount,
      heldBy: [
        ...holder(held.card && fill(t.variable, { name: "card" })),
        ...holder(ownerAlive && fill(t.object, { name: "Owner" })),
      ],
    },
  ];
  const code = [
    "final class Owner { var card: Card? }",
    `final class Card  { ${cycle ? "" : "weak "}var owner: Owner? }`,
    "",
    "var owner: Owner? = Owner()",
    "var card: Card? = Card()",
    `owner?.card = card    // ${t.code.link}`,
    `card?.owner = owner   // ${cycle ? t.code.strong : t.code.weak}`,
    ...(held.owner && held.card ? [] : [""]),
    ...(held.owner ? [] : ["owner = nil"]),
    ...(held.card ? [] : ["card = nil"]),
  ].join("\n");

  return (
    <Frame text={t}>
      <Row label={t.kind}>
        <Button pressed={cycle} onClick={() => start("strong")}>{t.strong}</Button>
        <Button pressed={!cycle} onClick={() => start("weak")}>weak</Button>
      </Row>
      <div className="mt-5 grid grid-cols-2 gap-4">
        {objects.map((object) => (
          <div
            key={object.name}
            className={cn(panel, leak ? "border-(--guide-bad)" : object.alive ? "border-line-strong" : "border-dashed border-line")}
          >
            <span className="block font-mono text-sm text-muted">{object.name}</span>
            <span className={figure}>{object.alive ? object.count : 0}</span>
            <span className="block text-sm text-muted">
              {!object.alive ? t.freed : object.count === 1 ? t.one : t.many}
            </span>
            <span className="mt-4 block text-sm text-muted">{t.heldBy}</span>
            <ul className="mt-1 !text-sm">
              {(object.heldBy.length ? object.heldBy : [t.nobody]).map((by) => (
                <li key={by} className="!mt-0 text-fg">{by}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <Snippet code={code} />
      <Say>{say}</Say>
      <div className="mt-4">
        <Row>
          <Button disabled={!held.owner} onClick={() => setHeld({ ...held, owner: false })}>owner = nil</Button>
          <Button disabled={!held.card} onClick={() => setHeld({ ...held, card: false })}>card = nil</Button>
          <Button onClick={() => start()}>{sim.reset}</Button>
        </Row>
      </div>
    </Frame>
  );
}

/* ---- Phase 2: UIKit life cycle ---- */

type Move = "start" | "open" | "back" | "background" | "foreground";

const calls: Record<Move, ["list" | "detail" | "scene", string][]> = {
  start: [["list", "viewDidLoad"], ["list", "viewWillAppear"], ["list", "viewIsAppearing"], ["list", "viewDidAppear"]],
  open: [["detail", "viewDidLoad"], ["list", "viewWillDisappear"], ["detail", "viewWillAppear"], ["detail", "viewIsAppearing"], ["list", "viewDidDisappear"], ["detail", "viewDidAppear"]],
  back: [["detail", "viewWillDisappear"], ["list", "viewWillAppear"], ["list", "viewIsAppearing"], ["detail", "viewDidDisappear"], ["list", "viewDidAppear"], ["detail", "deinit"]],
  background: [["scene", "sceneWillResignActive"], ["scene", "sceneDidEnterBackground"]],
  foreground: [["scene", "sceneWillEnterForeground"], ["scene", "sceneDidBecomeActive"]],
};

function LifecycleSimulator() {
  const t = useGuideText().sim.lifecycle;
  const [move, setMove] = useState<Move>("start");
  const [detail, setDetail] = useState(false);
  const away = move === "background";

  function go(next: Move) {
    setMove(next);
    if (next === "open") setDetail(true);
    if (next === "back") setDetail(false);
  }

  return (
    <Frame text={t}>
      <div className={split}>
        <Phone title={away ? undefined : detail ? t.detail : t.screen}>
          {away ? (
            <Message lines={t.home} />
          ) : detail ? (
            <p className="!text-fg">{t.item} · <Price amount={2} /></p>
          ) : (
            <ul className="!list-none !pl-0">
              {[[t.item, 2], [t.other, 3]].map(([name, amount]) => (
                <li key={name} className="!mt-0 flex min-h-12 items-center justify-between border-b border-line text-fg">
                  <span>{name}</span>
                  <span><Price amount={amount} /></span>
                </li>
              ))}
            </ul>
          )}
        </Phone>
        <div>
          <Row>
            <Button disabled={detail || away} onClick={() => go("open")}>{t.open}</Button>
            <Button disabled={!detail || away} onClick={() => go("back")}>{t.back}</Button>
            <Button onClick={() => go(away ? "foreground" : "background")}>
              {away ? t.foreground : t.background}
            </Button>
          </Row>
          <h4 className="mt-6 !text-base">{t.log}</h4>
          <ol className="mt-2 min-h-44 font-mono !text-sm">
            {calls[move].map(([who, method]) => (
              <li key={who + method} className="!mt-1">
                {t[who]}: <span className="text-fg">{method}</span>
              </li>
            ))}
          </ol>
          <Say>{t.says[move]}</Say>
        </div>
      </div>
    </Frame>
  );
}

/* ---- Phase 3: sync conflicts ---- */

type Record_ = { title: string; amount: number };

function ConflictSimulator() {
  const sim = useGuideText().sim;
  const t = sim.conflict;
  const initial = { title: t.original, amount: 20 };
  const [rule, setRule] = useState<"last" | "merge">("last");
  const [base, setBase] = useState<Record_>(initial);
  const [phone, setPhone] = useState<Record_>(initial);
  const [server, setServer] = useState<Record_>(initial);
  const [latest, setLatest] = useState<"phone" | "server">("phone");
  const [say, setSay] = useState(t.says.idle);

  function settle(value: Record_, message: string) {
    setBase(value);
    setPhone(value);
    setServer(value);
    setSay(message);
  }

  function sync() {
    const fields = ["title", "amount"] as const;
    const mine = fields.filter((field) => phone[field] !== base[field]);
    const theirs = fields.filter((field) => server[field] !== base[field]);
    if (rule === "last") {
      const winner = latest === "phone" ? phone : server;
      const lost = (latest === "phone" ? theirs : mine).some((field) => phone[field] !== server[field]);
      settle(winner, !lost ? t.says.oneSide : latest === "phone" ? t.says.lostToPhone : t.says.lostToServer);
      return;
    }
    if (mine.some((field) => theirs.includes(field) && phone[field] !== server[field])) {
      setSay(t.says.clash);
      return;
    }
    settle(
      {
        title: mine.includes("title") ? phone.title : server.title,
        amount: mine.includes("amount") ? phone.amount : server.amount,
      },
      t.says.merged,
    );
  }

  const same = phone.title === server.title && phone.amount === server.amount;

  return (
    <Frame text={t}>
      <Row label={t.kind}>
        <Button pressed={rule === "last"} onClick={() => setRule("last")}>{t.last}</Button>
        <Button pressed={rule === "merge"} onClick={() => setRule("merge")}>{t.merge}</Button>
      </Row>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {[{ name: t.phone, value: phone }, { name: t.server, value: server }].map((side) => (
          <div key={side.name} className={cn(panel, "border-line-strong")}>
            <span className="block text-sm text-muted">{side.name}</span>
            <span className="mt-1 block text-2xl font-semibold text-fg">{side.value.title}</span>
            <span className="text-fg"><Price amount={side.value.amount} /></span>
          </div>
        ))}
      </div>
      <p className="mt-4 text-sm">
        {t.base} <span className="text-fg">{base.title}, <Price amount={base.amount} /></span>
      </p>
      <Say>{say}</Say>
      <div className="mt-4">
        <Row>
          <Button onClick={() => { setPhone({ ...phone, amount: 25 }); setLatest("phone"); setSay(t.says.phone); }}>{t.editPhone}</Button>
          <Button onClick={() => { setServer({ ...server, title: t.renamed }); setLatest("server"); setSay(t.says.title); }}>{t.editTitle}</Button>
          <Button onClick={() => { setServer({ ...server, amount: 30 }); setLatest("server"); setSay(t.says.amount); }}>{t.editServer}</Button>
          <Button disabled={same} onClick={sync}>{t.sync}</Button>
          <Button onClick={() => settle(initial, t.says.idle)}>{sim.reset}</Button>
        </Row>
      </div>
    </Frame>
  );
}

/* ---- Phase 4: phased release ---- */

const releaseSteps = [1, 2, 5, 10, 20, 50, 100];
const audience = 200_000;

function RolloutSimulator({ numberLocale }: { numberLocale: string }) {
  const sim = useGuideText().sim;
  const t = sim.rollout;
  const [day, setDay] = useState(0);
  const [paused, setPaused] = useState(false);
  const [enabled, setEnabled] = useState(true);

  const percent = releaseSteps[day];
  const reached = (audience * percent) / 100;
  const affected = enabled ? reached * 0.04 : 0;
  const finished = day === releaseSteps.length - 1;
  const format = (value: number) => new Intl.NumberFormat(numberLocale, { useGrouping: "always" }).format(value);

  const say = !enabled
    ? t.says.off
    : paused
      ? t.says.paused
      : finished
        ? t.says.everyone
        : day < 2
          ? t.says.early
          : t.says.growing;

  return (
    <Frame text={t}>
      <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-surface-2">
        <div className="h-full bg-accent transition-[width]" style={{ width: `${percent}%` }} />
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className={cn(panel, "border-line-strong")}>
          <span className="block text-sm text-muted">{fill(t.day, { n: day + 1 })}</span>
          <span className={figure}>{percent} %</span>
          <span className="block text-sm text-muted">{format(reached)} {t.reach}</span>
        </div>
        <div className={cn(panel, affected >= 400 ? "border-(--guide-bad)" : "border-line-strong")}>
          <span className="block text-sm text-muted">{t.broken}</span>
          <span className={figure}>{format(affected)}</span>
          <span className="block text-sm text-muted">{enabled ? t.affected : t.disabled}</span>
        </div>
      </div>
      <Say>{say}</Say>
      <div className="mt-4">
        <Row>
          <Button disabled={paused || finished} onClick={() => setDay(day + 1)}>{t.next}</Button>
          <Button disabled={finished} onClick={() => setPaused(!paused)}>{paused ? t.resume : t.pause}</Button>
          <Button onClick={() => setEnabled(!enabled)}>{enabled ? t.off : t.on}</Button>
          <Button onClick={() => { setDay(0); setPaused(false); setEnabled(true); }}>{sim.reset}</Button>
        </Row>
      </div>
    </Frame>
  );
}

/* ---- Imports: task picker ---- */

export function ImportPicker({ tasks }: { tasks: { task: string; module: string; why: string }[] }) {
  const t = useGuideText().sim.imports;
  const [selected, setSelected] = useState(1);
  const current = tasks[selected];
  return (
    <Frame text={t} level="h2">
      <Row>
        {tasks.map((item, i) => (
          <Button key={item.task} pressed={i === selected} onClick={() => setSelected(i)}>{item.task}</Button>
        ))}
      </Row>
      <div aria-live="polite" className="mt-6">
        <p className="font-mono !text-2xl font-semibold !text-fg sm:!text-3xl">
          {current.module ? `import ${current.module}` : t.none}
        </p>
        <p className="mt-3">{current.why}</p>
      </div>
    </Frame>
  );
}

export function Simulator({ lesson, numberLocale }: { lesson: string; numberLocale: string }) {
  switch (lesson) {
    case "struct-class": return <ValueSimulator />;
    case "derivado": return <StateSimulator />;
    case "estados": return <NetworkSimulator />;
    case "ciclos": return <MemorySimulator />;
    case "uikit-ciclo": return <LifecycleSimulator />;
    case "conflictos": return <ConflictSimulator />;
    case "despliegue": return <RolloutSimulator numberLocale={numberLocale} />;
    default: return null;
  }
}
