import type { Metadata } from "next";
import DeleteAccountClient from "./DeleteAccountClient";

export const metadata: Metadata = { title: "Delete Account | FeetByFoot" };

export default async function DeleteAccountPage({
  searchParams,
}: {
  searchParams: Promise<{ deleted?: string }>;
}) {
  const sp = await searchParams;
  return <DeleteAccountClient deleted={sp?.deleted === "1"} />;
}
