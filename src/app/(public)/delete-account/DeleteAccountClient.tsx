"use client";

import { useState } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { httpClient } from "@/lib/httpClient";
import { API_BASE_URL } from "@/constants/apis";

export default function DeleteAccountClient({ deleted }: { deleted: boolean }) {
  const { data: session, status } = useSession();
  const [confirming, setConfirming] = useState(false);
  const [typed, setTyped] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loggedIn = !!(session as any)?.accessToken;
  const isAdmin = (session?.user as any)?.role === "admin";

  const onDelete = async () => {
    setError("");
    setLoading(true);
    try {
      await httpClient.request({
        url: `${API_BASE_URL}/auth/account`,
        method: "DELETE",
        requiresAuth: true,
      } as any);
      await signOut({ callbackUrl: "/delete-account?deleted=1" });
    } catch (e: any) {
      setError(
        e?.response?.data?.message ||
          e?.message ||
          "Something went wrong. Please try again or email info@feetbyfoot.com.",
      );
      setLoading(false);
    }
  };

  return (
    <main className="w-full bg-white">
      <div className="mx-auto max-w-3xl px-4 pt-12 pb-16 text-gray-800">
        <h1 className="mb-6 text-center text-2xl font-semibold text-gray-900">
          Delete your Feet By Foot account
        </h1>

        {deleted ? (
          <div className="rounded border border-green-300 bg-green-50 p-4 text-green-800">
            Your account has been deleted. Thank you for shopping with Feet By Foot.
          </div>
        ) : (
          <>
            <p className="mb-4">
              You can delete your Feet By Foot account at any time, from this page or
              from the Feet By Foot app (Profile &gt; Delete account).
            </p>

            <h2 className="mt-6 mb-2 text-lg font-semibold">What is deleted</h2>
            <ul className="mb-4 list-disc pl-6">
              <li>Your profile: name, email address and phone number</li>
              <li>Your saved addresses</li>
              <li>Your cart and wishlist</li>
              <li>Your login sessions and app notification settings</li>
            </ul>

            <h2 className="mt-6 mb-2 text-lg font-semibold">What is kept, and why</h2>
            <p className="mb-4">
              Records of orders you placed (order details, delivery address and
              invoices) are kept as required by Indian tax (GST) and accounting
              laws, for up to 8 years. They are no longer linked to a usable account.
            </p>

            <h2 className="mt-6 mb-2 text-lg font-semibold">Delete now</h2>
            {status === "loading" ? (
              <p>Loading…</p>
            ) : !loggedIn ? (
              <div>
                <p className="mb-3">Please log in to the account you want to delete.</p>
                <Link
                  href={`/login?redirect=${encodeURIComponent("/delete-account")}`}
                  className="inline-block rounded bg-gray-900 px-5 py-2 text-white"
                >
                  Log in to delete your account
                </Link>
              </div>
            ) : isAdmin ? (
              <p className="text-red-700">Admin accounts cannot be deleted from this page.</p>
            ) : !confirming ? (
              <button
                onClick={() => setConfirming(true)}
                className="rounded bg-red-600 px-5 py-2 text-white"
              >
                Delete my account
              </button>
            ) : (
              <div className="rounded border border-red-300 bg-red-50 p-4">
                <p className="mb-3 font-medium text-red-800">
                  This cannot be undone. Type DELETE to confirm.
                </p>
                <input
                  value={typed}
                  onChange={(e) => setTyped(e.target.value)}
                  className="mb-3 w-full rounded border border-gray-300 px-3 py-2"
                  placeholder="DELETE"
                />
                <div className="flex gap-3">
                  <button
                    disabled={typed.trim() !== "DELETE" || loading}
                    onClick={onDelete}
                    className="rounded bg-red-600 px-5 py-2 text-white disabled:opacity-50"
                  >
                    {loading ? "Deleting…" : "Permanently delete"}
                  </button>
                  <button
                    onClick={() => { setConfirming(false); setTyped(""); }}
                    className="rounded border border-gray-300 px-5 py-2"
                  >
                    Cancel
                  </button>
                </div>
                {error && <p className="mt-3 text-red-700">{error}</p>}
              </div>
            )}

            <p className="mt-8 text-sm text-gray-600">
              You can also ask us to delete your account by emailing{" "}
              <a href="mailto:info@feetbyfoot.com" className="underline">
                info@feetbyfoot.com
              </a>{" "}
              from your registered email address. We will delete it within 7 days.
            </p>
          </>
        )}
      </div>
    </main>
  );
}
