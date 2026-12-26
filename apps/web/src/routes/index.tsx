import { createFileRoute, Link } from "@tanstack/solid-router";
import { MENU_BUTTON_CLASS, MenuPage } from "@/components/MenuPage";

export const Route = createFileRoute("/")({
  component: Page,
});

function Page() {
  return (
    <MenuPage
      title="一人雀荘"
      footer={
        <div class="absolute bottom-4 flex gap-4">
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
      }
    >
      <Link to="/hitori" class={MENU_BUTTON_CLASS}>
        一人麻雀
      </Link>
      <Link to="/quiz/chinitsu" preload={false} class={MENU_BUTTON_CLASS}>
        清一色クイズ
      </Link>
      <Link to="/learn" class={MENU_BUTTON_CLASS}>
        麻雀基本ルール
      </Link>
    </MenuPage>
  );
}
