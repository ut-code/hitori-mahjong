import type { ChinitsuQuizKind } from "@hitori-mahjong/core/chinitsu";
import type { Hai, SuhaiKind } from "@hitori-mahjong/core/types/hai";
import { createFileRoute, Link, useRouter } from "@tanstack/solid-router";
import type { InferResponseType } from "hono/client";
import { createSignal, For, Match, Show, Switch } from "solid-js";
import { api } from "@/api";
import { ensureSession } from "@/auth-client";
import { HaiImage } from "@/components/play/HaiImage";
import { fetchOrGoHome } from "@/fetch";

type AnswerResult = InferResponseType<(typeof api.quiz.chinitsu)[":id"]["answer"]["$post"], 200>;

const KINDS: { kind: ChinitsuQuizKind; label: string; prompt: string }[] = [
  { kind: "machi", label: "待ち当て", prompt: "この手牌の待ちをすべて選んでください" },
  {
    kind: "iishanten",
    label: "一向聴",
    prompt: "聴牌になり、待ちの残り枚数が一番多くなる牌を切ってください",
  },
];

export const Route = createFileRoute("/quiz/chinitsu")({
  validateSearch: (search): { kind: ChinitsuQuizKind } => ({
    kind: search.kind === "iishanten" ? "iishanten" : "machi",
  }),
  loaderDeps: ({ search }) => ({ kind: search.kind }),
  loader: async ({ deps }) => {
    await ensureSession();
    const [question, stats] = await Promise.all([
      fetchOrGoHome(api.quiz.chinitsu.$post({ json: { kind: deps.kind } })),
      fetchOrGoHome(api.quiz.chinitsu.stats.$get()),
    ]);
    return { question, stats };
  },
  gcTime: 0,
  component: Page,
});

function tile(suit: SuhaiKind, value: number): Hai {
  return { kind: suit, value };
}

