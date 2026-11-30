<?php

declare(strict_types=1);

namespace App\Service;

use Symfony\Component\Mime\Part\DataPart;
use Symfony\Component\Mime\Part\Multipart\FormDataPart;
use Symfony\Contracts\HttpClient\HttpClientInterface;

/** Client HTTP du service IA (FastAPI). */
class AiClient
{
    public function __construct(
        private readonly HttpClientInterface $httpClient,
        private readonly string $aiServiceUrl,
        private readonly string $aiInternalToken,
    ) {
    }

    /** @return array{items: list<array{name: string, quantity_grams: float|null, confidence: float}>} */
    public function visionFridge(string $path, string $filename, string $mime): array
    {
        return $this->upload('/vision/fridge', $path, $filename, $mime);
    }

    /** @return array{transcript: string, items: list<array{name: string, quantity_grams: float|null, confidence: float}>} */
    public function speechIngredients(string $path, string $filename, string $mime): array
    {
        return $this->upload('/speech/ingredients', $path, $filename, $mime);
    }

    /**
     * @param array<string, mixed> $payload
     *
     * @return list<array<string, mixed>>
     */
    public function matchRecipes(array $payload): array
    {
        $response = $this->httpClient->request('POST', $this->url('/match/recipes'), [
            'headers' => ['X-Internal-Token' => $this->aiInternalToken],
            'json' => $payload,
            'timeout' => 15,
        ]);

        return $response->toArray()['results'] ?? [];
    }

    /** @return array<string, mixed> */
    private function upload(string $endpoint, string $path, string $filename, string $mime): array
    {
        $form = new FormDataPart(['file' => DataPart::fromPath($path, $filename, $mime)]);
        $headers = $form->getPreparedHeaders()->toArray();
        $headers[] = 'X-Internal-Token: '.$this->aiInternalToken;

        $response = $this->httpClient->request('POST', $this->url($endpoint), [
            'headers' => $headers,
            'body' => $form->bodyToIterable(),
            'timeout' => 90,
        ]);

        return $response->toArray();
    }

    private function url(string $endpoint): string
    {
        return rtrim($this->aiServiceUrl, '/').$endpoint;
    }
}
