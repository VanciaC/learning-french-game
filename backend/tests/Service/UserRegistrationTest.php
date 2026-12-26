<?php

namespace App\Tests\Service;

use App\Entity\User;
use App\Exception\MailNotSentException;
use App\Service\UserRegistration;
use Doctrine\DBAL\Connection;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Mailer\Exception\TransportException;
use Symfony\Component\Mailer\MailerInterface;

class UserRegistrationTest extends KernelTestCase
{
    public function testKeepsNoAccountWhenTheMailDoesNotLeave(): void
    {
        $mailer = $this->createStub(MailerInterface::class);
        $mailer->method('send')->willThrowException(new TransportException('Boîte aux lettres en panne'));
        static::getContainer()->set(MailerInterface::class, $mailer);
        static::getContainer()->get(EntityManagerInterface::class)->createQuery('DELETE FROM '.User::class.' u')->execute();

        try {
            static::getContainer()->get(UserRegistration::class)->register('nouvelle@example.com', 'motdepasse123');
            $this->fail('L’inscription aurait dû échouer.');
        } catch (MailNotSentException) {
            $count = static::getContainer()->get(Connection::class)->fetchOne('SELECT COUNT(*) FROM `user`');
            $this->assertSame(0, (int) $count);
        }
    }
}
