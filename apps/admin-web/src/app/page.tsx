import { FoundationShell } from "@hpc/ui";
import { adminWebEnv } from "../env";

export default function AdminHomePage() {
  return (
    <FoundationShell
      appName="Admin Panel"
      eyebrow="Sprint 1 Foundation"
      title="Admin web foundation is ready."
      description="This panel has no operational modules yet. Role management, catalog, production, delivery, and settings screens begin after foundation approval."
      details={[
        "Next.js application shell",
        "Shared UI package connected",
        "Shared TypeScript configuration",
        `API base URL validated: ${adminWebEnv.NEXT_PUBLIC_API_BASE_URL}`,
        "Prepared for role-based admin modules",
      ]}
    />
  );
}
