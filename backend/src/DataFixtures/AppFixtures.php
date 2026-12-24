<?php

namespace App\DataFixtures;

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
use Doctrine\Bundle\FixturesBundle\Fixture;
use Doctrine\Persistence\ObjectManager;

class AppFixtures extends Fixture
{
    public function load(ObjectManager $manager): void
    {
        $course = new Course(Course::DEFAULT_CODE, 'fr', 'C1', 'DALF');
        $manager->persist($course);

        $rows = [
            [Place::Field, 'Révision du jour', 10, Difficulty::Review, 120],
            [Place::Cafe, 'Expressions françaises', 10, Difficulty::Review, 24],
            [Place::Market, 'Vocabulaire par thème', 10, Difficulty::Review, 30],
            [Place::Bridge, 'Connecteurs logiques', 10, Difficulty::Practice, 20],
            [Place::Radio, 'Compréhension orale', 20, Difficulty::Practice, 30],
            [Place::Library, 'Compréhension écrite', 30, Difficulty::Practice, 20],
            [Place::Stage, 'Exposé', 60, Difficulty::Practice, 12],
            [Place::Gazette, 'Synthèse', 75, Difficulty::Practice, 12],
            [Place::Mill, 'Essai argumenté', 75, Difficulty::Practice, 12],
            [Place::Academy, 'Examen blanc complet', 330, Difficulty::Exam, 4],
        ];

        $activities = [];
        foreach ($rows as [$place, $name, $minutes, $difficulty, $goal]) {
            $activity = new Activity($course, $place, $name, $minutes, $difficulty, $goal);
            $manager->persist($activity);
            $activities[$place->value] = $activity;
        }

        $quests = [
            [Place::Bridge, 'Les connecteurs logiques', 'Complète 6 phrases avec le bon connecteur.'],
            [Place::Gazette, 'Synthèse express', 'Rédige une synthèse de 220 à 240 mots.'],
            [Place::Stage, 'Exposé du jury', 'Prépare un plan pour un exposé de 10 minutes.'],
        ];

        foreach ($quests as [$place, $title, $description]) {
            $manager->persist(new Quest($activities[$place->value], $title, $description));
        }

        $items = [
            ['basket', 'Panier à bobines', 'Range 20 bobines', 'Assez de fil pour cinq vêtements. Sans lui, tu gardes seulement quatre bobines.', 120],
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
            $tools[$code] = new Item($code, ItemCategory::Tool, $name, $effect, $description, $price);
            $manager->persist($tools[$code]);
        }

        $decorations = [
            ['plant', 'Pilea', 'Un peu de vert', 'Une plante ronde et facile à vivre, qui pousse vers la fenêtre.', 230],
            ['garland', 'Guirlande lumineuse', 'Pour coudre le soir', 'De petites lumières tout le long du plafond.', 340],
            ['curtains', 'Rideaux framboise', 'Avec leurs embrasses', 'Ils encadrent la fenêtre et réchauffent toute la pièce.', 460],
            ['rug', 'Tapis au crochet', 'Doux sous les pieds', 'Un grand tapis ovale, crocheté avec des restes de laine.', 680],
            ['armchair', 'Fauteuil de lecture', 'Pour relire tes textes', 'Un fauteuil bien rembourré, avec son coussin moutarde.', 910],
            ['cat', 'Chat de l’atelier', 'Il dort sur le tapis', 'Il a choisi l’atelier tout seul. Il dort beaucoup.', 1140],
        ];

        foreach ($decorations as [$code, $name, $effect, $description, $price]) {
            $manager->persist(new Item($code, ItemCategory::Decor, $name, $effect, $description, $price));
        }

        $materials = [
            new Material('thread', MaterialType::Thread, 'Fil', 'Compte une à quatre bobines par vêtement.', 5),
            new Material('cotton', MaterialType::Fabric, 'Coton', 'Simple et solide, parfait pour débuter.', 20),
            new Material('linen', MaterialType::Fabric, 'Lin', 'Léger et un peu froissé, pour les beaux jours.', 35),
            new Material('merino', MaterialType::Fabric, 'Mérinos', 'Une laine très douce, qui tient bien chaud.', 55, halfPriceItem: $tools['wheel']),
            new Material('silk', MaterialType::Fabric, 'Soie', 'La plus précieuse. Elle demande une bobine de plus.', 80, requiredItem: $tools['shelf'], extraSpools: 1),
            new Material('button', MaterialType::Button, 'Boutons', 'Une planche suffit pour un vêtement.', 10),
        ];

        foreach ($materials as $material) {
            $manager->persist($material);
        }

        $patterns = [
            new Pattern('scrunchie', 'Chouchou', 1, [SewingStep::Cutting, SewingStep::Stitching]),
            new Pattern('scarf', 'Écharpe', 2, [SewingStep::Knitting, SewingStep::Ironing]),
            new Pattern('beanie', 'Bonnet à pompon', 1, [SewingStep::Knitting, SewingStep::Cutting]),
            new Pattern('collar', 'Col brodé', 1, [SewingStep::Cutting, SewingStep::Embroidery]),
            new Pattern('tote', 'Tote bag', 2, [SewingStep::Cutting, SewingStep::Stitching, SewingStep::Embroidery]),
            new Pattern('skirt', 'Jupe', 2, [SewingStep::Cutting, SewingStep::Stitching, SewingStep::Ironing]),
            new Pattern('cardigan', 'Gilet', 2, [SewingStep::Knitting, SewingStep::Buttons]),
            new Pattern('shirt', 'Chemise', 2, [SewingStep::Cutting, SewingStep::Stitching, SewingStep::Buttons]),
            new Pattern('dress', 'Robe', 3, [SewingStep::Cutting, SewingStep::Stitching, SewingStep::Embroidery, SewingStep::Ironing]),
            new Pattern('coat', 'Manteau', 3, [SewingStep::Cutting, SewingStep::Stitching, SewingStep::Buttons, SewingStep::Ironing]),
            new Pattern('blanket', 'Plaid tissé', 3, [SewingStep::Weaving, SewingStep::Ironing], $tools['loom']),
            new Pattern('cushion', 'Coussin tissé', 2, [SewingStep::Weaving, SewingStep::Stitching, SewingStep::Buttons], $tools['loom']),
        ];

        foreach ($patterns as $pattern) {
            $manager->persist($pattern);
        }

        $manager->flush();
    }
}
