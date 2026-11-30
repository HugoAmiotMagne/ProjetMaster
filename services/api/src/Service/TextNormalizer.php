<?php

declare(strict_types=1);

namespace App\Service;

/** Mise en forme canonique d'un nom d'aliment : minuscules, sans accents, au singulier. */
final class TextNormalizer
{
    public static function normalize(string $text): string
    {
        $text = mb_strtolower(trim($text));
        $text = str_replace(['œ', 'æ'], ['oe', 'ae'], $text);
        $decomposed = \Normalizer::normalize($text, \Normalizer::FORM_D);
        $text = preg_replace('/\p{Mn}+/u', '', false === $decomposed ? $text : $decomposed) ?? $text;
        $text = preg_replace('/[^a-z0-9]+/', ' ', $text) ?? $text;

        $words = [];
        foreach (explode(' ', trim($text)) as $word) {
            if ('' === $word) {
                continue;
            }
            // Singulier approximatif : « tomates » → « tomate », « choux » → « chou ».
            if (\strlen($word) > 3 && (str_ends_with($word, 's') || str_ends_with($word, 'x'))) {
                $word = substr($word, 0, -1);
            }
            $words[] = $word;
        }

        return implode(' ', $words);
    }
}
