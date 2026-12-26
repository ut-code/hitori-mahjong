import { createFileRoute } from "@tanstack/solid-router";
import LocalRule from "@/components/learn/LocalRule";
import { RulePage } from "@/components/RulePage";

export const Route = createFileRoute("/hitori/rules")({
  component: () => (
    <RulePage back="/hitori">
      <LocalRule />
    </RulePage>
  ),
});
