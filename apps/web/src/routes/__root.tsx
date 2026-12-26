import { createRootRoute, Link, Outlet } from "@tanstack/solid-router";

export const Route = createRootRoute({
  component: Outlet,
  errorComponent: () => <ErrorPage message="エラーが発生しました。" />,
  notFoundComponent: () => <ErrorPage message="ページが見つかりませんでした。" />,
});

function ErrorPage(props: { message: string }) {
  return (
    <div class="h-screen w-screen bg-base-100 font-serif text-base-content relative flex justify-center">
      <h1 class="absolute top-1/3 text-center font-bold text-4xl tracking-widest">
        {props.message}
      </h1>
      <div class="absolute top-1/2">
        <Link
          to="/"
          class="bg-primary rounded text-sm w-full md:w-30 h-10 flex items-center justify-center transition-transform duration-150 hover:scale-105 text-primary-content"
        >
          ホームへ戻る
        </Link>
      </div>
    </div>
  );
}
