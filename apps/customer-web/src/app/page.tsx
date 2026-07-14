import { FoundationShell } from "@hpc/ui";
import { customerWebEnv } from "../env";

export default function CustomerHomePage() {
  return (
    <FoundationShell
      appName="Customer App"
      eyebrow="Sprint 1 Foundation"
      title="Customer web foundation is ready."
      description="This app shell is intentionally empty of business features. Product browsing, customization, cart, checkout, and order tracking start in later sprints."
      details={[
        "Next.js application shell",
        "Shared UI package connected",
        "Shared TypeScript configuration",
        `API base URL validated: ${customerWebEnv.NEXT_PUBLIC_API_BASE_URL}`,
        "Ready for future PWA setup",
      ]}
    />
  );
}
