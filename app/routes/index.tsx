import { createFileRoute, Link, useNavigate } from "@tanstack/solid-router";
import type { JSX } from "@solidjs/web";
import { createSignal } from "solid-js";
import { authClient } from "@/lib/service/auth-client";
import { startGameFn } from "@/lib/service/game/server";

export const Route = createFileRoute("/")({
  component: Page,
});

const MENU_ITEM =
  "bg-yellow-600 rounded text-sm w-44 h-10 flex items-center justify-center transition-transform duration-150 hover:scale-105 text-white";

function MenuGroup(props: { title: string; children: JSX.Element }) {
  return (
    <div class="flex flex-col gap-2">
      <div class="text-sm text-gray-300">{props.title}</div>
      {props.children}
    </div>
  );
}

function ComingSoon(props: { label: string }) {
  return (
    <div class="bg-gray-600 rounded text-sm w-44 h-10 flex items-center justify-center text-gray-300">
      {props.label}（準備中）
    </div>
  );
}

function Page() {
  const navigate = useNavigate();
  const [starting, setStarting] = createSignal(false);

  async function handlePlay() {
    if (starting()) return;
    setStarting(true);
    try {
      const session = await authClient.getSession();
      if (!session?.data?.user) {
        await authClient.signIn.anonymous();
      }
      await startGameFn();
      await navigate({ to: "/play" });
    } finally {
      setStarting(false);
    }
  }

  return (
    <div class="h-screen w-screen bg-[#1A472A] font-serif text-white relative flex justify-center">
      <h1 class="absolute top-1/3 text-center font-bold text-4xl tracking-widest">一人麻雀</h1>
      <div class="absolute top-1/2 flex flex-col md:flex-row items-start gap-6">
        <button
          onClick={handlePlay}
          type="button"
          disabled={starting()}
          class={`${MENU_ITEM} md:mt-6`}
        >
          プレイ
        </button>
        <MenuGroup title="練習">
          <ComingSoon label="チンイツ何切る" />
          <ComingSoon label="点数計算" />
        </MenuGroup>
        <MenuGroup title="学ぶ">
          <Link to="/learn/rules" class={MENU_ITEM}>
            ルール
          </Link>
          <ComingSoon label="リア麻の流れ" />
        </MenuGroup>
      </div>

      <div class="absolute bottom-4 text-xs text-gray-400 flex gap-4">
        <a href="https://utcode.net" target="_blank" rel="noopener noreferrer">
          <img src="/logo.svg" alt="Logo" class="w-10" />
        </a>
        <a
          href="https://github.com/ut-code/hitori-mahjong"
          target="_blank"
          rel="noopener noreferrer"
        >
          <img src="/github.svg" alt="Logo" class="w-10 invert" />
        </a>
      </div>
    </div>
  );
}
