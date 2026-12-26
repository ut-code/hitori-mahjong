import { For } from "solid-js";
import type { Hai } from "@hitori-mahjong/core/types/hai";
import { HaiImage } from "./HaiImage";

export function SutehaiDisplay(props: { sutehai: Hai[] }) {
  return (
    <div>
      <h3 class="text-sm md:text-base mb-1 text-accent">捨て牌</h3>
      <div class="grid grid-cols-6 gap-0 h-36 md:h-44 content-start bg-base-300 rounded-md p-1 border border-base-100 w-[13rem] md:w-[16rem]">
        <For each={props.sutehai}>{(hai) => <HaiImage hai={hai} />}</For>
      </div>
    </div>
  );
}
