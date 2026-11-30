<?php

declare(strict_types=1);

namespace App\Controller;

use App\Entity\AiJob;
use App\Enum\AiJobType;
use App\Message\ProcessAiJob;
use App\Service\RecipeSuggester;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\Filesystem\Filesystem;
use Symfony\Component\HttpFoundation\File\UploadedFile;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\BadRequestHttpException;
use Symfony\Component\HttpKernel\Exception\ServiceUnavailableHttpException;
use Symfony\Component\HttpKernel\Exception\UnsupportedMediaTypeHttpException;
use Symfony\Component\Messenger\MessageBusInterface;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Contracts\HttpClient\Exception\ExceptionInterface;

final class FridgeController extends ApiController
{
    private const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
    private const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

    public function __construct(
        private readonly EntityManagerInterface $em,
        private readonly MessageBusInterface $bus,
        private readonly string $uploadDir,
    ) {
    }

    /** « Que puis-je cuisiner ? » : recettes triées par score de correspondance. */
    #[Route('/api/fridge/suggestions', methods: ['GET'])]
    public function suggestions(RecipeSuggester $suggester): JsonResponse
    {
        try {
            $suggestions = $suggester->suggest($this->currentUser());
        } catch (ExceptionInterface) {
            throw new ServiceUnavailableHttpException(30, 'Le service de suggestion est momentanément indisponible.');
        }

        return $this->json($suggestions, context: ['groups' => ['recipe:summary']]);
    }

    #[Route('/api/fridge/scan/photo', methods: ['POST'])]
    public function scanPhoto(Request $request): JsonResponse
    {
        $file = $this->uploadedFile($request);
        $mime = (string) $file->getMimeType();
        if (!\in_array($mime, self::IMAGE_TYPES, true)) {
            throw new UnsupportedMediaTypeHttpException('Formats acceptés : JPEG, PNG, WebP.');
        }

        return $this->enqueue(AiJobType::Photo, $file, $mime);
    }

    #[Route('/api/fridge/scan/voice', methods: ['POST'])]
    public function scanVoice(Request $request): JsonResponse
    {
        $file = $this->uploadedFile($request);
        $mime = (string) $file->getMimeType();
        if (!str_starts_with($mime, 'audio/') && !\in_array($mime, ['video/mp4', 'video/webm'], true)) {
            throw new UnsupportedMediaTypeHttpException('Un enregistrement audio est attendu.');
        }

        return $this->enqueue(AiJobType::Voice, $file, $mime);
    }

    /** État d'une analyse en cours : le client interroge cette route jusqu'à « done » ou « failed ». */
    #[Route('/api/ai-jobs/{id}', methods: ['GET'], requirements: ['id' => '\d+'])]
    public function job(int $id): JsonResponse
    {
        $job = $this->em->getRepository(AiJob::class)->findOneBy(['id' => $id, 'user' => $this->currentUser()]);
        if (null === $job) {
            throw $this->createNotFoundException();
        }

        return $this->json($job, context: ['groups' => ['job:read']]);
    }

    private function uploadedFile(Request $request): UploadedFile
    {
        $file = $request->files->get('file');
        if (!$file instanceof UploadedFile || !$file->isValid()) {
            throw new BadRequestHttpException('Fichier manquant (champ « file »).');
        }
        if ($file->getSize() > self::MAX_UPLOAD_BYTES) {
            throw new BadRequestHttpException('Fichier trop volumineux (8 Mo maximum).');
        }

        return $file;
    }

    private function enqueue(AiJobType $type, UploadedFile $file, string $mime): JsonResponse
    {
        // Nom aléatoire : le nom fourni par le client n'est jamais utilisé comme chemin.
        (new Filesystem())->mkdir($this->uploadDir);
        $name = bin2hex(random_bytes(16));
        $extension = $file->guessExtension() ?? 'bin';
        $file->move($this->uploadDir, $name);

        $job = new AiJob($type);
        $job->setUser($this->currentUser());
        $this->em->persist($job);
        $this->em->flush();

        $this->bus->dispatch(new ProcessAiJob((int) $job->getId(), $this->uploadDir.'/'.$name, 'upload.'.$extension, $mime));

        return $this->json($job, Response::HTTP_ACCEPTED, context: ['groups' => ['job:read']]);
    }
}
