import type { Grade, Product } from '@fitfridge/shared-types';
import { Image, Text, View } from 'react-native';

import { Badge, colors, styles } from './ui';

const GRADE_COLORS: Record<Grade, string> = { a: '#15803d', b: '#65a30d', c: '#eab308', d: '#f97316', e: '#dc2626' };

const NOVA_LABELS: Record<number, string> = {
  1: 'Brut ou peu transformé',
  2: 'Ingrédient culinaire',
  3: 'Transformé',
  4: 'Ultra-transformé',
};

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

function Score({ label, grade }: { label: string; grade: Grade | null }) {
  return (
    <View style={{ alignItems: 'center', flex: 1 }} accessible accessibilityLabel={`${label} : ${grade ? grade.toUpperCase() : 'non disponible'}`}>
      <View
        style={{
          width: 44,
          height: 44,
          borderRadius: 10,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: grade ? GRADE_COLORS[grade] : '#94a3b8',
        }}
      >
        <Text style={{ color: '#fff', fontSize: 20, fontWeight: '800' }}>{grade ? grade.toUpperCase() : '?'}</Text>
      </View>
      <Text style={[styles.mutedText, { marginTop: 4, textAlign: 'center' }]}>{label}</Text>
    </View>
  );
}

/** Fiche produit après scan : scores, allergènes, additifs et valeurs pour 100 g. */
export function ProductSheet({ product }: { product: Product }) {
  return (
    <View style={{ gap: 14 }}>
      <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
        {product.imageUrl ? (
          <Image source={{ uri: product.imageUrl }} style={{ width: 72, height: 72, borderRadius: 8 }} resizeMode="contain" accessibilityIgnoresInvertColors />
        ) : null}
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{product.name}</Text>
          <Text style={styles.mutedText}>
            {[product.brand, product.quantityGrams ? `${product.quantityGrams} g` : null].filter(Boolean).join(' · ')}
          </Text>
        </View>
      </View>

      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Score label="Nutri-Score" grade={product.nutriScore} />
        <Score label="Environnement" grade={product.ecoScore} />
        <View style={{ alignItems: 'center', flex: 1 }} accessible>
          <View style={{ width: 44, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.text }}>
            <Text style={{ color: '#fff', fontSize: 20, fontWeight: '800' }}>{product.novaGroup ?? '?'}</Text>
          </View>
          <Text style={[styles.mutedText, { marginTop: 4, textAlign: 'center' }]}>
            NOVA{product.novaGroup ? ` · ${NOVA_LABELS[product.novaGroup]}` : ''}
          </Text>
        </View>
      </View>

      <View>
        <Text style={styles.label}>Allergènes</Text>
        {product.allergens.length > 0 ? (
          <View style={styles.row}>
            {product.allergens.map((allergen) => (
              <Badge key={allergen} label={allergen} tone="bad" />
            ))}
          </View>
        ) : (
          <Text style={styles.mutedText}>Aucun allergène déclaré.</Text>
        )}
      </View>

      <View>
        <Text style={styles.label}>Additifs</Text>
        {product.additives.length > 0 ? (
          <View style={styles.row}>
            {product.additives.map((additive) => (
              <Badge key={additive} label={additive} tone="warn" />
            ))}
          </View>
        ) : (
          <Text style={styles.mutedText}>Aucun additif déclaré.</Text>
        )}
      </View>

      <View>
        <Text style={styles.label}>Pour 100 g</Text>
        {ROWS.map(([key, label, unit]) => (
          <View key={key} style={[styles.between, { paddingVertical: 4 }]}>
            <Text style={styles.mutedText}>{label}</Text>
            <Text style={styles.body}>{product.nutriments[key] === null ? '—' : `${product.nutriments[key]} ${unit}`}</Text>
          </View>
        ))}
      </View>
      <Text style={[styles.mutedText, { fontSize: 12 }]}>Données Open Food Facts, susceptibles d&apos;être incomplètes.</Text>
    </View>
  );
}
