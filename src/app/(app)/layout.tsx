import { AgentDock, MobileBar, MobileTop, Sidebar } from "@/components/shell";
import { StoreProvider } from "@/lib/store";

/** The signed-in app. Route groups do not change URLs. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <StoreProvider>
      <div className="shell">
        <Sidebar />
        <MobileTop />
        <main className="content">{children}</main>
        <MobileBar />
        <AgentDock />
      </div>
    </StoreProvider>
  );
}
