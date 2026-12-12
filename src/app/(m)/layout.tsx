import { MobileShell } from "@/components/mobile-shell";
import { StoreProvider } from "@/lib/store";

/** The phone app. Its own experience: what needs you now, and what is or is not happening. */
export default function MobileLayout({ children }: { children: React.ReactNode }) {
  return (
    <StoreProvider>
      <MobileShell>{children}</MobileShell>
    </StoreProvider>
  );
}
