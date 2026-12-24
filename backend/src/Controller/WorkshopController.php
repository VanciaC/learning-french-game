<?php

namespace App\Controller;

use App\Dto\WorkshopRequest;
use App\Entity\User;
use App\Exception\WallpaperNotOwnedException;
use App\Service\WallpaperChanger;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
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
        WallpaperChanger $changer,
    ): JsonResponse {
        try {
            $changer->change($user, $request->wallpaper);
        } catch (WallpaperNotOwnedException) {
            return $this->json(['error' => 'Achète d’abord ce papier peint à la mercerie'], Response::HTTP_CONFLICT);
        }

        return $this->json(['wallpaper' => $user->getWallpaper()]);
    }
}
