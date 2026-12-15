import { createContext, type ReactNode, useContext } from "react";
import { DEFAULT_APP_CONTENT, type EditableAppContent } from "@/shared/app-content";
import { trpc } from "@/lib/trpc";

type AppContentContextValue = {
  content: EditableAppContent;
  loading: boolean;
  refresh: () => Promise<unknown>;
};

const AppContentContext = createContext<AppContentContextValue>({ content: { ...DEFAULT_APP_CONTENT }, loading: false, refresh: async () => undefined });

export function AppContentProvider({ children }: { children: ReactNode }) {
  const query = trpc.appContent.get.useQuery(undefined, { staleTime: 1000 * 60, refetchInterval: 1000 * 60, refetchOnMount: "always" });
  return <AppContentContext.Provider value={{ content: query.data ?? { ...DEFAULT_APP_CONTENT }, loading: query.isLoading, refresh: query.refetch }}>{children}</AppContentContext.Provider>;
}

export function useAppContent() {
  return useContext(AppContentContext);
}
