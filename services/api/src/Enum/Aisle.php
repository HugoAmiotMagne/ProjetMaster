<?php

declare(strict_types=1);

namespace App\Enum;

/** Rayon du magasin, utilisé pour regrouper la liste de courses. */
enum Aisle: string
{
    case FruitsVegetables = 'fruits_vegetables';
    case MeatFish = 'meat_fish';
    case DairyEggs = 'dairy_eggs';
    case Grocery = 'grocery';
    case Bakery = 'bakery';
    case Frozen = 'frozen';
    case Drinks = 'drinks';
    case Other = 'other';
}
