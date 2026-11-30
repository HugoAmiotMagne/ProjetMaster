'use client';

import type { Ingredient } from '@fitfridge/shared-types';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useId, useState } from 'react';

import { api } from '@/lib/api';

import { Input } from './ui';

/** Recherche d'un ingrédient de référence, avec saisie différée pour limiter les requêtes. */
export function IngredientPicker({ label, onPick }: { label: string; onPick: (ingredient: Ingredient) => void }) {
  const inputId = useId();
  const [text, setText] = useState('');
  const [term, setTerm] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setTerm(text.trim()), 250);
    return () => clearTimeout(timer);
  }, [text]);

  const results = useQuery({
    queryKey: ['ingredients', term],
    queryFn: () => api.searchIngredients(term),
    enabled: term.length >= 2,
  });

  return (
    <div className="text-sm">
      <label htmlFor={inputId} className="mb-1 block font-medium text-slate-700">
        {label}
      </label>
      <Input id={inputId} type="search" value={text} placeholder="Riz, poulet, tomate…" onChange={(event) => setText(event.target.value)} />
      {term.length >= 2 && (
        <ul className="mt-1 max-h-48 overflow-auto rounded-lg border border-slate-200 bg-white">
          {results.isPending && <li className="px-3 py-2 text-slate-500">Recherche…</li>}
          {results.data?.length === 0 && <li className="px-3 py-2 text-slate-500">Aucun ingrédient trouvé.</li>}
          {results.data?.map((ingredient) => (
            <li key={ingredient.id}>
              <button
                type="button"
                className="flex min-h-10 w-full items-center justify-between px-3 py-2 text-left hover:bg-slate-100"
                onClick={() => {
                  onPick(ingredient);
                  setText('');
                  setTerm('');
                }}
              >
                <span>{ingredient.name}</span>
                <span className="text-xs text-slate-500">{Math.round(ingredient.kcalPer100g)} kcal/100 g</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
