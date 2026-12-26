<?php

namespace App\Tests\Service;

use App\Entity\Activity;
use App\Entity\Item;
use App\Entity\Material;
use App\Entity\Pattern;
use App\Entity\Quest;
use App\Service\GameInstaller;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;

class GameInstallerTest extends KernelTestCase
{
    public function testInstallingTwiceAddsNothing(): void
    {
        $before = $this->countRows();

        static::getContainer()->get(GameInstaller::class)->install();

        $this->assertSame($before, $this->countRows());
    }

    /**
     * @return array<string, int>
     */
    private function countRows(): array
    {
        $em = static::getContainer()->get(EntityManagerInterface::class);
        $counts = [];
        foreach ([Activity::class, Quest::class, Item::class, Material::class, Pattern::class] as $class) {
            $counts[$class] = $em->getRepository($class)->count();
        }

        return $counts;
    }
}
