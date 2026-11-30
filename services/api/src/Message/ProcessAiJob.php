<?php

declare(strict_types=1);

namespace App\Message;

/** Demande d'analyse IA d'un fichier temporaire (photo ou enregistrement vocal). */
final class ProcessAiJob
{
    public function __construct(
        public readonly int $jobId,
        public readonly string $path,
        public readonly string $filename,
        public readonly string $mime,
    ) {
    }
}
