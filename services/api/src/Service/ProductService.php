<?php

declare(strict_types=1);

namespace App\Service;

use App\Entity\Product;
use Doctrine\ORM\EntityManagerInterface;
use Psr\Log\LoggerInterface;
use Symfony\Contracts\Cache\CacheInterface;
use Symfony\Contracts\Cache\ItemInterface;
use Symfony\Contracts\HttpClient\Exception\ExceptionInterface;

/** Fiches produit : cache en base (table product) et dans Redis pour limiter les appels à Open Food Facts. */
class ProductService
{
    private const FRESH_FOR = '-30 days';
    private const REDIS_TTL = 3600;

    public function __construct(
        private readonly EntityManagerInterface $em,
        private readonly OpenFoodFactsClient $client,
        private readonly IngredientNormalizer $normalizer,
        private readonly CacheInterface $cache,
        private readonly LoggerInterface $logger,
    ) {
    }

    public function get(string $barcode): ?Product
    {
        if (1 !== preg_match('/^\d{8,14}$/', $barcode)) {
            return null;
        }

        $product = $this->em->find(Product::class, $barcode);
        if (null !== $product && $product->fetchedAt > new \DateTimeImmutable(self::FRESH_FOR)) {
            return $product;
        }

        try {
            // Le cache Redis mémorise aussi les produits inconnus (null) pendant une heure.
            $data = $this->cache->get('off_'.$barcode, function (ItemInterface $item) use ($barcode): ?array {
                $item->expiresAfter(self::REDIS_TTL);

                return $this->client->fetch($barcode);
            });
        } catch (ExceptionInterface $exception) {
            $this->logger->warning('Open Food Facts indisponible', ['barcode' => $barcode, 'error' => $exception->getMessage()]);

            return $product;
        }
        if (null === $data) {
            return $product;
        }

        $product ??= new Product();
        $product->barcode = $barcode;
        $product->name = mb_substr($data['name'], 0, 255);
        $product->brand = null === $data['brand'] ? null : mb_substr($data['brand'], 0, 255);
        $product->imageUrl = $data['imageUrl'];
        $product->nutriScore = $data['nutriScore'];
        $product->novaGroup = $data['novaGroup'];
        $product->ecoScore = $data['ecoScore'];
        $product->allergens = $data['allergens'];
        $product->additives = $data['additives'];
        $product->nutriments = $data['nutriments'];
        $product->quantityGrams = $data['quantityGrams'];
        $product->ingredient ??= $this->normalizer->match($product->name);
        $product->fetchedAt = new \DateTimeImmutable();

        $this->em->persist($product);
        $this->em->flush();

        return $product;
    }
}
