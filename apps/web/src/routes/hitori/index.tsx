import { createFileRoute, Link, useNavigate } from "@tanstack/solid-router";
import { createSignal } from "solid-js";
import { api } from "@/api";
import { ensureSession } from "@/auth-client";
import { MENU_BUTTON_CLASS, MenuPage } from "@/components/MenuPage";

export const Route = createFileRoute("/hitori/")({
  component: Page,
});

function Page() {
  const navigate = useNavigate();
  const [starting, setStarting] = createSignal(false);

  async function handlePlay() {
    if (starting()) return;
    setStarting(true);
    try {
      await ensureSession();
      await api.game.start.$post();
      await navigate({ to: "/play" });
    } finally {
      setStarting(false);
    }
  }

  return (
    <MenuPage
      title="一人麻雀"
      footer={
        <Link to="/" class="absolute bottom-8 link text-sm">
          ホームに戻る
        </Link>
      }
    >
      <button type="button" onClick={handlePlay} disabled={starting()} class={MENU_BUTTON_CLASS}>
        プレイ
      </button>
      <Link to="/hitori/rules" class={MENU_BUTTON_CLASS}>
        ローカルルール
      </Link>
    </MenuPage>
  );
}