function Page() {
  const data = Route.useLoaderData();
  const search = Route.useSearch();
  const router = useRouter();
  const question = () => data().question;
  const suit = () => question().tehai[0].kind as SuhaiKind;
  const current = () => KINDS.find((k) => k.kind === search().kind)!;

  // 問題が変わったら前の問題の選択と結果を出さないよう、問題の ID と紐づけて持つ
  const [selection, setSelection] = createSignal<{ id: string; waits: number[] } | null>(null);
  const [answered, setAnswered] = createSignal<{ id: string; result: AnswerResult } | null>(null);
  const selectedWaits = () => {
    const s = selection();
    return s && s.id === question().id ? s.waits : [];
  };
  const result = () => {
    const a = answered();
    return a && a.id === question().id ? a.result : null;
  };
  const [submitting, setSubmitting] = createSignal(false);

  const accuracy = () => {
    const s = data().stats[search().kind];
    return s.answered === 0
      ? "まだ解答がありません"
      : `正解率 ${((s.correct / s.answered) * 100).toFixed(0)}% (${s.correct}/${s.answered})`;
  };

  function toggleWait(value: number) {
    const prev = selectedWaits();
    setSelection({
      id: question().id,
      waits: prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value],
    });
  }

  async function submit(
    json: { kind: "machi"; waits: number[] } | { kind: "iishanten"; discard: number },
  ) {
    if (submitting() || result()) return;
    setSubmitting(true);
    try {
      const res = await api.quiz.chinitsu[":id"].answer.$post({
        param: { id: question().id },
        json,
      });
      if (!res.ok) throw new Error(await res.text());
      setAnswered({ id: question().id, result: await res.json() });
    } finally {
      setSubmitting(false);
    }
  }

  async function next() {
    await router.invalidate();
  }

  return (
    <div class="min-h-screen bg-[#1A472A] p-4 md:p-8 font-serif text-white flex justify-center">
      <div class="w-full max-w-3xl">
        <div class="flex items-center justify-between mb-6">
          <h1 class="text-2xl md:text-3xl font-bold text-yellow-400">清一色クイズ</h1>
          <Link
            to="/"
            class="bg-yellow-600 rounded text-xs w-24 h-7 flex items-center justify-center transition-transform duration-150 hover:scale-105 text-white"
          >
            ホームに戻る
          </Link>
        </div>

        <div role="tablist" class="tabs tabs-box bg-[#0F2918] mb-2 w-fit">
          <For each={KINDS}>
            {(k) => (
              <Link
                role="tab"
                to="/quiz/chinitsu"
                search={{ kind: k.kind }}
                preload={false}
                class={`tab text-white ${search().kind === k.kind ? "bg-yellow-600 rounded" : ""}`}
              >
                {k.label}
              </Link>
            )}
          </For>
        </div>
        <p class="text-sm text-gray-300 mb-6">{accuracy()}</p>

        <p class="mb-3 text-yellow-300">{current().prompt}</p>
        <div class="bg-[#0F2918] rounded-md p-2 border border-[#1A472A] w-fit flex flex-wrap mb-6">
          <For each={question().tehai}>
            {(hai) => (
              <Show when={search().kind === "iishanten"} fallback={<HaiImage hai={hai} />}>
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

        <Show when={search().kind === "machi" && !result()}>
          <div class="flex flex-wrap gap-1 mb-4">
            <For each={[1, 2, 3, 4, 5, 6, 7, 8, 9]}>
              {(value) => (
                <button
                  type="button"
                  aria-pressed={String(selectedWaits().includes(value)) as "true" | "false"}
                  onClick={() => toggleWait(value)}
                  class={`rounded p-1 border-2 ${
                    selectedWaits().includes(value)
                      ? "border-yellow-400"
                      : "border-transparent opacity-60"
                  }`}
                >
                  <HaiImage hai={tile(suit(), value)} />
                </button>
              )}
            </For>
          </div>
          <button
            type="button"
            class="btn bg-blue-600 text-white"
            disabled={submitting() || selectedWaits().length === 0}
            onClick={() => submit({ kind: "machi", waits: selectedWaits() })}
          >
            解答する
          </button>
        </Show>

        <Show when={result()}>
          {(r) => (
            <div class="bg-[#0F2918] rounded-lg p-4 mb-4">
              <p
                class={`text-2xl font-bold mb-3 ${r().isCorrect ? "text-green-400" : "text-red-400"}`}
              >
                {r().isCorrect ? "正解" : "不正解"}
              </p>
              <Switch>
                <Match when={r().kind === "machi" && r()}>
                  {(m) => (
                    <WaitList
                      suit={suit()}
                      waits={(m() as Extract<AnswerResult, { kind: "machi" }>).waits}
                    />
                  )}
                </Match>
                <Match when={r().kind === "iishanten" && r()}>
                  {(m) => (
                    <table class="w-full text-left">
                      <thead>
                        <tr class="text-gray-400 text-sm">
                          <th class="p-2">打牌</th>
                          <th class="p-2">待ち</th>
                          <th class="p-2 text-right">残り枚数</th>
                        </tr>
                      </thead>
                      <tbody>
                        <For each={(m() as Extract<AnswerResult, { kind: "iishanten" }>).discards}>
                          {(d) => (
                            <tr class="border-t border-[#1A472A]">
                              <td class="p-2">
                                <HaiImage hai={tile(suit(), d.discard)} />
                              </td>
                              <td class="p-2">
                                <WaitList suit={suit()} waits={d.waits} />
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
              <button type="button" class="btn bg-blue-600 text-white mt-4" onClick={next}>
                次の問題
              </button>
            </div>
          )}
        </Show>
      </div>
    </div>
  );
}

function WaitList(props: { suit: SuhaiKind; waits: { value: number; remaining: number }[] }) {
  return (
    <div class="flex flex-wrap gap-2">
      <For each={props.waits}>
        {(w) => (
          <div class="flex flex-col items-center">
            <HaiImage hai={tile(props.suit, w.value)} class="w-6 h-8 md:w-8 md:h-11" />
            <span class="text-xs">{w.remaining}枚</span>
          </div>
        )}
      </For>
    </div>
  );
}
