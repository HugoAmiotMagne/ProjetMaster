import type { Grade, Product } from '@fitfridge/shared-types';

import { Badge } from './ui';

const GRADE_COLORS: Record<Grade, string> = {
  a: 'bg-green-700',
  b: 'bg-lime-600',
  c: 'bg-yellow-500',
  d: 'bg-orange-500',
  e: 'bg-red-600',
};

const NOVA_LABELS: Record<number, string> = {
  1: 'Aliment brut ou peu transformé',
  2: 'Ingrédient culinaire transformé',
  3: 'Aliment transformé',
  4: 'Aliment ultra-transformé',
};

function Score({ label, grade }: { label: string; grade: Grade | null }) {
  return (
    <div className="flex items-center gap-2">
      <span
        className={`flex size-9 items-center justify-center rounded-lg text-base font-bold uppercase text-white ${grade ? GRADE_COLORS[grade] : 'bg-slate-400'}`}
        aria-hidden
      >
        {grade ?? '?'}
      </span>
      <span className="text-sm">
        <span className="block font-medium">{label}</span>
        <span className="text-slate-500">{grade ? grade.toUpperCase() : 'Non disponible'}</span>
      </span>
    </div>
  );
}

const ROWS: [keyof Product['nutriments'], string, string][] = [
  ['kcal', 'Énergie', 'kcal'],
  ['protein', 'Protéines', 'g'],
  ['carbs', 'Glucides', 'g'],
  ['sugars', 'dont sucres', 'g'],
  ['fat', 'Lipides', 'g'],
  ['saturatedFat', 'dont saturés', 'g'],
  ['fiber', 'Fibres', 'g'],
  ['salt', 'Sel', 'g'],
];

/** Fiche produit après scan : scores, allergènes, additifs et valeurs pour 100 g. */
export function ProductSheet({ product }: { product: Product }) {
  return (
    <div className="space-y-4">
      <div className="flex items-start gap-4">
        {product.imageUrl && (
          <img src={product.imageUrl} alt="" className="size-20 rounded-lg object-contain ring-1 ring-slate-200" />
        )}
        <div>
          <h3 className="text-lg font-semibold">{product.name}</h3>
          <p className="text-sm text-slate-500">
            {[product.brand, product.quantityGrams ? `${product.quantityGrams} g` : null, product.barcode].filter(Boolean).join(' · ')}
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Score label="Nutri-Score" grade={product.nutriScore} />
        <Score label="Score environnemental" grade={product.ecoScore} />
        <div className="text-sm">
          <span className="block font-medium">NOVA {product.novaGroup ?? '?'}</span>
          <span className="text-slate-500">{product.novaGroup ? NOVA_LABELS[product.novaGroup] : 'Non disponible'}</span>
        </div>
      </div>

      <div className="text-sm">
        <p className="mb-1 font-medium">Allergènes</p>
        {product.allergens.length > 0 ? (
          <div className="flex flex-wrap gap-1">
            {product.allergens.map((allergen) => (
              <Badge key={allergen} tone="bad">
                {allergen}
              </Badge>
            ))}
          </div>
        ) : (
          <p className="text-slate-500">Aucun allergène déclaré.</p>
        )}
      </div>

      <div className="text-sm">
        <p className="mb-1 font-medium">Additifs</p>
        {product.additives.length > 0 ? (
          <div className="flex flex-wrap gap-1">
            {product.additives.map((additive) => (
              <Badge key={additive} tone="warn">
                {additive}
              </Badge>
            ))}
          </div>
        ) : (
          <p className="text-slate-500">Aucun additif déclaré.</p>
        )}
      </div>

      <table className="w-full text-sm">
        <caption className="mb-1 text-left font-medium">Valeurs nutritionnelles pour 100 g</caption>
        <tbody>
          {ROWS.map(([key, label, unit]) => (
            <tr key={key} className="border-t border-slate-100">
              <th scope="row" className="py-1.5 text-left font-normal text-slate-600">
                {label}
              </th>
              <td className="py-1.5 text-right">{product.nutriments[key] === null ? '—' : `${product.nutriments[key]} ${unit}`}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-xs text-slate-500">Données Open Food Facts, susceptibles d&apos;être incomplètes.</p>
    </div>
  );
}
