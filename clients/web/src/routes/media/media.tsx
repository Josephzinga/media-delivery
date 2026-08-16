import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/media/media")({
  component: MediaComponent,
});

function MediaComponent() {
  return <div>Media component</div>;
}
