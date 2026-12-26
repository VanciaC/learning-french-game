<?php

namespace App\Controller;

use App\Dto\SavedWordResponse;
use App\Dto\SaveWordRequest;
use App\Dto\UpdateWordRequest;
use App\Entity\SavedWord;
use App\Entity\User;
use App\Repository\SavedWordRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

/** Les mots et les expressions du carnet. */
#[Route('/api/me/words')]
final class SavedWordController extends AbstractController
{
    public function __construct(
        private readonly SavedWordRepository $words,
        private readonly EntityManagerInterface $em,
    ) {
    }

    #[Route('', name: 'api_me_word_list', methods: ['GET'])]
    public function list(#[CurrentUser] User $user): JsonResponse
    {
        return $this->json(array_map(SavedWordResponse::fromWord(...), $this->words->findByUser($user)));
    }

    #[Route('', name: 'api_me_word_save', methods: ['POST'])]
    public function save(#[MapRequestPayload] SaveWordRequest $request, #[CurrentUser] User $user): JsonResponse
    {
        if ($this->words->has($user, $request->text)) {
            return $this->json(['error' => 'Ce mot est déjà dans ton carnet'], Response::HTTP_CONFLICT);
        }

        $word = new SavedWord($user, $request->text, $request->definition, $request->nature, $request->context, $request->place);
        $this->em->persist($word);
        $this->em->flush();

        return $this->json(SavedWordResponse::fromWord($word), Response::HTTP_CREATED);
    }

    #[Route('/{id}', name: 'api_me_word_update', methods: ['PATCH'], requirements: ['id' => '\d+'])]
    public function update(int $id, #[MapRequestPayload] UpdateWordRequest $request, #[CurrentUser] User $user): JsonResponse
    {
        $word = $this->findMine($id, $user);
        $word->define($request->definition);
        $request->known ? $word->markAsKnown() : $word->markForReview();
        $this->em->flush();

        return $this->json(SavedWordResponse::fromWord($word));
    }

    #[Route('/{id}', name: 'api_me_word_remove', methods: ['DELETE'], requirements: ['id' => '\d+'])]
    public function remove(int $id, #[CurrentUser] User $user): JsonResponse
    {
        $this->em->remove($this->findMine($id, $user));
        $this->em->flush();

        return $this->json(null, Response::HTTP_NO_CONTENT);
    }

    /** Le mot d'une autre joueuse répond 404, comme un mot qui n'existe pas : on ne dit pas qu'il est là. */
    private function findMine(int $id, User $user): SavedWord
    {
        return $this->words->findOneBy(['id' => $id, 'user' => $user]) ?? throw $this->createNotFoundException();
    }
}
