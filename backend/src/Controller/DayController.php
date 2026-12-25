<?php

namespace App\Controller;

use App\Dto\DayResponse;
use App\Entity\Course;
use App\Entity\User;
use App\Service\VillageDay;
use App\Service\VillageRound;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

final class DayController extends AbstractController
{
    #[Route('/api/courses/{code:course}/day', name: 'api_course_day', methods: ['GET'])]
    public function show(
        Course $course,
        #[CurrentUser] User $user,
        VillageDay $day,
        VillageRound $round,
    ): JsonResponse {
        return $this->json(new DayResponse($day->isNightFor($user), $round->findPlacesLeft($user, $course)));
    }
}
