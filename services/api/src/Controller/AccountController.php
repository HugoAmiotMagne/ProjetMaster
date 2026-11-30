<?php

declare(strict_types=1);

namespace App\Controller;

use App\Dto\RegisterInput;
use App\Service\AccountService;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\HttpKernel\Exception\TooManyRequestsHttpException;
use Symfony\Component\HttpKernel\Exception\UnprocessableEntityHttpException;
use Symfony\Component\RateLimiter\RateLimiterFactory;
use Symfony\Component\Routing\Attribute\Route;

final class AccountController extends ApiController
{
    public function __construct(private readonly AccountService $accounts)
    {
    }

    #[Route('/api/register', methods: ['POST'])]
    public function register(#[MapRequestPayload] RegisterInput $input, Request $request, RateLimiterFactory $registerLimiter): JsonResponse
    {
        if (!$registerLimiter->create($request->getClientIp())->consume()->isAccepted()) {
            throw new TooManyRequestsHttpException(null, "Trop de tentatives d'inscription. Réessayez plus tard.");
        }
        if ($this->accounts->emailExists($input->email)) {
            throw new UnprocessableEntityHttpException('Cette adresse est déjà utilisée.');
        }

        return $this->json($this->accounts->register($input), Response::HTTP_CREATED, context: ['groups' => ['user:read']]);
    }

    #[Route('/api/me', methods: ['GET'])]
    public function me(): JsonResponse
    {
        return $this->json($this->currentUser(), context: ['groups' => ['user:read']]);
    }

    /** RGPD : export de toutes les données personnelles. */
    #[Route('/api/me/export', methods: ['GET'])]
    public function export(): JsonResponse
    {
        $response = $this->json($this->accounts->export($this->currentUser()));
        $response->headers->set('Content-Disposition', 'attachment; filename="fitfridge-export.json"');

        return $response;
    }

    /** RGPD : suppression du compte et des données associées. */
    #[Route('/api/me', methods: ['DELETE'])]
    public function delete(): Response
    {
        $this->accounts->delete($this->currentUser());

        return new Response(status: Response::HTTP_NO_CONTENT);
    }
}
