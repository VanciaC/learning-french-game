<?php

namespace App\Controller;

use App\Entity\Quest;
use App\Entity\User;
use App\Exception\NotEnrolledException;
use App\Exception\QuestAlreadyCompletedException;
use App\Exception\QuestHasExercisesException;
use App\Service\QuestCompleter;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

final class QuestCompletionController extends AbstractController
{
    #[Route('/api/quests/{id:quest}/complete', name: 'api_quest_complete', methods: ['POST'])]
    public function __invoke(
        Quest $quest,
        #[CurrentUser] User $user,
        QuestCompleter $completer,
    ): JsonResponse {
        try {
            $completion = $completer->complete($user, $quest);
        } catch (QuestAlreadyCompletedException) {
            return $this->json(['error' => 'Quête déjà terminée'], Response::HTTP_CONFLICT);
        } catch (QuestHasExercisesException) {
            return $this->json(['error' => 'Cette quête se termine en faisant ses exercices'], Response::HTTP_CONFLICT);
        } catch (NotEnrolledException) {
            return $this->json(['error' => 'Tu ne suis pas ce parcours'], Response::HTTP_FORBIDDEN);
        }

        return $this->json([
            'coinsEarned' => $completion->getCoinsEarned(),
            'coins' => $user->getCoins(),
        ], Response::HTTP_CREATED);
    }
}
