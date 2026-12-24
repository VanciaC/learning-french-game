<?php

namespace App\Controller;

use App\Dto\PatternResponse;
use App\Entity\Pattern;
use App\Entity\User;
use App\Repository\UserItemRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

final class PatternController extends AbstractController
{
    #[Route('/api/patterns', name: 'api_patterns', methods: ['GET'])]
    public function index(
        #[CurrentUser] User $user,
        EntityManagerInterface $em,
        UserItemRepository $userItems,
    ): JsonResponse {
        $ownedItemCodes = $userItems->findOwnedItemCodes($user);

        return $this->json(array_map(
            fn (Pattern $pattern) => PatternResponse::fromPattern($pattern, $ownedItemCodes),
            $em->getRepository(Pattern::class)->findBy([], ['id' => 'ASC']),
        ));
    }
}
