<?php

namespace App\Controller;

use App\Dto\AnswerRequest;
use App\Dto\ClaimRequest;
use App\Dto\SeriesResponse;
use App\Entity\Quest;
use App\Entity\Series;
use App\Entity\User;
use App\Exception\ExerciseAlreadyAnsweredException;
use App\Exception\NoExerciseException;
use App\Exception\NotEnrolledException;
use App\Exception\NothingToClaimException;
use App\Exception\PlaceClosedException;
use App\Exception\SeriesInProgressException;
use App\Exception\UnknownChoiceException;
use App\Exception\UnknownExerciseException;
use App\Repository\SeriesRepository;
use App\Service\AnswerClaimer;
use App\Service\AnswerRecorder;
use App\Service\SeriesAllowance;
use App\Service\SeriesStarter;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

final class SeriesController extends AbstractController
{
    public function __construct(private readonly SeriesAllowance $allowance)
    {
    }

    #[Route('/api/quests/{id:quest}/series', name: 'api_quest_series', methods: ['GET'])]
    public function latest(Quest $quest, #[CurrentUser] User $user, SeriesRepository $repository): JsonResponse
    {
        $series = $repository->findLatest($user, $quest);

        return $this->json([
            'series' => $series ? SeriesResponse::fromSeries($series) : null,
            'paidSeriesLeft' => $this->allowance->countLeft($user, $quest),
        ]);
    }

    #[Route('/api/quests/{id:quest}/series', name: 'api_quest_series_start', methods: ['POST'])]
    public function start(Quest $quest, #[CurrentUser] User $user, SeriesStarter $starter): JsonResponse
    {
        try {
            $series = $starter->start($user, $quest);
        } catch (NotEnrolledException) {
            return $this->json(['error' => 'Tu ne suis pas ce parcours'], Response::HTTP_FORBIDDEN);
        } catch (SeriesInProgressException) {
            return $this->json(['error' => 'Finis d’abord ta série en cours'], Response::HTTP_CONFLICT);
        } catch (PlaceClosedException) {
            return $this->json(['error' => 'Ce lieu rouvre la nuit, ou demain matin'], Response::HTTP_CONFLICT);
        } catch (NoExerciseException) {
            return $this->json(['error' => 'Il n’y a pas encore d’exercice ici'], Response::HTTP_NOT_FOUND);
        }

        return $this->json([
            'series' => SeriesResponse::fromSeries($series),
            'paidSeriesLeft' => $this->allowance->countLeft($user, $quest),
        ], Response::HTTP_CREATED);
    }

    #[Route('/api/series/{id:series}/claims', name: 'api_series_claim', methods: ['POST'])]
    public function claim(
        Series $series,
        #[MapRequestPayload] ClaimRequest $request,
        #[CurrentUser] User $user,
        AnswerClaimer $claimer,
    ): JsonResponse {
        if ($series->getUser() !== $user) {
            throw $this->createNotFoundException();
        }

        try {
            $claimer->claim($user, $series, $request->exerciseId);
        } catch (UnknownExerciseException) {
            throw $this->createNotFoundException();
        } catch (NothingToClaimException) {
            return $this->json(['error' => 'Cette réponse ne se corrige pas'], Response::HTTP_CONFLICT);
        } catch (NotEnrolledException) {
            return $this->json(['error' => 'Tu ne suis pas ce parcours'], Response::HTTP_FORBIDDEN);
        }

        return $this->progress($series, $user);
    }

    #[Route('/api/series/{id:series}/answers', name: 'api_series_answer', methods: ['POST'])]
    public function answer(
        Series $series,
        #[MapRequestPayload] AnswerRequest $request,
        #[CurrentUser] User $user,
        AnswerRecorder $recorder,
    ): JsonResponse {
        if ($series->getUser() !== $user) {
            throw $this->createNotFoundException();
        }

        try {
            $recorder->record($user, $series, $request->exerciseId, $request->answer);
        } catch (UnknownExerciseException) {
            throw $this->createNotFoundException();
        } catch (ExerciseAlreadyAnsweredException) {
            return $this->json(['error' => 'Tu as déjà répondu à cette phrase'], Response::HTTP_CONFLICT);
        } catch (UnknownChoiceException) {
            return $this->json(['error' => 'Cette réponse n’est pas proposée'], Response::HTTP_UNPROCESSABLE_ENTITY);
        } catch (NotEnrolledException) {
            return $this->json(['error' => 'Tu ne suis pas ce parcours'], Response::HTTP_FORBIDDEN);
        }

        return $this->progress($series, $user);
    }

    private function progress(Series $series, User $user): JsonResponse
    {
        return $this->json([
            'series' => SeriesResponse::fromSeries($series),
            'paidSeriesLeft' => $this->allowance->countLeft($user, $series->getQuest()),
            'coins' => $user->getCoins(),
        ]);
    }
}
