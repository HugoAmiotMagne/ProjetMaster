<?php

declare(strict_types=1);

namespace App\Command;

use App\Entity\Ingredient;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputArgument;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Input\InputOption;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Style\SymfonyStyle;

/**
 * Importe la table Ciqual (ANSES) exportée en CSV depuis le fichier Excel officiel.
 *
 * Les intitulés de colonnes changent selon les éditions de la table : ils sont passés en options
 * et doivent être vérifiés sur le fichier téléchargé (https://ciqual.anses.fr).
 */
#[AsCommand(name: 'app:import-ciqual', description: 'Importe les ingrédients depuis un export CSV de la table Ciqual.')]
final class ImportCiqualCommand extends Command
{
    public function __construct(private readonly EntityManagerInterface $em)
    {
        parent::__construct();
    }

    protected function configure(): void
    {
        $this
            ->addArgument('file', InputArgument::REQUIRED, 'Chemin du fichier CSV')
            ->addOption('delimiter', null, InputOption::VALUE_REQUIRED, 'Séparateur de colonnes', ';')
            ->addOption('col-code', null, InputOption::VALUE_REQUIRED, 'Colonne du code aliment', 'alim_code')
            ->addOption('col-name', null, InputOption::VALUE_REQUIRED, 'Colonne du nom', 'alim_nom_fr')
            ->addOption('col-kcal', null, InputOption::VALUE_REQUIRED, 'Colonne énergie (kcal/100 g)', 'Energie, Règlement UE N° 1169/2011 (kcal/100 g)')
            ->addOption('col-protein', null, InputOption::VALUE_REQUIRED, 'Colonne protéines (g/100 g)', 'Protéines, N x 6.25 (g/100 g)')
            ->addOption('col-carbs', null, InputOption::VALUE_REQUIRED, 'Colonne glucides (g/100 g)', 'Glucides (g/100 g)')
            ->addOption('col-fat', null, InputOption::VALUE_REQUIRED, 'Colonne lipides (g/100 g)', 'Lipides (g/100 g)');
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $io = new SymfonyStyle($input, $output);
        $handle = fopen((string) $input->getArgument('file'), 'r');
        if (false === $handle) {
            $io->error('Fichier illisible.');

            return Command::FAILURE;
        }
        $delimiter = (string) $input->getOption('delimiter');
        $header = fgetcsv($handle, null, $delimiter, '"', '');
        if (false === $header) {
            $io->error('Fichier vide.');

            return Command::FAILURE;
        }
        $header = array_map(static fn (?string $h): string => trim((string) $h, " \t\n\r\0\x0B\u{FEFF}"), $header);

        $columns = [];
        foreach (['code', 'name', 'kcal', 'protein', 'carbs', 'fat'] as $field) {
            $index = array_search((string) $input->getOption('col-'.$field), $header, true);
            if (false === $index) {
                $io->error(\sprintf('Colonne « %s » introuvable. Colonnes du fichier : %s', $input->getOption('col-'.$field), implode(' | ', $header)));

                return Command::FAILURE;
            }
            $columns[$field] = $index;
        }

        $repository = $this->em->getRepository(Ingredient::class);
        $count = 0;
        while (false !== ($row = fgetcsv($handle, null, $delimiter, '"', ''))) {
            $code = trim((string) ($row[$columns['code']] ?? ''));
            $name = trim((string) ($row[$columns['name']] ?? ''));
            if ('' === $code || '' === $name) {
                continue;
            }
            $ingredient = $repository->findOneBy(['ciqualCode' => $code]) ?? new Ingredient();
            $ingredient->ciqualCode = $code;
            $ingredient->name = mb_substr($name, 0, 160);
            $ingredient->kcalPer100g = self::number($row[$columns['kcal']] ?? null);
            $ingredient->proteinPer100g = self::number($row[$columns['protein']] ?? null);
            $ingredient->carbsPer100g = self::number($row[$columns['carbs']] ?? null);
            $ingredient->fatPer100g = self::number($row[$columns['fat']] ?? null);
            $this->em->persist($ingredient);

            if (0 === ++$count % 200) {
                $this->em->flush();
                $this->em->clear();
            }
        }
        fclose($handle);
        $this->em->flush();

        $io->success(\sprintf('%d ingrédients importés ou mis à jour.', $count));

        return Command::SUCCESS;
    }

    /** Ciqual utilise la virgule décimale et des valeurs comme « < 0,5 », « traces » ou « - ». */
    public static function number(?string $raw): float
    {
        $value = str_replace([',', '<', ' '], ['.', '', ''], (string) $raw);

        return is_numeric($value) ? max(0.0, (float) $value) : 0.0;
    }
}
