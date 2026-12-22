<?php

namespace App\Controller;

use App\Entity\Course;
use App\Repository\QuestRepository;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;

final class QuestController extends AbstractController
{
    #[Route('/api/courses/{code:course}/quests', name: 'api_course_quests', methods: ['GET'])]
    public function index(Course $course, QuestRepository $quests): JsonResponse
    {
        return $this->json(
            $quests->findByCourse($course),
            context: ['groups' => ['quest:read']],
        );
    }
}