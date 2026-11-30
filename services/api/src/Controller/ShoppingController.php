<?php

declare(strict_types=1);

namespace App\Controller;

use App\Dto\GenerateShoppingInput;
use App\Dto\ScanInput;
use App\Entity\ShoppingList;
use App\Enum\AddedVia;
use App\Service\FridgeStocker;
use App\Service\ProductService;
use App\Service\ShoppingListGenerator;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;

final class ShoppingController extends ApiController
{
    private const GROUPS = ['shopping:read', 'ingredient:read', 'product:read', 'fridge:read'];

    /** Génère la liste depuis le planning des repas, moins le contenu du frigo. */
    #[Route('/api/shopping/generate', methods: ['POST'])]
    public function generate(#[MapRequestPayload] GenerateShoppingInput $input, ShoppingListGenerator $generator): JsonResponse
    {
        \assert(null !== $input->from && null !== $input->to);
        $list = $generator->generate($this->currentUser(), $input->from, $input->to);

        return $this->json($list, Response::HTTP_CREATED, context: ['groups' => self::GROUPS]);
    }

    /** Produit scanné en magasin : coché dans la liste et ajouté au frigo. */
    #[Route('/api/shopping/{id}/scan', methods: ['POST'], requirements: ['id' => '\d+'])]
    public function scan(
        int $id,
        #[MapRequestPayload] ScanInput $input,
        EntityManagerInterface $em,
        ProductService $products,
        FridgeStocker $stocker,
    ): JsonResponse {
        $user = $this->currentUser();
        $list = $em->getRepository(ShoppingList::class)->findOneBy(['id' => $id, 'user' => $user]);
        if (null === $list) {
            throw $this->createNotFoundException();
        }
        $product = $products->get($input->barcode);
        if (null === $product) {
            throw $this->createNotFoundException('Produit inconnu.');
        }

        $matched = null;
        if (null !== $product->ingredient) {
            foreach ($list->getItems() as $item) {
                if (!$item->checked && $item->ingredient === $product->ingredient) {
                    $item->checked = true;
                    $matched = $item;
                    break;
                }
            }
        }
        $fridgeItem = $stocker->add($user, $product->name, $product->ingredient, $product, $product->quantityGrams ?? $matched?->grams, AddedVia::Shopping);
        $em->flush();

        return $this->json(
            ['product' => $product, 'matchedItem' => $matched, 'fridgeItem' => $fridgeItem],
            context: ['groups' => self::GROUPS],
        );
    }
}
