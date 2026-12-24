<?php

namespace App\Controller;

use App\Dto\CreationResponse;
use App\Dto\StartCreationRequest;
use App\Entity\Material;
use App\Entity\Pattern;
use App\Entity\User;
use App\Enum\MaterialType;
use App\Exception\MissingButtonColorException;
use App\Exception\NotEnoughMaterialException;
use App\Exception\PatternLockedException;
use App\Exception\WorkbenchFullException;
use App\Repository\CreationRepository;
use App\Service\CreationStarter;
use App\Service\Workbench;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

final class CreationController extends AbstractController
{
    #[Route('/api/me/creations', name: 'api_me_creations', methods: ['GET'])]
    public function index(#[CurrentUser] User $user, CreationRepository $creations, Workbench $workbench): JsonResponse
    {
        return $this->json([
            'capacity' => $workbench->getCapacityFor($user),
            'creations' => array_map(
                CreationResponse::fromCreation(...),
                $creations->findByUser($user),
            ),
        ]);
    }

    #[Route('/api/patterns/{id:pattern}/start', name: 'api_pattern_start', methods: ['POST'])]
    public function start(
        Pattern $pattern,
        #[MapRequestPayload] StartCreationRequest $request,
        #[CurrentUser] User $user,
        EntityManagerInterface $em,
        CreationStarter $starter,
    ): JsonResponse {
        $fabric = $em->getRepository(Material::class)->findOneBy([
            'id' => $request->fabricId,
            'type' => MaterialType::Fabric,
        ]);
        if (null === $fabric) {
            return $this->json(['error' => 'Ce tissu n’existe pas'], Response::HTTP_NOT_FOUND);
        }

        try {
            $creation = $starter->start(
                $user,
                $pattern,
                $fabric,
                $request->color,
                $request->accentColor,
                $request->threadColor,
                $request->buttonColor,
            );
        } catch (PatternLockedException) {
            return $this->json(['error' => 'Il te manque un outil pour ce modèle'], Response::HTTP_CONFLICT);
        } catch (WorkbenchFullException) {
            return $this->json(['error' => 'Finis d’abord un vêtement commencé'], Response::HTTP_CONFLICT);
        } catch (NotEnoughMaterialException) {
            return $this->json(['error' => 'Il te manque du tissu, du fil ou des boutons'], Response::HTTP_CONFLICT);
        } catch (MissingButtonColorException) {
            return $this->json(['error' => 'Choisis la couleur des boutons'], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        return $this->json(CreationResponse::fromCreation($creation), Response::HTTP_CREATED);
    }
}
