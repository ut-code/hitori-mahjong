import type { Element } from "solid-js";

export const MENU_BUTTON_CLASS =
  "btn btn-primary w-full md:w-36 transition-transform duration-150 hover:scale-105";

export function MenuPage(props: { title: string; children: Element; footer?: Element }) {
  return (
    <div class="h-screen w-screen bg-base-100 font-serif text-base-content relative flex justify-center">
      <h1 class="absolute top-1/3 text-center font-bold text-4xl tracking-widest">{props.title}</h1>
      <div class="absolute top-1/2 flex flex-col md:flex-row items-center gap-4">
        {props.children}
      </div>
      {props.footer}
    </div>
  );
}
