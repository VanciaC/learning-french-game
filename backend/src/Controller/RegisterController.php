<?php

namespace App\Controller;

use App\Dto\RegisterRequest;
use App\Entity\Course;
use App\Entity\Enrollment;
use App\Entity\User;
use App\Repository\UserRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use Symfony\Component\Routing\Attribute\Route;

class RegisterController extends AbstractController
{
    #[Route('/api/register', name: 'api_register', methods: ['POST'])]
    public function __invoke(
        #[MapRequestPayload] RegisterRequest $request,
        UserRepository $users,
        UserPasswordHasherInterface $hasher,
        EntityManagerInterface $em,
    ): JsonResponse {
        if ($users->findOneBy(['email' => $request->email])) {
            return $this->json(['error' => 'Cet email est déjà utilisé'], Response::HTTP_CONFLICT);
        }

        $user = new User();
        $user->setEmail($request->email);
        $user->setPassword($hasher->hashPassword($user, $request->password));

        $course = $em->getRepository(Course::class)->findOneBy(['code' => Course::DEFAULT_CODE])
            ?? throw new \LogicException('Parcours introuvable : as-tu chargé les fixtures ?');

        $em->persist($user);
        $em->persist(new Enrollment($user, $course));
        $em->flush();

        return $this->json(
            ['id' => $user->getId(), 'email' => $user->getEmail()],
            Response::HTTP_CREATED,
        );
    }
}