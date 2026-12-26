<?php

namespace App\Service;

use App\Entity\User;
use App\Exception\ExpiredLinkException;
use Symfony\Component\HttpFoundation\UriSigner;

/**
 * Le lien porte le numéro du compte, une date de fin et une signature.
 * Sans APP_SECRET, personne ne peut fabriquer la signature : rien à garder en base.
 */
final readonly class ConfirmationLink
{
    private const PATH = '/confirmer-mon-compte';
    private const LIFETIME = 'P1D';

    public function __construct(private UriSigner $signer)
    {
    }

    public function createFor(User $user): string
    {
        return $this->signer->sign(self::PATH.'?compte='.$user->getId(), new \DateInterval(self::LIFETIME));
    }

    /** Le numéro du compte, si le lien vient bien de nous et qu'il est encore valable. */
    public function readUserId(#[\SensitiveParameter] string $link): int
    {
        if (self::PATH !== parse_url($link, \PHP_URL_PATH) || !$this->signer->check($link)) {
            throw new ExpiredLinkException();
        }

        parse_str((string) parse_url($link, \PHP_URL_QUERY), $query);

        return (int) $query['compte'];
    }
}
