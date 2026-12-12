import { AppShell } from "@/components/shell";
import { StoreProvider } from "@/lib/store";

/** The signed-in web app: the studio's record, with the agent on top. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <StoreProvider>
      <AppShell>{children}</AppShell>
    </StoreProvider>
  );
}
