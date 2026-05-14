import { createFileRoute } from "@tanstack/react-router";
import { Workspace } from "@/components/oaktagon/Workspace";

export const Route = createFileRoute("/")({
  component: Workspace,
  head: () => ({
    meta: [
      { title: "Oaktagon — Business Workspace" },
      {
        name: "description",
        content:
          "Oaktagon: a multi-panel workspace for managing business data and generating documents from a single SQLite source of truth.",
      },
    ],
  }),
});
