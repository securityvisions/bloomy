import { BloomyAppShell } from "@/components/BloomyAppShell";
import { getBloomyService } from "@/server/runtime";
import { resolveTasterSession } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await resolveTasterSession();
  const initialSnapshot = getBloomyService().getBootstrapSnapshot(session.tasterId);
  return <BloomyAppShell initialSnapshot={initialSnapshot} />;
}
