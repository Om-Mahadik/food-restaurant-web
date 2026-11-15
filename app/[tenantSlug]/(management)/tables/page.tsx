import { redirect } from "next/navigation";

interface TablesPageProps {
  params: Promise<{
    tenantSlug: string;
  }>;
}

export default async function TablesPage({ params }: TablesPageProps) {
  const { tenantSlug } = await params;

  redirect(`/${tenantSlug}/tables/tables`);
}
