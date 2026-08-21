import {createFileRoute, redirect} from "@tanstack/react-router";
import {ClientDataTable} from "@/components/tables/clients/client-table";
import {usersQueryOptions} from "@/lib/clients.queries";


export const Route = createFileRoute("/app/clients")({
  component: RouteComponent,
  loader: async ({ context: {  queryClient,auth } }) => {
    if (!auth.isAuthenticated) throw redirect({ to: "/auth/login" });
    return await queryClient.ensureQueryData(usersQueryOptions(1, 10, "client", true))
  },
});

function RouteComponent() {
  return (
    <div>
      <ClientDataTable data={[]} />
    </div>
  );
}
