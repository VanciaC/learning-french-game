<?php

namespace App\Service;

use App\Dto\StartCreationRequest;
use App\Entity\Material;
use App\Entity\Pattern;
use App\Enum\MaterialType;
use App\Exception\UnknownFabricException;
use App\ValueObject\GarmentPlan;
use App\ValueObject\MaterialNeed;
use Doctrine\ORM\EntityManagerInterface;

/**
 * Prépare un vêtement : ce qu'on veut coudre, et les matières qu'il faut.
 */
final readonly class GarmentPlanner
{
    public function __construct(
        private EntityManagerInterface $em,
    ) {
    }

    public function plan(Pattern $pattern, StartCreationRequest $request): GarmentPlan
    {
        $fabric = $this->em->getRepository(Material::class)->findOneBy([
            'id' => $request->fabricId,
            'type' => MaterialType::Fabric,
        ]) ?? throw new UnknownFabricException();

        return new GarmentPlan(
            $pattern,
            $fabric,
            $request->color,
            $request->accentColor,
            $request->threadColor,
            $request->buttonColor,
        );
    }

    /**
     * @return list<MaterialNeed>
     */
    public function listNeeds(GarmentPlan $plan): array
    {
        $needs = [new MaterialNeed($plan->fabric, $plan->color, 1)];

        if (null !== $plan->accentColor) {
            $needs[] = new MaterialNeed($plan->fabric, $plan->accentColor, 1);
        }

        $needs[] = new MaterialNeed(
            $this->findMaterial(MaterialType::Thread),
            $plan->threadColor,
            $plan->pattern->getSpoolsWith($plan->fabric),
        );

        if (null !== $plan->buttonColor) {
            $needs[] = new MaterialNeed(
                $this->findMaterial(MaterialType::Button),
                $plan->buttonColor,
                $plan->pattern->getButtons(),
            );
        }

        return $needs;
    }

    private function findMaterial(MaterialType $type): Material
    {
        return $this->em->getRepository(Material::class)->findOneBy(['type' => $type])
            ?? throw new \LogicException(sprintf('Il manque « %s » dans la table material.', $type->value));
    }
}
