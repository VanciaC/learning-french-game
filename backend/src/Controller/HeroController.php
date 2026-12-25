<?php

namespace App\Controller;

use App\Dto\CreateHeroRequest;
use App\Dto\HeroResponse;
use App\Dto\UpdateHeroRequest;
use App\Entity\Hero;
use App\Entity\User;
use App\Exception\HaircutMismatchException;
use App\Exception\HeroAlreadyCreatedException;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

#[Route('/api/me/hero')]
final class HeroController extends AbstractController
{
    public function __construct(private readonly EntityManagerInterface $em)
    {
    }

    #[Route('', name: 'api_me_hero_create', methods: ['POST'])]
    public function create(#[MapRequestPayload] CreateHeroRequest $request, #[CurrentUser] User $user): JsonResponse
    {
        try {
            $hero = new Hero($request->name, $request->gender, $request->look);
            $user->welcomeHero($hero);
        } catch (HaircutMismatchException) {
            return $this->rejectHaircut();
        } catch (HeroAlreadyCreatedException) {
            return $this->json(['error' => 'Tu as déjà un personnage'], Response::HTTP_CONFLICT);
        }

        $this->em->flush();

        return $this->json(HeroResponse::fromHero($hero), Response::HTTP_CREATED);
    }

    #[Route('', name: 'api_me_hero_update', methods: ['PATCH'])]
    public function update(#[MapRequestPayload] UpdateHeroRequest $request, #[CurrentUser] User $user): JsonResponse
    {
        $hero = $user->getHero() ?? throw $this->createNotFoundException();

        try {
            $hero->changeLook($request->look);
        } catch (HaircutMismatchException) {
            return $this->rejectHaircut();
        }

        $hero->rename($request->name);
        $this->em->flush();

        return $this->json(HeroResponse::fromHero($hero));
    }

    private function rejectHaircut(): JsonResponse
    {
        return $this->json(
            ['error' => 'Cette coiffure n’existe pas pour ce personnage'],
            Response::HTTP_UNPROCESSABLE_ENTITY,
        );
    }
}
