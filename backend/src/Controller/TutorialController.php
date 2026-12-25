<?php

namespace App\Controller;

use App\Entity\User;
use App\Service\TutorialTracker;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

final class TutorialController extends AbstractController
{
    #[Route('/api/me/tutorial', name: 'api_me_tutorial', methods: ['GET'])]
    public function __invoke(#[CurrentUser] User $user, TutorialTracker $tracker): JsonResponse
    {
        return $this->json($tracker->track($user));
    }
}
