<?php

namespace App\Tests\Service;

use App\Entity\User;
use App\Exception\MailNotSentException;
use App\Repository\UserRepository;
use App\Service\PasswordResetMailer;
use App\Service\PasswordResetter;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Mailer\Exception\TransportException;
use Symfony\Component\Mailer\MailerInterface;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use SymfonyCasts\Bundle\ResetPassword\Model\ResetPasswordToken;
use SymfonyCasts\Bundle\ResetPassword\ResetPasswordHelperInterface;

class PasswordResetterTest extends TestCase
{
    public function testForgetsTheRequestWhenTheMailDoesNotLeave(): void
    {
        $users = $this->createStub(UserRepository::class);
        $users->method('findOneBy')->willReturn((new User())->setEmail('etourdie@example.com'));

        $mailer = $this->createStub(MailerInterface::class);
        $mailer->method('send')->willThrowException(new TransportException('Boîte aux lettres en panne'));

        $links = $this->createMock(ResetPasswordHelperInterface::class);
        $links->method('generateResetToken')->willReturn(new ResetPasswordToken('un-lien', new \DateTimeImmutable('+1 hour'), time()));
        $links->expects($this->once())->method('removeResetRequest')->with('un-lien');

        $resetter = new PasswordResetter(
            $users,
            $links,
            new PasswordResetMailer($mailer, 'http://localhost:5173'),
            $this->createStub(UserPasswordHasherInterface::class),
        );

        $this->expectException(MailNotSentException::class);
        $resetter->sendLink('etourdie@example.com');
    }
}
