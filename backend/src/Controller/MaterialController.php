<?php

namespace App\Controller;

use App\Dto\MaterialResponse;
use App\Entity\Material;
use App\Entity\User;
use App\Enum\MaterialType;
use App\Repository\UserItemRepository;
use App\Repository\UserMaterialRepository;
use App\Service\MaterialPricer;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

final class MaterialController extends AbstractController
{
    #[Route('/api/materials', name: 'api_materials', methods: ['GET'])]
    public function index(
        #[CurrentUser] User $user,
        EntityManagerInterface $em,
        UserItemRepository $userItems,
        UserMaterialRepository $userMaterials,
        MaterialPricer $pricer,
    ): JsonResponse {
        $ownedItemCodes = $userItems->findOwnedItemCodes($user);
        $stock = $userMaterials->findStock($user);

        $capacities = [];
        foreach (MaterialType::cases() as $type) {
            $capacities[$type->value] = $type->getCapacityWith($ownedItemCodes);
        }

        return $this->json([
            'capacities' => $capacities,
            'materials' => array_map(
                fn (Material $material) => MaterialResponse::fromMaterial(
                    $material,
                    $pricer->getPrice($user, $material, $ownedItemCodes),
                    $ownedItemCodes,
                    $stock[$material->getId()] ?? [],
                ),
                // Le fil, les tissus du moins cher au plus cher, puis les boutons.
                $em->getRepository(Material::class)->findBy([], ['type' => 'DESC', 'price' => 'ASC']),
            ),
        ]);
    }
}
