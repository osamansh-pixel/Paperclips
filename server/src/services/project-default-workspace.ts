import { projectWorkspaces, type Db } from "@paperclipai/db";
import { and, asc, desc, eq } from "drizzle-orm";

type Reader = Db | Parameters<Parameters<Db["transaction"]>[0]>[0];

export async function resolveProjectDefaultWorkspaceId(db: Reader, input: {
  companyId: string;
  projectId: string;
}): Promise<string | null> {
  const [workspace] = await db.select({ id: projectWorkspaces.id }).from(projectWorkspaces)
    .where(and(eq(projectWorkspaces.companyId, input.companyId), eq(projectWorkspaces.projectId, input.projectId)))
    .orderBy(desc(projectWorkspaces.isPrimary), asc(projectWorkspaces.createdAt), asc(projectWorkspaces.id)).limit(1);
  return workspace?.id ?? null;
}
