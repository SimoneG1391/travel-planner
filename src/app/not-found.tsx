import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <h1 className="text-2xl font-bold">Viaggio non trovato</h1>
      <p className="mt-2 text-slate-500">Forse è stato eliminato.</p>
      <Link href="/" className="mt-6 inline-block text-brand-700 hover:underline">
        Torna ai tuoi viaggi
      </Link>
    </div>
  );
}
