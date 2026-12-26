import type { Furo, FuroSource } from "@hitori-mahjong/core/chinitsu";
import { For } from "solid-js";
import { HaiImage } from "@/components/play/HaiImage";

const SIDEWAYS_INDEX: Record<FuroSource, number> = { kamicha: 0, toimen: 1, shimocha: 2 };

const SIZES = {
  normal: {
    tile: "w-8 h-11 md:w-10 md:h-14",
    sidewaysBox: "w-11 h-8 md:w-14 md:h-10",
  },
  small: {
    tile: "w-5 h-7 md:w-6 md:h-8",
    sidewaysBox: "w-7 h-5 md:w-8 md:h-6",
  },
};

export function FuroView(props: { furo: Furo[]; size?: keyof typeof SIZES }) {
  const size = () => SIZES[props.size ?? "normal"];
  return (
    <div class="flex flex-wrap items-end gap-2">
      <For each={props.furo}>
        {(f) => (
          <div class="flex items-end" aria-label={f.kind === "chi" ? "チー" : "ポン"}>
            <For each={f.values}>
              {(value, i) =>
                i() === SIDEWAYS_INDEX[f.calledFrom] ? (
                  <div class={`relative ${size().sidewaysBox}`}>
                    <HaiImage
                      hai={{ kind: "pinzu", value }}
                      class={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rotate-90 max-w-none ${size().tile}`}
                    />
                  </div>
                ) : (
                  <HaiImage hai={{ kind: "pinzu", value }} class={size().tile} />
                )
              }
            </For>
          </div>
        )}
      </For>
    </div>
  );
}
