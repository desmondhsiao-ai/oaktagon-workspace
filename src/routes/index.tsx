import { createFileRoute } from "@tanstack/react-router";
import { Workspace } from "@/components/oaktagon/Workspace";

export const Route = createFileRoute("/")({
  component: Workspace,
  head: () => ({
    meta: [
      { title: "Oaktagon — Business Workspace" },
      { property: "og:title", content: "Oaktagon × Stage L — Operations Workspace" },
      { property: "og:description", content: "Capture workplace context, connect decision logs, and verify master-file objectives in Oaktagon." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      {
        name: "description",
        content:
          "Oaktagon × Stage L: a desktop operations workspace for clipboard and screen capture, AI extraction, linked decision logs, and verified master-file governance.",
      },
    ],
  }),
});
