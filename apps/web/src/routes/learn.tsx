import { createFileRoute } from "@tanstack/solid-router";
import BasicRule from "@/components/learn/BasicRule";
import { RulePage } from "@/components/RulePage";

export const Route = createFileRoute("/learn")({
  component: () => (
    <RulePage back="/">
      <BasicRule />
    </RulePage>
  ),
});
