<?php

namespace App\Tests\Controller;

use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Lexik\Bundle\JWTAuthenticationBundle\Services\JWTTokenManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

class SavedWordControllerTest extends WebTestCase
{
    private KernelBrowser $client;
    /** @var array<string, string> */
    private array $tokens = [];

    protected function setUp(): void
    {
        $this->client = static::createClient();
        $container = static::getContainer();
        $em = $container->get(EntityManagerInterface::class);

        $em->createQuery('DELETE FROM '.User::class.' u')->execute();

        foreach (['joueuse', 'voisine'] as $name) {
            $user = new User();
            $user->setEmail($name.'@example.com');
            $user->setPassword('inutile-ici');
            $em->persist($user);
            $em->flush();
            $this->tokens[$name] = $container->get(JWTTokenManagerInterface::class)->create($user);
        }
    }

    public function testWordsAreKeptWithTheirContext(): void
    {
        $this->save('enjeu', ['definition' => ' Ce que l’on risque. ', 'nature' => 'nom masculin', 'context' => 'L’enjeu est grand.', 'place' => 'library']);
        self::assertResponseStatusCodeSame(201);
        $this->save('broyer du noir');

        $words = $this->list();

        self::assertSame(['broyer du noir', 'enjeu'], array_column($words, 'text'));
        self::assertSame(['Ce que l’on risque.', 'nom masculin', 'L’enjeu est grand.', 'library', false], [
            $words[1]['definition'], $words[1]['nature'], $words[1]['context'], $words[1]['place'], $words[1]['known'],
        ]);
    }

    public function testSameWordIsKeptOnce(): void
    {
        $this->save('ou');
        $this->save('ou');
        self::assertResponseStatusCodeSame(409);

        $this->save('où');
        self::assertResponseStatusCodeSame(201);
    }

    public function testWordCanBeLearnedAndRewritten(): void
    {
        $id = $this->save('enjeu');

        $this->send('PATCH', '/api/me/words/'.$id, ['definition' => 'Mes mots à moi', 'known' => true]);

        self::assertResponseIsSuccessful();
        self::assertSame(['Mes mots à moi', true], [$this->list()[0]['definition'], $this->list()[0]['known']]);
    }

    public function testWordCanBeRemoved(): void
    {
        $this->send('DELETE', '/api/me/words/'.$this->save('enjeu'));

        self::assertResponseStatusCodeSame(204);
        self::assertSame([], $this->list());
    }

    public function testNotebookIsPrivate(): void
    {
        $id = $this->save('enjeu');

        $this->send('PATCH', '/api/me/words/'.$id, ['definition' => 'Volé', 'known' => true], 'voisine');
        self::assertResponseStatusCodeSame(404);
        $this->send('DELETE', '/api/me/words/'.$id, [], 'voisine');
        self::assertResponseStatusCodeSame(404);

        self::assertSame([], $this->list('voisine'));
        self::assertCount(1, $this->list());
    }

    public function testRequestIsChecked(): void
    {
        $this->save('   ');
        self::assertResponseStatusCodeSame(422);
        $this->save(str_repeat('a', 121));
        self::assertResponseStatusCodeSame(422);
        $this->save('enjeu', ['place' => 'moon']);
        self::assertResponseStatusCodeSame(422);
    }

    private function save(string $text, array $details = []): ?int
    {
        $this->send('POST', '/api/me/words', ['text' => $text] + $details);

        return $this->responseData()['id'] ?? null;
    }

    private function list(string $player = 'joueuse'): array
    {
        $this->send('GET', '/api/me/words', [], $player);

        return $this->responseData();
    }

    private function send(string $method, string $uri, array $body = [], string $player = 'joueuse'): void
    {
        $this->client->jsonRequest($method, $uri, $body, [
            'HTTP_AUTHORIZATION' => 'Bearer '.$this->tokens[$player],
        ]);
    }

    private function responseData(): array
    {
        return json_decode(
            $this->client->getResponse()->getContent(),
            true,
            flags: JSON_THROW_ON_ERROR,
        );
    }
}
