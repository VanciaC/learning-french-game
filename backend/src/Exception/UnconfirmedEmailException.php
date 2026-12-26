<?php

namespace App\Exception;

use Symfony\Component\Security\Core\Exception\CustomUserMessageAccountStatusException;

/** Symfony cache les autres raisons derrière « mauvais mot de passe ». Celle-ci, il la laisse passer. */
final class UnconfirmedEmailException extends CustomUserMessageAccountStatusException
{
}
