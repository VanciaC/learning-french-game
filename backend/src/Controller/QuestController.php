<?php

namespace App\Controller;

use App\Repository\QuestRepository;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/quests', name: 'api_quests')]
final class QuestController extends AbstractController
{
    #[Route('', name: 'index', methods: ['GET'])]
    public function index(QuestRepository $questRepository): JsonResponse
    {
        return $this->json($questRepository->findAll());
    }
}
