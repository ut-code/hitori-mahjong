import { createFileRoute, Link, useNavigate } from "@tanstack/solid-router";
import { createSignal } from "solid-js";
import { api } from "@/api";
import { fetchOrGoHome } from "@/fetch";

export const Route = createFileRoute("/gameover")({
  loader: () => fetchOrGoHome(api.game.gameover.$get()),
  component: Page,
});

function Page() {
  const data = Route.useLoaderData();
  const navigate = useNavigate();
  const [starting, setStarting] = createSignal(false);
  const rankMessage = () =>
    `${data().totalPlayers}人中${data().rank}位: 1位まで${data().gapToTop}点差`;

  async function handleRestart() {
    setStarting(true);
    try {
      await api.game.start.$post();
      await navigate({ to: "/play" });
    } finally {
      setStarting(false);
    }
  }

  return (
    <div class="min-h-screen bg-base-100 p-8 font-serif flex items-center justify-center">
      <div class="w-full max-w-2xl">
        <h1 class="text-3xl font-bold text-accent mb-8 text-center">終局</h1>

        <div class="bg-base-300 rounded-lg p-6 mb-6">
          <div class="text-center mb-6">
            <p class="text-4xl font-bold text-base-content mb-2">
              最終スコア: {data().finalScore}点
            </p>
            <p class="text-sm text-accent">{rankMessage()}</p>
          </div>

          <div class="grid grid-cols-2 gap-4 text-base-content">
            <div class="bg-base-100 rounded p-4">
              <p class="text-sm text-base-content/70">総局数</p>
              <p class="text-2xl font-bold">{data().totalKyoku}局</p>
            </div>
            <div class="bg-base-100 rounded p-4">
              <p class="text-sm text-base-content/70">和了</p>
              <p class="text-2xl font-bold text-success">{data().agariCount}回</p>
            </div>
            <div class="bg-base-100 rounded p-4">
              <p class="text-sm text-base-content/70">流局</p>
              <p class="text-2xl font-bold text-error">{data().ryukyokuCount}回</p>
            </div>
            <div class="bg-base-100 rounded p-4">
              <p class="text-sm text-base-content/70">テンパイ</p>
              <p class="text-2xl font-bold text-accent">{data().tenpaiCount}回</p>
            </div>
          </div>
        </div>

        <div class="flex justify-center gap-4">
          <Link to="/score" class="btn btn-outline btn-primary">
            成績詳細
          </Link>
          <button
            type="button"
            class="btn btn-primary"
            disabled={starting()}
            onClick={handleRestart}
          >
            もう一局
          </button>
        </div>
      </div>
    </div>
  );
}
