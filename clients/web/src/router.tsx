import {createRouter} from "@tanstack/react-router";
import {routeTree} from "./routeTree.gen";
import {NotFound} from "./components/not-found";
import {makeQueryClient} from "./lib/query-client";
import {useUserStore} from "./stores/user.store"; // Importer le store
import {routerWithQueryClient} from "@tanstack/react-router-with-query";


export const getRouter = () => {
  const queryClient = makeQueryClient();

  const router = createRouter({
    routeTree,
    context: {
      queryClient,
      get auth() {
        return useUserStore.getState();
      },
    },
    scrollRestoration: true,
    defaultNotFoundComponent: () => <NotFound />,
    defaultPreload: "intent",
  });

  return routerWithQueryClient(router, queryClient);
};

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
  // Rendre le contexte disponible pour toutes les routes
  interface StaticDataRouteOption {
    auth?: boolean;
  }
}
