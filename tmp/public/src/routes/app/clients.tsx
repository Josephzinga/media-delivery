import { createFileRoute, redirect } from "@tanstack/react-router";
import { ClientDataTable } from "@/components/tables/clients/client-table";
import { usersQueryOptions } from "@/lib/clients.queries";
import { useSuspenseQuery } from "@tanstack/react-query";

export const Route = createFileRoute("/app/clients")({
  component: RouteComponent,
  beforeLoad: async ({ context: { auth } }) => {},
  loader: async ({ context: { queryClient, auth } }) => {
    return await queryClient.ensureQueryData(
      usersQueryOptions(0, 10, "client", true),
    );
  },
});

function RouteComponent() {
  const res = useSuspenseQuery(usersQueryOptions(0, 10, "client", true));
  return (
    <div>
      <ClientDataTable data={res.data ?? []} />
    </div>
  );
}
