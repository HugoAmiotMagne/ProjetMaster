import Link from 'next/link';

const FEATURES = [
  ['Frigo virtuel', 'Ajoutez vos aliments par photo, à la voix, par code-barres ou à la main.'],
  ['Que puis-je cuisiner ?', 'Des recettes classées selon ce que vous avez et votre objectif.'],
  ['Liste de courses', 'Générée depuis votre planning, moins ce que contient déjà le frigo.'],
  ['Suivi', 'Calories et macros du jour et de la semaine, face à votre objectif.'],
];

export default function HomePage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-16">
      <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">FitFridge</p>
      <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">Mangez selon votre frigo et votre objectif.</h1>
      <p className="mt-4 max-w-2xl text-lg text-slate-600">
        La cuisine et la nutrition des sportifs, sans tableur : prise de masse, sèche, maintien ou endurance.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/register" className="rounded-lg bg-brand-600 px-5 py-3 font-semibold text-white hover:bg-brand-700">
          Créer un compte
        </Link>
        <Link href="/login" className="rounded-lg bg-white px-5 py-3 font-semibold ring-1 ring-slate-300 hover:bg-slate-100">
          Se connecter
        </Link>
      </div>
      <ul className="mt-12 grid gap-4 sm:grid-cols-2">
        {FEATURES.map(([title, text]) => (
          <li key={title} className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <h2 className="font-semibold">{title}</h2>
            <p className="mt-1 text-sm text-slate-600">{text}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
