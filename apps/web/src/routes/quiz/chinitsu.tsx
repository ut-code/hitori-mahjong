import type { ChinitsuQuizKind } from "@hitori-mahjong/core/chinitsu";
import type { Hai } from "@hitori-mahjong/core/types/hai";
import { createFileRoute, Link, useRouter } from "@tanstack/solid-router";
import type { InferResponseType } from "hono/client";
import { createSignal, For, Match, Show, Switch } from "solid-js";
import { api } from "@/api";
import { ensureSession } from "@/auth-client";
import { HaiImage } from "@/components/play/HaiImage";
import { FuroView } from "@/components/quiz/FuroView";
import { fetchOrGoHome } from "@/fetch";

type Question = InferResponseType<typeof api.quiz.chinitsu.start.$post, 200>[number];
type AnswerResult = InferResponseType<(typeof api.quiz.chinitsu)[":id"]["answer"]["$post"], 200>;
type Answered = { question: Question; result: AnswerResult };
type Rates = InferResponseType<typeof api.quiz.chinitsu.rates.$post, 200>;

const KIND_LABELS: Record<ChinitsuQuizKind, string> = {
  machi: "待ち当て",
  iishanten: "一向聴",
};

const PROMPTS: Record<ChinitsuQuizKind, string> = {
  machi: "この手牌の待ちをすべて選んでください",
  iishanten: "聴牌になり、待ちの残り枚数が一番多くなる牌を切ってください",
};

const SMALL_TILE = "w-5 h-7 md:w-6 md:h-8";

export const Route = createFileRoute("/quiz/chinitsu")({
  loader: async () => {
    await ensureSession();
    return fetchOrGoHome(api.quiz.chinitsu.start.$post());
  },
  gcTime: 0,
  component: Page,
});

function pinzu(value: number): Hai {
  return { kind: "pinzu", value };
}

function Page() {
  const questions = Route.useLoaderData();
  return (
    <div class="min-h-screen bg-base-100 p-4 md:p-8 font-serif text-base-content flex justify-center">
      <div class="w-full max-w-3xl">
        <div class="flex items-center justify-between mb-6">
          <h1 class="text-2xl md:text-3xl font-bold text-accent">清一色クイズ</h1>
          <Link to="/" class="btn btn-primary btn-sm">
            ホームに戻る
          </Link>
        </div>
        <Show when={questions()} keyed>
          {(qs) => <QuizSet questions={qs} />}
        </Show>
      </div>
    </div>
  );
}

function QuizSet(props: { questions: Question[] }) {
  const [answered, setAnswered] = createSignal<Answered[]>([]);
  const [index, setIndex] = createSignal(0);
  const [rates, setRates] = createSignal<Rates | null>(null);

  async function next() {
    if (index() === props.questions.length - 1) {
      const res = await api.quiz.chinitsu.rates.$post({
        json: { questionIds: answered().map((a) => a.question.id) },
      });
      if (!res.ok) throw new Error(await res.text());
      setRates(await res.json());
    }
    setIndex((i) => i + 1);
  }

  return (
    <Show
      when={index() < props.questions.length}
      fallback={<ResultSummary answered={answered()} rates={rates() ?? {}} />}
    >
      <Show when={props.questions[index()]} keyed>
        {(question) => (
          <QuestionView
            question={question}
            number={index() + 1}
            total={props.questions.length}
            onAnswered={(result) => setAnswered((prev) => [...prev, { question, result }])}
            onNext={next}
          />
        )}
      </Show>
    </Show>
  );
}

