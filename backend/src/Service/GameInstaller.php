<?php

namespace App\Service;

use App\Entity\Activity;
use App\Entity\Course;
use App\Entity\Item;
use App\Entity\Material;
use App\Entity\Pattern;
use App\Entity\Quest;
use App\Enum\Difficulty;
use App\Enum\ItemCategory;
use App\Enum\MaterialType;
use App\Enum\Place;
use App\Enum\SewingStep;
use Doctrine\ORM\EntityManagerInterface;

/**
 * Ce qu'il faut pour qu'une base vide devienne un jeu : le parcours, les lieux, les quêtes, la mercerie et les modèles.
 * Seul ce qui manque est créé. Le relancer ne touche ni aux comptes, ni à ce qui existe déjà.
 */
final readonly class GameInstaller
{
    public function __construct(private EntityManagerInterface $em, private ExerciseImporter $exerciseImporter)
    {
    }

    /**
     * @return int le nombre d'exercices lus
     */
    public function install(): int
    {
        $course = $this->findOrCreate(
            Course::class,
            ['code' => Course::DEFAULT_CODE],
            fn () => new Course(Course::DEFAULT_CODE, 'fr', 'C1', 'DALF'),
        );

        $this->installQuests($course);
        $tools = $this->installItems();
        $this->installMaterials($tools);
        $this->installPatterns($tools);

        return $this->exerciseImporter->import();
    }

    private function installQuests(Course $course): void
    {
        $places = [
            [Place::Field, 'Révision du jour', 10, Difficulty::Review, 120],
            [Place::Cafe, 'Expressions françaises', 10, Difficulty::Review, 24],
            [Place::Market, 'Vocabulaire par thème', 10, Difficulty::Review, 30],
            [Place::Bridge, 'Connecteurs logiques', 10, Difficulty::Practice, 20],
            [Place::Radio, 'Compréhension orale', 15, Difficulty::Practice, 30],
            [Place::Library, 'Compréhension écrite', 15, Difficulty::Practice, 20],
            [Place::Stage, 'Exposé', 10, Difficulty::Practice, 12],
            [Place::Gazette, 'Synthèse', 15, Difficulty::Practice, 12],
            [Place::Mill, 'Essai argumenté', 10, Difficulty::Practice, 12],
            [Place::Academy, 'Examen blanc', 60, Difficulty::Exam, 4],
        ];

        $activities = [];
        foreach ($places as [$place, $name, $minutes, $difficulty, $goal]) {
            $activities[$place->value] = $this->findOrCreate(
                Activity::class,
                ['course' => $course, 'place' => $place],
                fn () => new Activity($course, $place, $name, $minutes, $difficulty, $goal),
            );
        }

        $quests = [
            [Place::Bridge, 'Les connecteurs logiques', 'Complète 6 phrases avec le bon connecteur.'],
            [Place::Gazette, 'Synthèse express', 'Croise deux documents en 6 questions.'],
            [Place::Stage, 'Exposé du jury', 'Gagne le public en 6 questions.'],
            [Place::Market, 'Le mot juste', 'Trouve le mot qui manque à 6 clients du marché.'],
            [Place::Cafe, 'Les habitués du café', 'Comprends les expressions de 6 habitués.'],
            [Place::Library, 'Lire entre les lignes', 'Lis un texte et réponds à 6 questions.'],
            [Place::Radio, 'Les bobines perdues', 'Écoute une émission et réponds à 6 questions.'],
            [Place::Mill, 'Moudre ses arguments', 'Affûte ton essai en 6 questions.'],
            [Place::Field, 'Récolter ses erreurs', 'Réponds de nouveau aux questions ratées, dans tous les lieux.'],
            [Place::Academy, 'Le grand examen', 'Passe les quatre épreuves du DALF, essai compris.'],
        ];

        foreach ($quests as [$place, $title, $description]) {
            $activity = $activities[$place->value];
            $this->findOrCreate(Quest::class, ['activity' => $activity], fn () => new Quest($activity, $title, $description));
        }
    }

    /**
     * @return array<string, Item> les outils, par code
     */
    private function installItems(): array
    {
        $items = [
            ['basket', 'Panier à bobines', 'Range 60 bobines', 'De quoi garder toutes tes couleurs de fil. Sans lui, tu gardes seulement quatre bobines.', 120],
            ['jar', 'Bocal à boutons', 'Range 50 boutons', 'Un grand bocal en verre pour tous tes boutons. Sans lui, tu en gardes seulement cinq.', 180],
            ['gauge', 'Jauge à boutonnières', 'Boutons plus faciles', 'Elle marque la place de chaque bouton : l’aiguille va moins vite.', 270],
            ['needles', 'Aiguilles en bambou', 'Tricot plus facile', 'Le bambou accroche un peu la maille : tu as plus de temps pour tricoter.', 300],
            ['hoop', 'Tambour à broder', 'Broderie plus facile', 'La toile reste bien tendue : tu vois le motif plus longtemps avant de le broder.', 340],
            ['scissors', 'Ciseaux de tailleur', 'Coupe plus facile', 'Ils coupent droit : le trait de craie est plus facile à suivre.', 460],
            ['shelf', 'Étagère à tissus', 'Range 30 tissus', 'De la place pour toutes tes envies de couleurs. Elle débloque aussi la soie, qui se vend le plus cher.', 570],
            ['iron', 'Fer à vapeur', 'Repassage plus facile', 'La vapeur monte doucement : tu brûles beaucoup moins le tissu.', 680],
            ['mannequin', 'Mannequin', 'Ventes à +10 %', 'Tes créations sont mieux présentées : tout se vend 10 % plus cher.', 840],
            ['wheel', 'Rouet', 'Tissage plus facile', 'Ton fil est plus régulier, donc le tissage pardonne plus. Et tu files ta laine : le mérinos coûte moitié moins.', 1220],
            ['loom', 'Métier à tisser', 'Débloque le tissage', 'Il débloque un nouveau mini-jeu, le tissage, et deux créations : le plaid et le coussin.', 1500],
            ['machine', 'Machine à coudre', 'Piqûre plus facile', 'Elle avance moins vite et pardonne plus d’écarts dans le mini-jeu de piqûre.', 1710],
        ];

        $tools = [];
        foreach ($items as [$code, $name, $effect, $description, $price]) {
            $tools[$code] = $this->findOrCreate(Item::class, ['code' => $code], fn () => new Item($code, ItemCategory::Tool, $name, $effect, $description, $price));
        }

        $decorations = [
            ['plant', 'Pilea', 'Un peu de vert', 'Une plante ronde et facile à vivre, qui pousse vers la fenêtre.', 230],
            ['garland', 'Guirlande lumineuse', 'Pour coudre le soir', 'De petites lumières tout le long du plafond.', 340],
            ['curtains', 'Rideaux framboise', 'Avec leurs embrasses', 'Ils encadrent la fenêtre et réchauffent toute la pièce.', 460],
            ['rug', 'Tapis au crochet', 'Doux sous les pieds', 'Un grand tapis ovale, crocheté avec des restes de laine.', 680],
            ['armchair', 'Fauteuil de lecture', 'Pour relire tes textes', 'Un fauteuil bien rembourré, avec son coussin moutarde.', 910],
            ['cat', 'Chat de l’atelier', 'Il dort sur le tapis', 'Il a choisi l’atelier tout seul. Il dort beaucoup.', 1140],
            ['radio', 'Petite radio', 'Pour écouter du français', 'Elle grésille un peu, mais elle capte toutes les émissions.', 280],
            ['flowers', 'Bouquet du marché', 'Il sent bon le printemps', 'Trois fleurs dans un vase, posées devant la fenêtre.', 150],
            ['painting', 'Petit tableau', 'Un souvenir de vacances', 'Un coucher de soleil sur la mer, dans un cadre doré.', 390],
            ['books', 'Pile de livres', 'Des romans à finir', 'Trois romans français, avec un marque-page dans chacun.', 200],
            ['tea', 'Table à thé', 'Pour la pause', 'Une tasse bien chaude sur une petite table ronde.', 520],
        ];

        foreach ($decorations as [$code, $name, $effect, $description, $price]) {
            $this->findOrCreate(Item::class, ['code' => $code], fn () => new Item($code, ItemCategory::Decor, $name, $effect, $description, $price));
        }

        $wallpapers = [
            ['sky', 'Ciel', 'De petits nuages partout', 'Un ciel tout doux, même quand il pleut sur le village.', 160],
            ['lavender', 'Lavande', 'À petits pois', 'Un mauve léger, semé de petits pois clairs.', 160],
            ['mustard', 'Rayures moutarde', 'Chaud et lumineux', 'De larges rayures dorées, comme dans les vieilles maisons.', 190],
            ['peach', 'Fleurs pêche', 'Un air de campagne', 'De petites fleurs rouges sur un fond couleur pêche.', 220],
            ['night', 'Nuit étoilée', 'Pour coudre très tard', 'Un bleu profond et des étoiles qui ne s’éteignent jamais.', 260],
        ];

        foreach ($wallpapers as [$code, $name, $effect, $description, $price]) {
            $this->findOrCreate(Item::class, ['code' => $code], fn () => new Item($code, ItemCategory::Wallpaper, $name, $effect, $description, $price));
        }

        return $tools;
    }

    /**
     * @param array<string, Item> $tools
     */
    private function installMaterials(array $tools): void
    {
        $materials = [
            new Material('thread', MaterialType::Thread, 'Fil', 'Compte une à quatre bobines par vêtement.', 5),
            new Material('cotton', MaterialType::Fabric, 'Coton', 'Simple et solide, parfait pour débuter.', 20),
            new Material('linen', MaterialType::Fabric, 'Lin', 'Léger et un peu froissé, pour les beaux jours.', 35),
            new Material('merino', MaterialType::Fabric, 'Mérinos', 'Une laine très douce, qui tient bien chaud.', 55, halfPriceItem: $tools['wheel']),
            new Material('silk', MaterialType::Fabric, 'Soie', 'La plus précieuse. Elle demande une bobine de plus.', 80, requiredItem: $tools['shelf'], extraSpools: 1),
            new Material('button', MaterialType::Button, 'Boutons', 'Compte trois à cinq boutons par vêtement.', 2),
        ];

        foreach ($materials as $material) {
            $this->findOrCreate(Material::class, ['code' => $material->getCode()], fn () => $material);
        }
    }

    /**
     * @param array<string, Item> $tools
     */
    private function installPatterns(array $tools): void
    {
        $patterns = [
            new Pattern('scrunchie', 'Chouchou', 1, [SewingStep::Cutting, SewingStep::Stitching]),
            new Pattern('scarf', 'Écharpe', 2, [SewingStep::Knitting, SewingStep::Ironing]),
            new Pattern('beanie', 'Bonnet à pompon', 1, [SewingStep::Knitting, SewingStep::Cutting]),
            new Pattern('collar', 'Col brodé', 1, [SewingStep::Cutting, SewingStep::Embroidery]),
            new Pattern('tote', 'Tote bag', 2, [SewingStep::Cutting, SewingStep::Stitching, SewingStep::Embroidery]),
            new Pattern('skirt', 'Jupe', 2, [SewingStep::Cutting, SewingStep::Stitching, SewingStep::Ironing]),
            new Pattern('cardigan', 'Gilet', 2, [SewingStep::Knitting, SewingStep::Buttons], buttons: 4),
            new Pattern('shirt', 'Chemise', 2, [SewingStep::Cutting, SewingStep::Stitching, SewingStep::Buttons], buttons: 5),
            new Pattern('dress', 'Robe', 3, [SewingStep::Cutting, SewingStep::Stitching, SewingStep::Embroidery, SewingStep::Ironing]),
            new Pattern('coat', 'Manteau', 3, [SewingStep::Cutting, SewingStep::Stitching, SewingStep::Buttons, SewingStep::Ironing], buttons: 4),
            new Pattern('blanket', 'Plaid tissé', 3, [SewingStep::Weaving, SewingStep::Ironing], $tools['loom']),
            new Pattern('cushion', 'Coussin tissé', 2, [SewingStep::Weaving, SewingStep::Stitching, SewingStep::Buttons], $tools['loom'], 3),
        ];

        foreach ($patterns as $pattern) {
            $this->findOrCreate(Pattern::class, ['code' => $pattern->getCode()], fn () => $pattern);
        }
    }

    /**
     * @template T of object
     *
     * @param class-string<T>      $class
     * @param array<string, mixed> $criteria
     * @param \Closure(): T        $create
     *
     * @return T
     */
    private function findOrCreate(string $class, array $criteria, \Closure $create): object
    {
        $found = $this->em->getRepository($class)->findOneBy($criteria);
        if (null !== $found) {
            return $found;
        }

        $created = $create();
        $this->em->persist($created);
        // Tout de suite : l'objet suivant a parfois besoin de son identifiant pour être cherché.
        $this->em->flush();

        return $created;
    }
}
