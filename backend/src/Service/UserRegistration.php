<?php

namespace App\Service;

use App\Entity\Course;
use App\Entity\Enrollment;
use App\Entity\User;
use App\Exception\EmailAlreadyUsedException;
use App\Repository\UserRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

final readonly class UserRegistration
{
    public function __construct(
        private UserRepository $users,
        private UserPasswordHasherInterface $hasher,
        private EntityManagerInterface $em,
        private EmailConfirmation $confirmation,
    ) {
    }

    public function register(string $email, #[\SensitiveParameter] string $password): User
    {
        if ($this->users->findOneBy(['email' => $email])) {
            throw new EmailAlreadyUsedException();
        }

        $course = $this->em->getRepository(Course::class)->findOneBy(['code' => Course::DEFAULT_CODE])
            ?? throw new \LogicException('Parcours introuvable : as-tu lancé app:game:install ?');

        $user = new User();
        $user->setEmail($email);
        $user->setPassword($this->hasher->hashPassword($user, $password));

        // Tout ou rien : si le mail ne part pas, le compte n'est pas gardé, et on peut réessayer.
        $this->em->wrapInTransaction(function () use ($user, $course): void {
            $this->em->persist($user);
            $this->em->persist(new Enrollment($user, $course));
            $this->em->flush();

            $this->confirmation->sendTo($user);
        });

        return $user;
    }
}
