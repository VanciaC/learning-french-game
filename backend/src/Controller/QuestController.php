<?php

namespace App\Controller;

use App\Dto\QuestResponse;
use App\Entity\Course;
use App\Entity\Quest;
use App\Entity\User;
use App\Repository\QuestCompletionRepository;
use App\Repository\QuestRepository;
use App\Service\SeriesAllowance;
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
        SeriesAllowance $allowance,
    ): JsonResponse {
        $courseQuests = $quests->findByCourse($course);
        $completedIds = $completions->findCompletedQuestIds($user, $course);
        $left = $allowance->countLeftByQuest($user, $courseQuests);

        return $this->json(array_map(
            fn (Quest $quest) => QuestResponse::fromQuest(
                $quest,
                in_array($quest->getId(), $completedIds, true),
                $left[$quest->getId()],
                $allowance->findPayRate($quest, $left[$quest->getId()]),
            ),
            $courseQuests,
        ));
    }
}
