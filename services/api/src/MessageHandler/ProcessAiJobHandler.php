<?php

declare(strict_types=1);

namespace App\MessageHandler;

use App\Entity\AiJob;
use App\Enum\AiJobStatus;
use App\Enum\AiJobType;
use App\Message\ProcessAiJob;
use App\Service\AiClient;
use App\Service\IngredientNormalizer;
use Doctrine\ORM\EntityManagerInterface;
use Psr\Log\LoggerInterface;
use Symfony\Component\Messenger\Attribute\AsMessageHandler;

#[AsMessageHandler]
final class ProcessAiJobHandler
{
    public function __construct(
        private readonly EntityManagerInterface $em,
        private readonly AiClient $aiClient,
        private readonly IngredientNormalizer $normalizer,
        private readonly LoggerInterface $logger,
    ) {
    }

    public function __invoke(ProcessAiJob $message): void
    {
        $job = $this->em->find(AiJob::class, $message->jobId);
        if (null === $job) {
            $this->deleteFile($message->path);

            return;
        }

        try {
            $result = AiJobType::Photo === $job->type
                ? $this->aiClient->visionFridge($message->path, $message->filename, $message->mime)
                : $this->aiClient->speechIngredients($message->path, $message->filename, $message->mime);

            $job->transcript = isset($result['transcript']) ? mb_substr((string) $result['transcript'], 0, 1000) : null;
            $job->items = [];
            foreach ($result['items'] as $item) {
                // Normalisation : rattachement à un ingrédient de référence lorsque c'est possible.
                $ingredient = $this->normalizer->match((string) $item['name']);
                $job->items[] = [
                    'label' => (string) $item['name'],
                    'ingredientId' => $ingredient?->getId(),
                    'ingredientName' => $ingredient?->name,
                    'grams' => isset($item['quantity_grams']) ? (float) $item['quantity_grams'] : null,
                    'confidence' => (float) ($item['confidence'] ?? 0.5),
                ];
            }
            $job->status = AiJobStatus::Done;
        } catch (\Throwable $exception) {
            $this->logger->error('Analyse IA en échec', ['job' => $message->jobId, 'error' => $exception->getMessage()]);
            $job->status = AiJobStatus::Failed;
            $job->error = "L'analyse a échoué. Réessayez dans un instant.";
        } finally {
            // RGPD : le fichier n'est jamais conservé après l'analyse.
            $this->deleteFile($message->path);
        }

        $this->em->flush();
    }

    private function deleteFile(string $path): void
    {
        if (is_file($path)) {
            unlink($path);
        }
    }
}
