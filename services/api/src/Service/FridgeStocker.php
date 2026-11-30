<?php

declare(strict_types=1);

namespace App\Service;

use App\Entity\FridgeItem;
use App\Entity\Ingredient;
use App\Entity\Product;
use App\Entity\User;
use App\Enum\AddedVia;
use Doctrine\ORM\EntityManagerInterface;

/** Ajoute des aliments au frigo virtuel (sans flush : l'appelant valide la transaction). */
class FridgeStocker
{
    public function __construct(private readonly EntityManagerInterface $em)
    {
    }

    public function add(User $user, string $label, ?Ingredient $ingredient, ?Product $product, ?float $grams, AddedVia $via): FridgeItem
    {
        $item = new FridgeItem();
        $item->setUser($user);
        $item->label = mb_substr($label, 0, 160);
        $item->ingredient = $ingredient ?? $product?->ingredient;
        $item->product = $product;
        $item->quantityGrams = $grams;
        $item->addedVia = $via;
        $this->em->persist($item);

        return $item;
    }
}
