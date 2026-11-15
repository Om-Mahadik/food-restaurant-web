import { redirect } from "next/navigation";

interface MenuPageProps {
  params: Promise<{
    tenantSlug: string;
  }>;
}

export default async function MenuPage({ params }: MenuPageProps) {
  const { tenantSlug } = await params;

  redirect(`/${tenantSlug}/menu/items`);
}
