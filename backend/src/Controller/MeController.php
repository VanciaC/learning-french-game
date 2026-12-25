<?php

namespace App\Controller;

use App\Dto\HeroResponse;
use App\Entity\User;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

class MeController extends AbstractController
{
    #[Route('/api/me', name: 'api_me', methods: ['GET'])]
    public function __invoke(#[CurrentUser] User $user): JsonResponse
    {
        $hero = $user->getHero();

        return $this->json([
            'id' => $user->getId(),
            'email' => $user->getEmail(),
            'coins' => $user->getCoins(),
            'hero' => null === $hero ? null : HeroResponse::fromHero($hero),
        ]);
    }
}
