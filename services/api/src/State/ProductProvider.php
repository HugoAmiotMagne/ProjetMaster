<?php

declare(strict_types=1);

namespace App\State;

use ApiPlatform\Metadata\Operation;
use ApiPlatform\State\ProviderInterface;
use App\Entity\Product;
use App\Service\ProductService;

/**
 * Fiche produit : lue en base, sinon récupérée auprès d'Open Food Facts.
 *
 * @implements ProviderInterface<Product>
 */
final class ProductProvider implements ProviderInterface
{
    public function __construct(private readonly ProductService $products)
    {
    }

    public function provide(Operation $operation, array $uriVariables = [], array $context = []): ?Product
    {
        return $this->products->get((string) ($uriVariables['barcode'] ?? ''));
    }
}
