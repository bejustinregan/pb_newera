import { Suspense } from "react";
import { GoogleButton } from "./google-button";

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-8 p-6">
      <div className="text-center">
        <div className="text-4xl" aria-hidden="true">🏸</div>
        <h1 className="mt-3 text-2xl font-semibold">PB New Era</h1>
        <p className="mt-1 text-sm opacity-70">
          Masuk untuk melihat jadwal dan ikut main
        </p>
      </div>

      <GoogleButton />

      <Suspense>
        <LoginError searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function LoginError({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  const { error } = await searchParams;
  if (!error) return null;

  return (
    <p className="rounded-lg bg-red-50 p-3 text-center text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
      Login gagal. Silakan coba lagi.
    </p>
  );
}
