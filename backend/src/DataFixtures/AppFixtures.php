<?php

namespace App\DataFixtures;

use App\Service\GameInstaller;
use Doctrine\Bundle\FixturesBundle\Fixture;
use Doctrine\Persistence\ObjectManager;

/** Vide la base, puis installe le même jeu qu'en production. */
class AppFixtures extends Fixture
{
    public function __construct(private readonly GameInstaller $installer)
    {
    }

    public function load(ObjectManager $manager): void
    {
        $this->installer->install();
    }
}
