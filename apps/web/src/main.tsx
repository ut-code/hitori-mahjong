import { render } from "@solidjs/web";
import { RouterProvider } from "@tanstack/solid-router";
import { router } from "./router";
import "./app.css";

render(() => <RouterProvider router={router} />, document.getElementById("app")!);
