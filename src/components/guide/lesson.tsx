import type { GuideLesson, GuideReference } from "@/types/guide";
import type { GuideText } from "@/i18n/dictionaries/guide.en";
import { fill } from "@/lib/utils";
import { MonoLabel } from "@/components/ui/mono-label";
import { Blocks, Code } from "./rich-text";
import { Inline } from "./inline";
import { DoneButton } from "./progress";
import { Quiz } from "./quiz";
import { ReadButton } from "./reading-mode";

/** Place of the lesson in its section, such as "Concept 2 of 8". */
type Position = { n: number; total: number };

type HeaderProps = { id: string; title: string; position: Position; text: GuideText };

function LessonHeader({ id, title, position, text }: HeaderProps) {
  return (
    <div data-reading-hide className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <MonoLabel as="p">{fill(text.position, position)}</MonoLabel>
      <ReadButton id={id}>
        {text.reading}<span className="sr-only">: {title}</span>
      </ReadButton>
    </div>
  );
}

const lessonClass = "guide-prose border-t border-line py-16 first:border-0 first:pt-0";

type LessonProps = {
  lesson: GuideLesson;
  position: Position;
  text: GuideText;
  /** Interactive example, placed once the concept has been explained. */
  simulator?: React.ReactNode;
};

export function Lesson({ lesson, position, text, simulator }: LessonProps) {
  return (
    <article id={lesson.id} data-lesson aria-labelledby={`${lesson.id}-title`} className={lessonClass}>
      <LessonHeader id={lesson.id} title={lesson.title} position={position} text={text} />
      <h2 id={`${lesson.id}-title`} tabIndex={-1} className="mt-4 outline-none">
        {lesson.title}
      </h2>
      <p className="guide-lead mt-5">
        <Inline text={lesson.summary} />
      </p>
      <p className="mt-5 border-l-2 border-accent pl-4">
        <strong>{text.goal}</strong>
        <Inline text={lesson.goal.charAt(0).toLowerCase() + lesson.goal.slice(1)} />
      </p>

      <h3 className="mt-10">{text.origin}</h3>
      <div className="guide-flow mt-4">
        {lesson.origin.map((paragraph) => (
          <p key={paragraph}>
            <Inline text={paragraph} />
          </p>
        ))}
      </div>

      {simulator && <div className="mt-10">{simulator}</div>}

      <h3 className="mt-10">{text.steps}</h3>
      <ol className="mt-4">
        {lesson.steps.map((step) => (
          <li key={step}>
            <Inline text={step} />
          </li>
        ))}
      </ol>
      <p className="mt-8">
        <Inline text={lesson.example} />
      </p>
      <div className="mt-4">
        <Code source={lesson.code ?? lesson.diagram ?? ""} plain={!lesson.code} />
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-line p-5">
          <h3>{text.bridge}</h3>
          <p className="mt-2">
            <Inline text={lesson.bridge} />
          </p>
        </div>
        <div className="rounded-xl border border-line p-5">
          <h3>{text.mistake}</h3>
          <p className="mt-2">
            <Inline text={lesson.mistake} />
          </p>
        </div>
      </div>

      <details data-deep className="guide-disclosure mt-8 rounded-xl border border-line-strong px-5">
        <summary className="py-4">
          <span>
            <span className="block text-[1.15em] font-semibold text-fg">{text.deep}</span>
            <span className="mt-1 block text-[0.88em] leading-normal text-muted">
              {lesson.deep.map((part) => part.title).join(" · ")}
            </span>
          </span>
        </summary>
        <h3 className="sr-only">{text.deep}</h3>
        <div className="guide-flow pb-6">
          {lesson.deep.map((part) => (
            <DeepPart key={part.title} title={part.title}>
              <Blocks blocks={part.blocks} />
            </DeepPart>
          ))}
        </div>
      </details>

      <h3 className="mt-10">{text.exercise}</h3>
      <p className="mt-3">
        <Inline text={lesson.exercise} />
      </p>
      <details className="guide-disclosure mt-4 border-y border-line">
        <summary className="py-2 font-medium text-fg">{text.solution}</summary>
        <div className="guide-flow pb-6">
          <Blocks blocks={lesson.solution} />
        </div>
      </details>

      <div className="mt-10">
        <Quiz quiz={lesson.quiz} />
      </div>
      <div className="mt-8">
        <DoneButton id={lesson.id} todo={text.markDone} done={text.done} />
      </div>
    </article>
  );
}

function DeepPart({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="guide-flow pt-6">
      <h4>{title}</h4>
      {children}
    </section>
  );
}

type ReferenceProps = { item: GuideReference; position: Position; text: GuideText };

export function ReferenceLesson({ item, position, text }: ReferenceProps) {
  return (
    <article id={item.id} data-lesson aria-labelledby={`${item.id}-title`} className={lessonClass}>
      <LessonHeader id={item.id} title={item.title} position={position} text={text} />
      <h2 id={`${item.id}-title`} tabIndex={-1} className="mt-4 outline-none">
        {item.title}
      </h2>
      <p className="guide-lead mt-5">
        <Inline text={item.summary} />
      </p>
      {item.parts.map((part) => (
        <section key={part.title} className="guide-flow mt-10">
          <h3>{part.title}</h3>
          <Blocks blocks={part.blocks} />
        </section>
      ))}
    </article>
  );
}
