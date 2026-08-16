import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/app/tree')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/app/tree"!</div>
}
