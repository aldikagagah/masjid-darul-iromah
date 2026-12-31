"use client";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center px-6 text-center">
      <div>
        <h1 className="text-2xl font-bold">Data tidak dapat dimuat</h1>
        <p className="mt-3 text-gray-600">
          Backend belum tersedia atau responsnya tidak dapat diproses.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 rounded-lg bg-primary-800 px-5 py-2 text-white"
        >
          Coba lagi
        </button>
      </div>
    </main>
  );
}

