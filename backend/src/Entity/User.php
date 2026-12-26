<?php

namespace App\Entity;

use App\Enum\Wallpaper;
use App\Exception\HeroAlreadyCreatedException;
use App\Exception\NotEnoughCoinsException;
use App\Repository\UserRepository;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Security\Core\User\PasswordAuthenticatedUserInterface;
use Symfony\Component\Security\Core\User\UserInterface;

#[ORM\Entity(repositoryClass: UserRepository::class)]
#[ORM\UniqueConstraint(name: 'UNIQ_IDENTIFIER_EMAIL', fields: ['email'])]
class User implements UserInterface, PasswordAuthenticatedUserInterface
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(length: 180)]
    private ?string $email = null;

    /**
     * @var list<string> The user roles
     */
    #[ORM\Column]
    private array $roles = [];

    /**
     * @var string The hashed password
     */
    #[ORM\Column]
    private ?string $password = null;

    #[ORM\Column]
    private int $coins = 0;

    #[ORM\Column(length: 20, enumType: Wallpaper::class, options: ['default' => 'cream'])]
    private Wallpaper $wallpaper = Wallpaper::Cream;

    /** Null tant que Lucette n'a pas accueilli la nouvelle tête. */
    #[ORM\OneToOne(cascade: ['persist', 'remove'])]
    private ?Hero $hero = null;

    /** La dernière fois que la joueuse a laissé tomber la nuit. */
    #[ORM\Column(nullable: true)]
    private ?\DateTimeImmutable $nightFellAt = null;

    /** Null tant que la joueuse n'a pas ouvert le lien reçu par mail. */
    #[ORM\Column(nullable: true)]
    private ?\DateTimeImmutable $emailConfirmedAt = null;

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getEmail(): ?string
    {
        return $this->email;
    }

    public function setEmail(string $email): static
    {
        $this->email = $email;

        return $this;
    }

    /**
     * A visual identifier that represents this user.
     *
     * @see UserInterface
     */
    public function getUserIdentifier(): string
    {
        return (string) $this->email;
    }

    /**
     * @see UserInterface
     */
    public function getRoles(): array
    {
        $roles = $this->roles;
        // guarantee every user at least has ROLE_USER
        $roles[] = 'ROLE_USER';

        return array_unique($roles);
    }

    /**
     * @param list<string> $roles
     */
    public function setRoles(array $roles): static
    {
        $this->roles = $roles;

        return $this;
    }

    /**
     * @see PasswordAuthenticatedUserInterface
     */
    public function getPassword(): ?string
    {
        return $this->password;
    }

    public function setPassword(string $password): static
    {
        $this->password = $password;

        return $this;
    }

    /**
     * Ensure the session doesn't contain actual password hashes by CRC32C-hashing them, as supported since Symfony 7.3.
     */
    public function __serialize(): array
    {
        $data = (array) $this;
        $data["\0".self::class."\0password"] = hash('crc32c', $this->password);

        return $data;
    }

    #[\Deprecated]
    public function eraseCredentials(): void
    {
        // @deprecated, to be removed when upgrading to Symfony 8
    }

    public function hasConfirmedEmail(): bool
    {
        return null !== $this->emailConfirmedAt;
    }

    /** Ouvrir le lien deux fois ne change rien : la première date reste. */
    public function confirmEmail(): void
    {
        $this->emailConfirmedAt ??= new \DateTimeImmutable();
    }

    public function getCoins(): int
    {
        return $this->coins;
    }

    public function earnCoins(int $amount): void
    {
        if ($amount < 0) {
            throw new \InvalidArgumentException('Un gain ne peut pas être négatif.');
        }

        $this->coins += $amount;
    }

    public function spendCoins(int $amount): void
    {
        if ($amount < 0) {
            throw new \InvalidArgumentException('Une dépense ne peut pas être négative.');
        }

        if ($amount > $this->coins) {
            throw new NotEnoughCoinsException();
        }

        $this->coins -= $amount;
    }

    public function getNightFellAt(): ?\DateTimeImmutable
    {
        return $this->nightFellAt;
    }

    public function letNightFall(): void
    {
        $this->nightFellAt = new \DateTimeImmutable();
    }

    public function getWallpaper(): Wallpaper
    {
        return $this->wallpaper;
    }

    public function changeWallpaper(Wallpaper $wallpaper): void
    {
        $this->wallpaper = $wallpaper;
    }

    public function getHero(): ?Hero
    {
        return $this->hero;
    }

    public function welcomeHero(Hero $hero): void
    {
        if (null !== $this->hero) {
            throw new HeroAlreadyCreatedException();
        }

        $this->hero = $hero;
    }
}
