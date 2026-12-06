import type { Metadata } from "next";
import { WishlistScreen } from "@/features/wishlist/WishlistScreen";

export const metadata: Metadata = { title: "Мой вишлист" };

export default async function WishlistPage({ params }: { params: Promise<{ groupId: string }> }) {
  const { groupId } = await params;
  return <WishlistScreen groupId={groupId} />;
}