function QuestionView(props: {
  question: Question;
  number: number;
  total: number;
  onAnswered: (result: AnswerResult) => void;
  onNext: () => void;
}) {
  const [selectedWaits, setSelectedWaits] = createSignal<number[]>([]);
  const [result, setResult] = createSignal<AnswerResult | null>(null);
  const [submitting, setSubmitting] = createSignal(false);
  const isLast = () => props.number === props.total;

  function toggleWait(value: number) {
    setSelectedWaits((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value],
    );
  }

  async function submit(
    json: { kind: "machi"; waits: number[] } | { kind: "iishanten"; discard: number },
  ) {
    if (submitting() || result()) return;
    setSubmitting(true);
    try {
      const res = await api.quiz.chinitsu[":id"].answer.$post({
        param: { id: props.question.id },
        json,
      });
      if (!res.ok) throw new Error(await res.text());
      const answerResult = await res.json();
      setResult(answerResult);
      props.onAnswered(answerResult);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <p class="text-sm text-base-content/70 mb-2">
        第{props.number}問 / {props.total}・{KIND_LABELS[props.question.kind]}
      </p>
      <p class="mb-3 text-accent">{PROMPTS[props.question.kind]}</p>
      <div class="flex flex-wrap items-end gap-4 mb-6">
        <div class="bg-base-300 rounded-md p-2 w-fit flex flex-wrap">
          <For each={props.question.tehai}>
            {(hai) => (
              <Show when={props.question.kind === "iishanten"} fallback={<HaiImage hai={hai} />}>
                <button
                  type="button"
                  aria-label={`${hai.value} を切る`}
                  disabled={submitting() || result() !== null}
                  onClick={() => submit({ kind: "iishanten", discard: hai.value as number })}
                >
                  <HaiImage
                    hai={hai}
                    class="w-8 h-11 md:w-10 md:h-14 cursor-pointer hover:scale-105 transition-transform"
                  />
                </button>
              </Show>
            )}
          </For>
        </div>
        <Show when={props.question.furo.length > 0}>
          <div class="bg-base-300 rounded-md p-2">
            <FuroView furo={props.question.furo} />
          </div>
        </Show>
      </div>

      <Show when={props.question.kind === "machi" && !result()}>
        <div class="flex flex-wrap gap-1 mb-4">
          <For each={[1, 2, 3, 4, 5, 6, 7, 8, 9]}>
            {(value) => (
              <button
                type="button"
                aria-pressed={String(selectedWaits().includes(value)) as "true" | "false"}
                onClick={() => toggleWait(value)}
                class={`rounded p-1 border-2 ${
                  selectedWaits().includes(value) ? "border-accent" : "border-transparent"
                }`}
              >
                <HaiImage hai={pinzu(value)} />
              </button>
            )}
          </For>
        </div>
        <button
          type="button"
          class="btn btn-primary"
          disabled={submitting() || selectedWaits().length === 0}
          onClick={() => submit({ kind: "machi", waits: selectedWaits() })}
        >
          解答する
        </button>
      </Show>

      <Show when={result()}>
        {(r) => (
          <div class="bg-base-300 rounded-lg p-4 mb-4">
            <p class={`text-2xl font-bold mb-3 ${r().isCorrect ? "text-success" : "text-error"}`}>
              {r().isCorrect ? "正解" : "不正解"}
            </p>
            <Explanation result={r()} />
            <button type="button" class="btn btn-primary mt-4" onClick={() => props.onNext()}>
              {isLast() ? "結果を見る" : "次の問題"}
            </button>
          </div>
        )}
      </Show>
    </>
  );
}

function Explanation(props: { result: AnswerResult }) {
  return (
    <Switch>
      <Match when={props.result.kind === "machi" && props.result}>
        {(m) => <WaitList waits={(m() as Extract<AnswerResult, { kind: "machi" }>).waits} />}
      </Match>
      <Match when={props.result.kind === "iishanten" && props.result}>
        {(m) => (
          <table class="w-full text-left">
            <thead>
              <tr class="text-base-content/70 text-sm">
                <th class="p-2">打牌</th>
                <th class="p-2">待ち</th>
                <th class="p-2 text-right">残り枚数</th>
              </tr>
            </thead>
            <tbody>
              <For each={(m() as Extract<AnswerResult, { kind: "iishanten" }>).discards}>
                {(d) => (
                  <tr class="border-t border-base-100">
                    <td class="p-2">
                      <HaiImage hai={pinzu(d.discard)} />
                    </td>
                    <td class="p-2">
                      <WaitList waits={d.waits} />
                    </td>
                    <td class="p-2 text-right">{d.totalRemaining}枚</td>
                  </tr>
                )}
              </For>
            </tbody>
          </table>
        )}
      </Match>
    </Switch>
  );
}

function ResultSummary(props: { answered: Answered[]; rates: Rates }) {
  const router = useRouter();
  const correctCount = () => props.answered.filter((a) => a.result.isCorrect).length;

  function otherRate(questionId: string) {
    const rate = props.rates[questionId];
    if (!rate || rate.answered === 0) return "-";
    return `${Math.round((rate.correct / rate.answered) * 100)}% (${rate.answered}回答)`;
  }

  return (
    <>
      <p class="text-2xl font-bold mb-4">
        {props.answered.length}問中 <span class="text-accent">{correctCount()}問</span> 正解
      </p>
      <div class="bg-base-300 rounded-lg p-2 md:p-4 mb-6 overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead>
            <tr class="text-base-content/70">
              <th class="p-2">#</th>
              <th class="p-2">問題</th>
              <th class="p-2">結果</th>
              <th class="p-2 text-right">他のプレイヤーの正答率</th>
            </tr>
          </thead>
          <tbody>
            <For each={props.answered}>
              {(a, i) => (
                <tr class="border-t border-base-100">
                  <td class="p-2">{i() + 1}</td>
                  <td class="p-2">
                    <p class="text-xs text-base-content/70 mb-1">{KIND_LABELS[a.question.kind]}</p>
                    <div class="flex flex-wrap items-end gap-2">
                      <div class="flex flex-wrap">
                        <For each={a.question.tehai}>
                          {(hai) => <HaiImage hai={hai} class={SMALL_TILE} />}
                        </For>
                      </div>
                      <FuroView furo={a.question.furo} size="small" />
                    </div>
                  </td>
                  <td class={`p-2 font-bold ${a.result.isCorrect ? "text-success" : "text-error"}`}>
                    {a.result.isCorrect ? "正解" : "不正解"}
                  </td>
                  <td class="p-2 text-right">{otherRate(a.question.id)}</td>
                </tr>
              )}
            </For>
          </tbody>
        </table>
      </div>
      <button type="button" class="btn btn-primary" onClick={() => router.invalidate()}>
        もう一度挑戦する
      </button>
    </>
  );
}

function WaitList(props: { waits: { value: number; remaining: number }[] }) {
  return (
    <div class="flex flex-wrap gap-2">
      <For each={props.waits}>
        {(w) => (
          <div class="flex flex-col items-center">
            <HaiImage hai={pinzu(w.value)} class="w-6 h-8 md:w-8 md:h-11" />
            <span class="text-xs">{w.remaining}枚</span>
          </div>
        )}
      </For>
    </div>
  );
}
