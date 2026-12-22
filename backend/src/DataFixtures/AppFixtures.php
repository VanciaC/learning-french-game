<?php

namespace App\DataFixtures;

use App\Entity\Quest;
use Doctrine\Bundle\FixturesBundle\Fixture;
use Doctrine\Persistence\ObjectManager;

class AppFixtures extends Fixture
{
    public function load(ObjectManager $manager): void
    {
        $quests = [
            ['Les connecteurs logiques', 'Complète 6 phrases avec le bon connecteur.', 'connecteurs', 5],
            ['Synthèse express', 'Rédige une synthèse de 220 à 240 mots.', 'écrit', 15],
            ['Exposé du jury', 'Prépare un plan pour un exposé de 10 minutes.', 'oral', 10],
        ];

        foreach ($quests as [$title, $description, $skill, $reward]) {
            $quest = (new Quest())
                ->setTitle($title)
                ->setDescription($description)
                ->setSkill($skill)
                ->setRewardCoins($reward);
                
            $manager->persist($quest);
        }

        $manager->flush();
    }
}
