<?php

namespace App\Controller;

use App\Entity\Course;
use App\Entity\User;
use App\Service\ProgressBook;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

final class ProgressController extends AbstractController
{
    #[Route('/api/courses/{code:course}/progress', name: 'api_course_progress', methods: ['GET'])]
    public function __invoke(Course $course, #[CurrentUser] User $user, ProgressBook $book): JsonResponse
    {
        return $this->json($book->read($user, $course));
    }
}
