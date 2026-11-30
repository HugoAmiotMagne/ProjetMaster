<?php

declare(strict_types=1);

namespace App\Service;

use Symfony\Contracts\HttpClient\HttpClientInterface;

/**
 * Client de l'API Open Food Facts (v2).
 *
 * @see https://openfoodfacts.github.io/openfoodfacts-server/api/
 */
class OpenFoodFactsClient
{
    private const FIELDS = 'code,product_name,product_name_fr,brands,image_front_small_url,nutriscore_grade,nova_group,ecoscore_grade,allergens_tags,additives_tags,nutriments,product_quantity';

    public function __construct(
        private readonly HttpClientInterface $httpClient,
        private readonly string $offBaseUrl,
        private readonly string $offUserAgent,
    ) {
    }

    /**
     * @return array<string, mixed>|null Données normalisées, ou null si le produit est inconnu
     */
    public function fetch(string $barcode): ?array
    {
        $response = $this->httpClient->request('GET', \sprintf('%s/api/v2/product/%s', rtrim($this->offBaseUrl, '/'), $barcode), [
            'query' => ['fields' => self::FIELDS],
            // Open Food Facts demande un User-Agent identifiant l'application.
            'headers' => ['User-Agent' => $this->offUserAgent],
        ]);

        if (404 === $response->getStatusCode()) {
            return null;
        }
        $data = $response->toArray();
        if (1 !== (int) ($data['status'] ?? 0) || !\is_array($data['product'] ?? null)) {
            return null;
        }

        return self::normalize($data['product']);
    }

    /**
     * @param array<string, mixed> $product
     *
     * @return array<string, mixed>
     */
    public static function normalize(array $product): array
    {
        $nutriments = \is_array($product['nutriments'] ?? null) ? $product['nutriments'] : [];
        $number = static fn (string $key): ?float => is_numeric($nutriments[$key] ?? null) ? (float) $nutriments[$key] : null;
        $grade = static function (mixed $value): ?string {
            $value = \is_string($value) ? strtolower($value) : '';

            return \in_array($value, ['a', 'b', 'c', 'd', 'e'], true) ? $value : null;
        };
        $tags = static fn (mixed $list): array => array_values(array_map(
            static fn (string $tag): string => preg_replace('/^[a-z]{2}:/', '', $tag) ?? $tag,
            array_filter(\is_array($list) ? $list : [], 'is_string'),
        ));
        $nova = $product['nova_group'] ?? null;

        return [
            'name' => trim((string) ($product['product_name_fr'] ?? '')) ?: trim((string) ($product['product_name'] ?? '')) ?: 'Produit sans nom',
            'brand' => trim((string) ($product['brands'] ?? '')) ?: null,
            'imageUrl' => \is_string($product['image_front_small_url'] ?? null) ? $product['image_front_small_url'] : null,
            'nutriScore' => $grade($product['nutriscore_grade'] ?? null),
            'novaGroup' => is_numeric($nova) && $nova >= 1 && $nova <= 4 ? (int) $nova : null,
            'ecoScore' => $grade($product['ecoscore_grade'] ?? null),
            'allergens' => $tags($product['allergens_tags'] ?? []),
            'additives' => array_map('strtoupper', $tags($product['additives_tags'] ?? [])),
            'quantityGrams' => is_numeric($product['product_quantity'] ?? null) ? (float) $product['product_quantity'] : null,
            'nutriments' => [
                'kcal' => $number('energy-kcal_100g'),
                'protein' => $number('proteins_100g'),
                'carbs' => $number('carbohydrates_100g'),
                'sugars' => $number('sugars_100g'),
                'fat' => $number('fat_100g'),
                'saturatedFat' => $number('saturated-fat_100g'),
                'fiber' => $number('fiber_100g'),
                'salt' => $number('salt_100g'),
            ],
        ];
    }
}
