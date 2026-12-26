import { Link } from "@tanstack/solid-router";
import type { Element } from "solid-js";

export function RulePage(props: { back: "/" | "/hitori"; children: Element }) {
  return (
    <div class="min-h-screen bg-base-100 font-serif text-base-content p-4 md:p-8 flex justify-center">
      <div class="w-full max-w-3xl">
        <Link to={props.back} activeOptions={{ exact: true }} class="btn btn-primary btn-sm mb-6">
          戻る
        </Link>
        {props.children}
      </div>
    </div>
  );
}
