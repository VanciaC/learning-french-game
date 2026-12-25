<?php

namespace App\Controller;

use App\Dto\DayResponse;
use App\Entity\Course;
use App\Entity\User;
use App\Exception\RoundNotFinishedException;
use App\Service\VillageDay;
use App\Service\VillageRound;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

#[Route('/api/courses/{code:course}/day')]
final class DayController extends AbstractController
{
    public function __construct(
        private readonly VillageDay $day,
        private readonly VillageRound $round,
    ) {
    }

    #[Route('', name: 'api_course_day', methods: ['GET'])]
    public function show(Course $course, #[CurrentUser] User $user): JsonResponse
    {
        return $this->json(new DayResponse($this->day->isNightFor($user), $this->round->findPlacesLeft($user, $course)));
    }

    #[Route('/end', name: 'api_course_day_end', methods: ['POST'])]
    public function end(Course $course, #[CurrentUser] User $user): JsonResponse
    {
        try {
            $this->round->endDay($user, $course);
        } catch (RoundNotFinishedException) {
            return $this->json(['error' => 'Finis d’abord ta tournée du village'], Response::HTTP_CONFLICT);
        }

        return $this->show($course, $user);
    }
}
