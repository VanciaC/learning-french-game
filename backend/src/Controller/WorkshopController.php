<?php

namespace App\Controller;

use App\Dto\WorkshopRequest;
use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

#[Route('/api/me/workshop')]
final class WorkshopController extends AbstractController
{
    #[Route('', name: 'api_me_workshop', methods: ['GET'])]
    public function show(#[CurrentUser] User $user): JsonResponse
    {
        return $this->json(['wallpaper' => $user->getWallpaper()]);
    }

    #[Route('', name: 'api_me_workshop_update', methods: ['PATCH'])]
    public function update(
        #[MapRequestPayload] WorkshopRequest $request,
        #[CurrentUser] User $user,
        EntityManagerInterface $em,
    ): JsonResponse {
        $user->changeWallpaper($request->wallpaper);
        $em->flush();

        return $this->json(['wallpaper' => $user->getWallpaper()]);
    }
}
