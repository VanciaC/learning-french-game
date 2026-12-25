<?php

namespace App\Controller;

use App\Dto\QuestResponse;
use App\Entity\Course;
use App\Entity\Quest;
use App\Entity\User;
use App\Repository\ExerciseRepository;
use App\Repository\QuestCompletionRepository;
use App\Repository\QuestRepository;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

final class QuestController extends AbstractController
{
    #[Route('/api/courses/{code:course}/quests', name: 'api_course_quests', methods: ['GET'])]
    public function index(
        Course $course,
        #[CurrentUser] User $user,
        QuestRepository $quests,
        QuestCompletionRepository $completions,
        ExerciseRepository $exercises,
    ): JsonResponse {
        $completedIds = $completions->findCompletedQuestIds($user, $course);
        $playableIds = $exercises->findQuestIdsWithExercises($course);

        return $this->json(array_map(
            fn (Quest $quest) => QuestResponse::fromQuest(
                $quest,
                in_array($quest->getId(), $completedIds, true),
                in_array($quest->getId(), $playableIds, true),
            ),
            $quests->findByCourse($course),
        ));
    }
}
