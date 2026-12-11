// Fiches des 88 constellations officielles, rangées par code à 3 lettres
// (le même code que dans le catalogue d'étoiles : "Ori" pour Orion...).
// La meilleure période d'observation n'est pas écrite ici : elle est
// calculée dans l'appli selon la position de l'utilisateur.

export type TexteConstellation = {
  represente: string; // ce que la constellation représente
  reperer: string; // comment la trouver dans le ciel
  etoile: string; // son étoile la plus brillante
  legende: string; // la légende ou l'histoire de son nom
};

export const TEXTES_CONSTELLATIONS: Record<string, TexteConstellation> = {
  And: {
    represente: "Une princesse enchaînée à un rocher.",
    reperer:
      "Elle part d'un coin du grand carré de Pégase et forme une longue ligne d'étoiles vers Persée. Elle contient la galaxie d'Andromède, visible à l'œil nu comme une petite tache floue loin des villes.",
    etoile: "Alphératz",
    legende:
      "Fille du roi Céphée et de la reine Cassiopée, Andromède est attachée à un rocher pour être offerte à un monstre marin, puni pour la vanité de sa mère. Le héros Persée la sauve en tuant le monstre.",
  },
  Ant: {
    represente: "Une pompe à air, la machine pneumatique des physiciens.",
    reperer:
      "Petite et peu lumineuse, elle se trouve sous l'Hydre, très bas sur l'horizon sud depuis la France.",
    etoile: "Alpha de la Machine pneumatique",
    legende:
      "Constellation moderne créée au XVIIIe siècle par l'astronome français Nicolas-Louis de Lacaille, en hommage à la machine inventée pour faire le vide. Elle n'a pas de légende.",
  },
  Aps: {
    represente: "Un oiseau de paradis.",
    reperer: "Tout près du pôle Sud céleste : on ne peut jamais la voir depuis la France.",
    etoile: "Alpha de l'Oiseau de Paradis",
    legende:
      "Créée vers 1600 par les navigateurs néerlandais qui exploraient l'hémisphère Sud. Elle représente les oiseaux de paradis de Nouvelle-Guinée, dont les Européens ne connaissaient que les plumes.",
  },
  Aqr: {
    represente: "Un homme qui verse de l'eau d'une jarre.",
    reperer:
      "Grande mais peu lumineuse, elle se trouve sous Pégase, entre le Capricorne et les Poissons. Son repère est un petit groupe de 4 étoiles en forme de Y : la jarre.",
    etoile: "Sadalsuud",
    legende:
      "Constellation du zodiaque. Les Grecs y voyaient Ganymède, un jeune berger enlevé par Zeus pour devenir l'échanson des dieux, celui qui leur servait à boire.",
  },
  Aql: {
    represente: "Un aigle en vol.",
    reperer:
      "Son étoile Altaïr forme, avec Véga (la Lyre) et Deneb (le Cygne), le grand « triangle d'été », très visible les soirs d'été. Altaïr est encadrée par deux étoiles plus faibles, sur une même ligne.",
    etoile: "Altaïr",
    legende:
      "C'est l'aigle de Zeus, qui portait sa foudre. C'est lui qui aurait enlevé le berger Ganymède pour l'emmener sur l'Olympe.",
  },
  Ara: {
    represente: "Un autel.",
    reperer:
      "Elle se trouve sous la queue du Scorpion, trop au sud pour être bien vue depuis la France.",
    etoile: "Bêta de l'Autel",
    legende:
      "Pour les Grecs, c'est l'autel sur lequel les dieux de l'Olympe ont prêté serment avant leur guerre contre les Titans. La Voie lactée au-dessus serait la fumée de l'autel.",
  },
  Ari: {
    represente: "Un bélier.",
    reperer:
      "Petite constellation du zodiaque entre les Poissons et le Taureau. On la repère grâce à deux étoiles proches, Hamal et Sheratan, sous le Triangle.",
    etoile: "Hamal",
    legende:
      "C'est le bélier à la toison d'or qui a sauvé deux enfants, Phrixos et Hellé. Sa toison est ensuite devenue le trésor recherché par Jason et les Argonautes.",
  },
  Aur: {
    represente: "Un conducteur de char, avec une chèvre dans les bras.",
    reperer:
      "Elle forme un grand pentagone d'étoiles au-dessus d'Orion et du Taureau. Sa très brillante étoile jaune, Capella, est l'une des plus lumineuses du ciel d'hiver.",
    etoile: "Capella",
    legende:
      "On y voit Érichthonios, roi d'Athènes, qui aurait inventé le char tiré par quatre chevaux. Capella signifie « petite chèvre » : c'est la chèvre Amalthée, qui a nourri Zeus bébé.",
  },
  Boo: {
    represente: "Un bouvier, un gardien de bœufs.",
    reperer:
      "En prolongeant la courbe du manche de la Grande Ourse, on tombe sur Arcturus, une étoile orangée très brillante. Le Bouvier forme autour d'elle une sorte de cerf-volant.",
    etoile: "Arcturus",
    legende:
      "Le Bouvier semble pousser la Grande Ourse autour du pôle. Arcturus signifie d'ailleurs « le gardien de l'ourse » en grec.",
  },
  Cae: {
    represente: "Un burin, l'outil des graveurs.",
    reperer: "Minuscule et très faible, juste à côté de la Colombe, au ras de l'horizon sud depuis la France.",
    etoile: "Alpha du Burin",
    legende:
      "Constellation moderne créée au XVIIIe siècle par Nicolas-Louis de Lacaille pour remplir une zone vide du ciel austral. Elle n'a pas de légende.",
  },
  Cam: {
    represente: "Une girafe.",
    reperer:
      "Grande mais très faible, elle occupe la zone entre la Petite Ourse, Cassiopée et le Cocher. Il faut un ciel bien noir pour la voir.",
    etoile: "Bêta de la Girafe",
    legende:
      "Constellation ajoutée au XVIIe siècle par l'astronome Petrus Plancius. Elle n'a pas de légende grecque.",
  },
  Cnc: {
    represente: "Un crabe.",
    reperer:
      "Discrète constellation du zodiaque entre les Gémeaux et le Lion. En son centre se trouve l'amas de la Ruche, un groupe d'étoiles visible comme une petite tache floue.",
    etoile: "Tarf",
    legende:
      "Pendant le combat d'Hercule contre l'Hydre de Lerne, la déesse Héra envoya un crabe pincer le pied du héros. Hercule l'écrasa, et Héra le plaça dans le ciel.",
  },
  CVn: {
    represente: "Deux chiens de chasse tenus en laisse.",
    reperer:
      "Juste sous le manche de la Grande Ourse. Son étoile principale, Cor Caroli, est assez seule dans cette zone, ce qui la rend facile à trouver.",
    etoile: "Cor Caroli",
    legende:
      "Ce sont les chiens du Bouvier, qui pourchassent la Grande Ourse. La constellation a été créée au XVIIe siècle par l'astronome Johannes Hevelius.",
  },
  CMa: {
    represente: "Un grand chien.",
    reperer:
      "En prolongeant vers le bas-gauche la ceinture d'Orion (les 3 étoiles alignées), on arrive sur Sirius, l'étoile la plus brillante de tout le ciel nocturne.",
    etoile: "Sirius",
    legende:
      "C'est l'un des chiens du chasseur Orion, qui le suit dans le ciel. Les Égyptiens surveillaient le retour de Sirius à l'aube, qui annonçait la crue du Nil.",
  },
  CMi: {
    represente: "Un petit chien.",
    reperer:
      "Elle est presque réduite à une seule étoile brillante, Procyon, à l'est d'Orion. Procyon forme avec Sirius et Bételgeuse le « triangle d'hiver ».",
    etoile: "Procyon",
    legende:
      "C'est le second chien du chasseur Orion. Procyon signifie « avant le chien » : elle se lève juste avant Sirius.",
  },
  Cap: {
    represente: "Une chèvre avec une queue de poisson.",
    reperer:
      "Constellation du zodiaque en forme de grand triangle aplati, sous l'Aigle. Elle reste assez basse vers le sud depuis la France.",
    etoile: "Deneb Algedi",
    legende:
      "On y voit le dieu Pan qui, attaqué par le monstre Typhon, sauta dans une rivière : la partie de son corps sous l'eau se transforma en poisson.",
  },
  Car: {
    represente: "La carène, c'est-à-dire la coque d'un navire.",
    reperer:
      "Elle est trop au sud pour être vue depuis la France. Dans l'hémisphère Sud, elle contient Canopus, la deuxième étoile la plus brillante du ciel nocturne.",
    etoile: "Canopus",
    legende:
      "Elle faisait partie du navire Argo, sur lequel Jason et les Argonautes partirent chercher la Toison d'or. Ce navire géant a été découpé en trois constellations au XVIIIe siècle.",
  },
  Cas: {
    represente: "Une reine assise sur son trône.",
    reperer:
      "Ses 5 étoiles principales dessinent un grand W (ou M selon l'heure), de l'autre côté de l'étoile polaire par rapport à la Grande Ourse. Elle est visible toute l'année depuis la France.",
    etoile: "Schédar",
    legende:
      "Reine d'Éthiopie et mère d'Andromède, Cassiopée se vantait d'être plus belle que les nymphes de la mer. Pour la punir, Poséidon la plaça dans le ciel où elle tourne autour du pôle, parfois la tête en bas.",
  },
  Cen: {
    represente: "Un centaure, mi-homme mi-cheval.",
    reperer:
      "On ne voit que sa partie nord, très bas sur l'horizon sud. Elle contient Alpha du Centaure, le système d'étoiles le plus proche du Soleil, invisible depuis la France.",
    etoile: "Alpha du Centaure",
    legende:
      "On y voit Chiron, le plus sage des centaures, qui fut le professeur de héros comme Achille, Jason et Hercule.",
  },
  Cep: {
    represente: "Un roi.",
    reperer:
      "Elle a la forme d'une petite maison au toit pointu, entre Cassiopée et l'étoile polaire. Elle est visible toute l'année depuis la France.",
    etoile: "Aldéramin",
    legende:
      "Céphée est le roi d'Éthiopie, mari de Cassiopée et père d'Andromède. Il dut accepter de sacrifier sa fille au monstre marin pour sauver son royaume.",
  },
  Cet: {
    represente: "Une baleine, ou plutôt un monstre marin.",
    reperer:
      "Très grande constellation sous les Poissons et le Bélier. Elle contient Mira, une étoile étonnante dont l'éclat change beaucoup en environ 11 mois.",
    etoile: "Diphda",
    legende:
      "C'est le monstre marin envoyé par Poséidon pour dévorer Andromède. Persée le tua juste à temps.",
  },
  Cha: {
    represente: "Un caméléon.",
    reperer: "Tout près du pôle Sud céleste : elle n'est jamais visible depuis la France.",
    etoile: "Alpha du Caméléon",
    legende:
      "Créée vers 1600 par les navigateurs néerlandais, à partir des animaux exotiques découverts pendant leurs voyages. Elle n'a pas de légende.",
  },
  Cir: {
    represente: "Un compas de dessinateur.",
    reperer: "Petite constellation près d'Alpha du Centaure, invisible depuis la France.",
    etoile: "Alpha du Compas",
    legende:
      "Constellation moderne créée par Nicolas-Louis de Lacaille au XVIIIe siècle, en hommage aux instruments scientifiques. Elle n'a pas de légende.",
  },
  Col: {
    represente: "Une colombe.",
    reperer:
      "Sous le Lièvre, lui-même sous Orion. Elle reste très basse sur l'horizon sud depuis la France.",
    etoile: "Phact",
    legende:
      "Elle a été créée à la fin du XVIe siècle. On y voit la colombe envoyée par Noé depuis l'Arche pour trouver la terre ferme après le Déluge.",
  },
  Com: {
    represente: "Une chevelure.",
    reperer:
      "Entre le Lion et le Bouvier. Elle ressemble à une petite poussière d'étoiles faibles : c'est un amas d'étoiles proche de nous.",
    etoile: "Bêta de la Chevelure de Bérénice",
    legende:
      "Avec l'Écu de Sobieski, c'est l'une des deux seules constellations liées à une personne réelle : la reine égyptienne Bérénice II. Elle offrit sa chevelure aux dieux pour que son mari revienne vivant de la guerre.",
  },
  CrA: {
    represente: "Une couronne, côté sud.",
    reperer:
      "Un petit arc d'étoiles sous le Sagittaire, très bas sur l'horizon sud depuis la France.",
    etoile: "Alpha de la Couronne australe (Meridiana)",
    legende:
      "Pour les Grecs, c'était une couronne de lauriers, parfois liée au centaure du Sagittaire, parfois au dieu Dionysos.",
  },
  CrB: {
    represente: "Une couronne, côté nord.",
    reperer:
      "Un joli demi-cercle de 7 étoiles entre le Bouvier et Hercule, très facile à reconnaître.",
    etoile: "Alphecca (aussi appelée Gemma, « la perle »)",
    legende:
      "C'est la couronne d'Ariane, offerte par le dieu Dionysos le jour de leur mariage. Il la lança dans le ciel où ses joyaux devinrent des étoiles.",
  },
  Crv: {
    represente: "Un corbeau.",
    reperer:
      "Un petit quadrilatère de 4 étoiles bien visibles, sous la Vierge, à droite de l'étoile Spica.",
    etoile: "Gienah",
    legende:
      "Apollon envoya un corbeau chercher de l'eau. L'oiseau traîna en route et mentit pour s'excuser. Apollon le punit en le plaçant dans le ciel, pour toujours assoiffé, à côté de la Coupe qu'il ne peut pas atteindre.",
  },
  Crt: {
    represente: "Une coupe.",
    reperer: "À côté du Corbeau, sur le dos de l'Hydre. Ses étoiles sont faibles.",
    etoile: "Delta de la Coupe",
    legende:
      "C'est la coupe d'Apollon. L'Hydre, sur laquelle elle est posée, empêche le Corbeau d'y boire.",
  },
  Cru: {
    represente: "Une croix.",
    reperer:
      "La plus petite des 88 constellations. Invisible depuis la France, elle est le grand repère du ciel austral et figure sur plusieurs drapeaux (Australie, Nouvelle-Zélande, Brésil).",
    etoile: "Acrux",
    legende:
      "Les Grecs la voyaient comme une partie du Centaure. Elle est devenue une constellation à part au XVIe siècle, avec les grands voyages des navigateurs européens.",
  },
  Cyg: {
    represente: "Un cygne en vol, les ailes déployées.",
    reperer:
      "Elle forme une grande croix couchée le long de la Voie lactée, d'où son autre nom : la « Croix du Nord ». Deneb, en haut de la croix, fait partie du triangle d'été.",
    etoile: "Deneb",
    legende:
      "Zeus se serait transformé en cygne pour séduire la reine Léda. Une autre version y voit Cycnos, changé en cygne alors qu'il pleurait son ami Phaéton tombé dans un fleuve.",
  },
  Del: {
    represente: "Un dauphin.",
    reperer:
      "Petite et charmante, à côté d'Altaïr (l'Aigle). Ses 4 étoiles en losange et sa queue ressemblent vraiment à un dauphin qui saute.",
    etoile: "Rotanev",
    legende:
      "Le dauphin aurait convaincu la néréide Amphitrite d'épouser Poséidon. Pour le remercier, le dieu de la mer le plaça parmi les étoiles.",
  },
  Dor: {
    represente: "Une dorade, ou un poisson-épée.",
    reperer:
      "Invisible depuis la France. Elle contient une partie du Grand Nuage de Magellan, une petite galaxie voisine de la nôtre.",
    etoile: "Alpha de la Dorade",
    legende:
      "Créée vers 1600 par les navigateurs néerlandais, à partir des poissons des mers tropicales. Elle n'a pas de légende.",
  },
  Dra: {
    represente: "Un dragon.",
    reperer:
      "Il serpente entre la Grande Ourse et la Petite Ourse. Sa tête est un petit quadrilatère près de l'étoile Véga. Il est visible toute l'année depuis la France.",
    etoile: "Eltanin",
    legende:
      "C'est Ladon, le dragon à cent têtes qui gardait les pommes d'or du jardin des Hespérides. Hercule le tua pour accomplir l'un de ses douze travaux.",
  },
  Equ: {
    represente: "Un petit cheval, ou une tête de cheval.",
    reperer:
      "La deuxième plus petite constellation, entre le Dauphin et Pégase. Ses étoiles sont faibles.",
    etoile: "Kitalpha",
    legende:
      "On y voit Céléris, le frère du cheval ailé Pégase, offert par le dieu Mercure à Castor.",
  },
  Eri: {
    represente: "Un fleuve.",
    reperer:
      "Il commence près de Rigel (Orion) et serpente très loin vers le sud. Depuis la France, on n'en voit que la partie nord ; son étoile principale, Achernar, est invisible.",
    etoile: "Achernar",
    legende:
      "C'est le fleuve dans lequel tomba Phaéton, fils du Soleil, qui avait perdu le contrôle du char de son père et risquait de brûler la Terre.",
  },
  For: {
    represente: "Un fourneau de chimiste.",
    reperer: "Faible constellation dans une boucle de l'Éridan, basse sur l'horizon sud.",
    etoile: "Dalim",
    legende:
      "Constellation moderne créée par Nicolas-Louis de Lacaille au XVIIIe siècle, en hommage aux fourneaux des chimistes. Elle n'a pas de légende.",
  },
  Gem: {
    represente: "Deux jumeaux.",
    reperer:
      "Constellation du zodiaque en haut à gauche d'Orion. On la reconnaît à ses deux étoiles brillantes et proches, Castor et Pollux, les têtes des jumeaux.",
    etoile: "Pollux",
    legende:
      "Castor et Pollux étaient des jumeaux inséparables. Quand Castor, mortel, mourut au combat, Pollux, immortel, demanda à Zeus de partager son immortalité avec lui. Zeus les réunit dans le ciel.",
  },
  Gru: {
    represente: "Une grue, l'oiseau.",
    reperer: "Sous le Poisson austral, presque invisible depuis la France.",
    etoile: "Alnair",
    legende:
      "Créée vers 1600 par les navigateurs néerlandais. Elle n'a pas de légende grecque.",
  },
  Her: {
    represente: "Le héros Hercule, à genoux.",
    reperer:
      "Entre la Couronne boréale et la Lyre. Son centre est un quadrilatère d'étoiles appelé la « Clé de voûte ». Il contient le grand amas d'étoiles M13, visible aux jumelles.",
    etoile: "Kornéphoros",
    legende:
      "Hercule, fils de Zeus, est célèbre pour ses douze travaux. Dans le ciel, il pose le pied sur la tête du Dragon, qu'il a vaincu dans le jardin des Hespérides.",
  },
  Hor: {
    represente: "Une horloge à balancier.",
    reperer: "Faible et allongée, près de l'Éridan, invisible depuis la France.",
    etoile: "Alpha de l'Horloge",
    legende:
      "Constellation moderne créée par Nicolas-Louis de Lacaille au XVIIIe siècle, en hommage aux horloges qui servaient à mesurer le temps en astronomie. Elle n'a pas de légende.",
  },
  Hya: {
    represente: "Un serpent d'eau géant.",
    reperer:
      "C'est la plus grande des 88 constellations : elle s'étire sur plus d'un quart du ciel, du Cancer jusqu'à la Balance. Sa tête est un petit groupe d'étoiles sous le Cancer.",
    etoile: "Alphard (« la solitaire »), seule étoile brillante dans sa zone",
    legende:
      "C'est l'Hydre de Lerne, le monstre à plusieurs têtes qui repoussaient quand on les coupait. Hercule la vainquit lors de son deuxième travail.",
  },
  Hyi: {
    represente: "Un serpent d'eau mâle.",
    reperer: "Près du pôle Sud céleste, invisible depuis la France.",
    etoile: "Bêta de l'Hydre mâle",
    legende:
      "Créée vers 1600 par les navigateurs néerlandais, comme pendant austral de la grande Hydre. Elle n'a pas de légende.",
  },
  Ind: {
    represente: "Un Amérindien, avec des flèches.",
    reperer: "Dans le ciel austral, sous le Microscope, invisible depuis la France.",
    etoile: "Alpha de l'Indien",
    legende:
      "Créée vers 1600 par les navigateurs néerlandais, en souvenir des peuples rencontrés pendant leurs voyages. Elle n'a pas de légende.",
  },
  Lac: {
    represente: "Un lézard.",
    reperer:
      "Petit zigzag d'étoiles faibles entre le Cygne, Cassiopée et Andromède.",
    etoile: "Alpha du Lézard",
    legende:
      "Constellation créée au XVIIe siècle par Johannes Hevelius pour remplir un espace vide. Elle n'a pas de légende.",
  },
  Leo: {
    represente: "Un lion couché.",
    reperer:
      "Constellation du zodiaque, bien visible au printemps. Sa tête et sa crinière forment un point d'interrogation à l'envers (la « Faucille »), avec Régulus en bas.",
    etoile: "Régulus",
    legende:
      "C'est le lion de Némée, dont la peau était impossible à percer. Hercule l'étouffa à mains nues lors de son premier travail, puis porta sa peau comme armure.",
  },
  LMi: {
    represente: "Un petit lion.",
    reperer: "Petit groupe d'étoiles faibles entre le Lion et la Grande Ourse.",
    etoile: "Praecipua",
    legende:
      "Constellation créée au XVIIe siècle par Johannes Hevelius. Elle n'a pas de légende.",
  },
  Lep: {
    represente: "Un lièvre.",
    reperer: "Juste sous les pieds d'Orion, bas vers le sud en hiver.",
    etoile: "Arneb",
    legende:
      "C'est le gibier préféré du chasseur Orion. Il est placé sous ses pieds, poursuivi par les deux chiens du chasseur.",
  },
  Lib: {
    represente: "Une balance.",
    reperer:
      "Constellation du zodiaque entre la Vierge et le Scorpion. Ses étoiles principales forment un quadrilatère discret.",
    etoile: "Zubeneschamali",
    legende:
      "C'est la seule constellation du zodiaque qui représente un objet. On y voit la balance d'Astrée, déesse de la justice, représentée par la Vierge voisine. Pour les Grecs, c'étaient les pinces du Scorpion.",
  },
  Lup: {
    represente: "Un loup.",
    reperer: "Entre le Scorpion et le Centaure, très bas sur l'horizon sud depuis la France.",
    etoile: "Alpha du Loup",
    legende:
      "Les Grecs y voyaient un animal sauvage tenu par le Centaure, qui l'apportait en offrande sur l'Autel voisin.",
  },
  Lyn: {
    represente: "Un lynx.",
    reperer:
      "Longue et très faible, entre la Grande Ourse et les Gémeaux. Il faut un ciel bien noir.",
    etoile: "Alpha du Lynx",
    legende:
      "Créée au XVIIe siècle par Johannes Hevelius. Il disait qu'il fallait les yeux d'un lynx pour la voir. Elle n'a pas de légende.",
  },
  Lyr: {
    represente: "Une lyre, l'instrument de musique.",
    reperer:
      "Petite constellation dominée par Véga, une étoile blanche très brillante, presque au-dessus de nos têtes les soirs d'été. Véga fait partie du triangle d'été.",
    etoile: "Véga",
    legende:
      "C'est la lyre d'Orphée, musicien si doué qu'il charmait les animaux et les pierres. Il descendit aux Enfers pour ramener sa femme Eurydice.",
  },
  Men: {
    represente: "La montagne de la Table, en Afrique du Sud.",
    reperer:
      "Près du pôle Sud céleste, invisible depuis la France. C'est la constellation la plus faible des 88.",
    etoile: "Alpha de la Table",
    legende:
      "Créée par Nicolas-Louis de Lacaille, qui observait le ciel austral depuis Le Cap, au pied de la montagne de la Table. Elle n'a pas de légende.",
  },
  Mic: {
    represente: "Un microscope.",
    reperer: "Faible, sous le Capricorne, très basse sur l'horizon sud depuis la France.",
    etoile: "Gamma du Microscope",
    legende:
      "Constellation moderne créée par Nicolas-Louis de Lacaille au XVIIIe siècle, en hommage aux instruments scientifiques. Elle n'a pas de légende.",
  },
  Mon: {
    represente: "Une licorne.",
    reperer:
      "Au milieu du triangle d'hiver (Bételgeuse, Sirius, Procyon). Ses étoiles sont faibles, mais elle traverse une jolie zone de la Voie lactée.",
    etoile: "Bêta de la Licorne",
    legende:
      "Constellation ajoutée au XVIIe siècle par Petrus Plancius. Elle n'a pas de légende grecque.",
  },
  Mus: {
    represente: "Une mouche.",
    reperer: "Juste sous la Croix du Sud, invisible depuis la France.",
    etoile: "Alpha de la Mouche",
    legende:
      "Créée vers 1600 par les navigateurs néerlandais. Elle n'a pas de légende.",
  },
  Nor: {
    represente: "Une règle et une équerre.",
    reperer: "Petite et faible, entre le Loup et l'Autel, invisible depuis la France.",
    etoile: "Gamma 2 de la Règle",
    legende:
      "Constellation moderne créée par Nicolas-Louis de Lacaille au XVIIIe siècle, en hommage aux instruments de mesure. Elle n'a pas de légende.",
  },
  Oct: {
    represente: "Un octant, instrument de navigation.",
    reperer:
      "Elle contient le pôle Sud céleste. Elle est donc toujours invisible depuis la France.",
    etoile: "Nu de l'Octant",
    legende:
      "Constellation moderne créée par Nicolas-Louis de Lacaille, en hommage à l'octant qui servait aux marins à mesurer la hauteur des étoiles. Elle n'a pas de légende.",
  },
  Oph: {
    represente: "Un homme qui tient un serpent.",
    reperer:
      "Grande constellation au-dessus du Scorpion, en forme de grosse maison. Elle sépare le Serpent en deux morceaux. Le Soleil la traverse chaque année, même si elle ne fait pas partie du zodiaque traditionnel.",
    etoile: "Rasalhague",
    legende:
      "On y voit Asclépios, dieu de la médecine, capable de ramener les morts à la vie. Le serpent est devenu le symbole de la médecine, qu'on retrouve encore sur les pharmacies.",
  },
  Ori: {
    represente: "Un chasseur géant.",
    reperer:
      "La plus facile à reconnaître du ciel d'hiver : 3 étoiles alignées forment sa ceinture, entourées de 4 étoiles brillantes, dont Bételgeuse (orange) et Rigel (bleue). Sous la ceinture, la nébuleuse d'Orion est visible comme une petite tache floue.",
    etoile: "Rigel",
    legende:
      "Orion se vantait de pouvoir tuer tous les animaux de la Terre. La déesse Gaïa envoya un scorpion qui le piqua. Les deux sont placés à l'opposé dans le ciel : quand le Scorpion se lève, Orion se couche.",
  },
  Pav: {
    represente: "Un paon.",
    reperer: "Dans le ciel austral, invisible depuis la France.",
    etoile: "Peacock (« paon » en anglais)",
    legende:
      "Créée vers 1600 par les navigateurs néerlandais. Pour les Grecs, le paon était l'oiseau de la déesse Héra.",
  },
  Peg: {
    represente: "Un cheval ailé.",
    reperer:
      "Son corps forme le « grand carré de Pégase », 4 étoiles qui dessinent un immense carré, bien visible en automne. Une des étoiles du carré appartient en fait à Andromède.",
    etoile: "Enif",
    legende:
      "Pégase est né du sang de la Méduse quand Persée lui coupa la tête. Le héros Bellérophon le monta pour combattre la Chimère, avant que le cheval ne s'envole vers l'Olympe.",
  },
  Per: {
    represente: "Le héros Persée.",
    reperer:
      "Entre Cassiopée et les Pléiades. Elle contient Algol, une étoile dont l'éclat baisse nettement pendant quelques heures tous les 3 jours environ.",
    etoile: "Mirfak",
    legende:
      "Persée coupa la tête de la Méduse, dont le regard changeait les gens en pierre. Algol, « l'étoile du démon », représente l'œil de la Méduse. Il sauva ensuite Andromède du monstre marin.",
  },
  Phe: {
    represente: "Un phénix, oiseau qui renaît de ses cendres.",
    reperer: "Dans le ciel austral, au ras de l'horizon sud depuis le sud de la France.",
    etoile: "Ankaa",
    legende:
      "Créée vers 1600 par les navigateurs néerlandais. Le phénix est un oiseau légendaire qui brûle à la fin de sa vie et renaît de ses cendres.",
  },
  Pic: {
    represente: "Un chevalet de peintre.",
    reperer: "Près de Canopus, invisible depuis la France.",
    etoile: "Alpha du Peintre",
    legende:
      "Constellation moderne créée par Nicolas-Louis de Lacaille au XVIIIe siècle, en hommage aux artistes. Elle n'a pas de légende.",
  },
  Psc: {
    represente: "Deux poissons reliés par un ruban.",
    reperer:
      "Constellation du zodiaque, sous le carré de Pégase. Ses étoiles sont faibles. Un petit cercle d'étoiles, « l'Anneau », forme l'un des poissons.",
    etoile: "Alpherg",
    legende:
      "Pour fuir le monstre Typhon, Aphrodite et son fils Éros se changèrent en poissons et plongèrent dans un fleuve, attachés par une corde pour ne pas se perdre.",
  },
  PsA: {
    represente: "Un poisson du sud.",
    reperer:
      "Presque réduite à Fomalhaut, une étoile brillante et isolée, basse vers le sud en automne.",
    etoile: "Fomalhaut (« la bouche du poisson »)",
    legende:
      "C'est le poisson qui boit l'eau versée par le Verseau. On le dit parfois père des deux Poissons du zodiaque.",
  },
  Pup: {
    represente: "La poupe, l'arrière d'un navire.",
    reperer:
      "À gauche de Sirius, dans la Voie lactée. Depuis la France, on n'en voit que la partie nord, basse sur l'horizon.",
    etoile: "Naos",
    legende:
      "Elle faisait partie du navire Argo de Jason et des Argonautes, partis chercher la Toison d'or.",
  },
  Pyx: {
    represente: "Une boussole de navire.",
    reperer: "Petite et faible, à côté de la Poupe, basse sur l'horizon sud.",
    etoile: "Alpha de la Boussole",
    legende:
      "Constellation moderne créée par Nicolas-Louis de Lacaille au XVIIIe siècle, à côté des morceaux du navire Argo. Elle n'a pas de légende.",
  },
  Ret: {
    represente: "Un réticule, la grille de visée d'une lunette.",
    reperer: "Petit losange près du Grand Nuage de Magellan, invisible depuis la France.",
    etoile: "Alpha du Réticule",
    legende:
      "Constellation moderne créée par Nicolas-Louis de Lacaille, en hommage au réticule qu'il utilisait pour mesurer la position des étoiles. Elle n'a pas de légende.",
  },
  Sge: {
    represente: "Une flèche.",
    reperer:
      "Petite mais facile à reconnaître : 4 étoiles en forme de flèche, entre l'Aigle et le Cygne.",
    etoile: "Gamma de la Flèche",
    legende:
      "On y voit la flèche avec laquelle Hercule tua l'aigle qui dévorait chaque jour le foie de Prométhée, puni par Zeus pour avoir donné le feu aux humains.",
  },
  Sgr: {
    represente: "Un archer, mi-homme mi-cheval.",
    reperer:
      "Constellation du zodiaque, basse vers le sud en été. Ses étoiles principales dessinent une théière. Le centre de notre galaxie, la Voie lactée, se trouve dans sa direction.",
    etoile: "Kaus Australis",
    legende:
      "C'est un centaure qui tend son arc vers le cœur du Scorpion voisin, prêt à venger Orion.",
  },
  Sco: {
    represente: "Un scorpion.",
    reperer:
      "Constellation du zodiaque, basse vers le sud en été. Sa longue queue courbée se termine par un dard. Son cœur est Antarès, une énorme étoile rouge.",
    etoile: "Antarès (« le rival de Mars », à cause de sa couleur rouge)",
    legende:
      "C'est le scorpion envoyé pour piquer le chasseur Orion. Ils ont été placés aux deux bouts du ciel pour qu'ils ne se croisent jamais.",
  },
  Scl: {
    represente: "Un atelier de sculpteur.",
    reperer: "Faible, sous la Baleine, très basse sur l'horizon sud. Elle contient le pôle Sud de notre galaxie.",
    etoile: "Alpha du Sculpteur",
    legende:
      "Constellation moderne créée par Nicolas-Louis de Lacaille au XVIIIe siècle, en hommage aux arts. Elle n'a pas de légende.",
  },
  Sct: {
    represente: "Un bouclier.",
    reperer:
      "Petite, sous l'Aigle, dans une zone très riche de la Voie lactée appelée le « nuage de l'Écu ».",
    etoile: "Alpha de l'Écu",
    legende:
      "Créée en 1684 par Johannes Hevelius, en hommage au roi de Pologne Jean III Sobieski, vainqueur de la bataille de Vienne en 1683. Avec la Chevelure de Bérénice, c'est l'une des deux seules constellations liées à une personne réelle.",
  },
  Ser: {
    represente: "Un serpent.",
    reperer:
      "C'est la seule constellation coupée en deux morceaux : la tête d'un côté d'Ophiuchus et la queue de l'autre, car Ophiuchus tient le serpent dans ses mains.",
    etoile: "Unukalhai (« le cou du serpent »)",
    legende:
      "C'est le serpent d'Asclépios, dieu de la médecine. Le serpent, qui change de peau, était pour les Grecs un symbole de renaissance et de guérison.",
  },
  Sex: {
    represente: "Un sextant, instrument de mesure des angles.",
    reperer: "Très faible, sous le Lion, à côté de Régulus.",
    etoile: "Alpha du Sextant",
    legende:
      "Créée par Johannes Hevelius au XVIIe siècle, en souvenir du sextant avec lequel il mesurait la position des étoiles. Elle n'a pas de légende.",
  },
  Tau: {
    represente: "Un taureau.",
    reperer:
      "Constellation du zodiaque, en haut à droite d'Orion. Sa tête est un V d'étoiles (les Hyades) avec Aldébaran, une étoile orange, comme œil. Les Pléiades, petit groupe d'étoiles bleues, sont sur son dos.",
    etoile: "Aldébaran",
    legende:
      "Zeus se transforma en taureau blanc pour enlever la princesse Europe et l'emmener jusqu'en Crète. C'est elle qui a donné son nom à l'Europe.",
  },
  Tel: {
    represente: "Un télescope.",
    reperer: "Sous le Sagittaire, très basse et presque invisible depuis la France.",
    etoile: "Alpha du Télescope",
    legende:
      "Constellation moderne créée par Nicolas-Louis de Lacaille au XVIIIe siècle, en hommage aux instruments d'astronomie. Elle n'a pas de légende.",
  },
  Tri: {
    represente: "Un triangle.",
    reperer:
      "Petit triangle allongé entre Andromède et le Bélier. Elle contient la galaxie du Triangle, l'une des plus proches de la nôtre.",
    etoile: "Bêta du Triangle",
    legende:
      "Les Grecs y voyaient le delta, la lettre grecque en forme de triangle, ou le delta du Nil en Égypte.",
  },
  TrA: {
    represente: "Un triangle, côté sud.",
    reperer: "Triangle bien net près d'Alpha du Centaure, invisible depuis la France.",
    etoile: "Atria",
    legende:
      "Créée vers 1600 par les navigateurs néerlandais. Elle n'a pas de légende.",
  },
  Tuc: {
    represente: "Un toucan.",
    reperer:
      "Invisible depuis la France. Elle contient le Petit Nuage de Magellan, une petite galaxie voisine de la nôtre.",
    etoile: "Alpha du Toucan",
    legende:
      "Créée vers 1600 par les navigateurs néerlandais, d'après les toucans d'Amérique du Sud. Elle n'a pas de légende.",
  },
  UMa: {
    represente: "Une grande ourse.",
    reperer:
      "Ses 7 étoiles les plus brillantes forment la « Grande Casserole ». En prolongeant 5 fois le bord de la casserole (côté opposé au manche), on trouve l'étoile polaire. Visible toute l'année depuis la France.",
    etoile: "Alioth",
    legende:
      "Zeus aima la nymphe Callisto. Par jalousie, Héra la changea en ourse. Plus tard, son fils Arcas faillit la tuer à la chasse : Zeus les plaça tous deux dans le ciel, Callisto en Grande Ourse et Arcas en Petite Ourse.",
  },
  UMi: {
    represente: "Une petite ourse.",
    reperer:
      "Une « petite casserole » dont le bout du manche est l'étoile polaire, qui indique toujours le nord. Visible toute l'année depuis la France.",
    etoile: "L'étoile polaire",
    legende:
      "C'est Arcas, le fils de Callisto (la Grande Ourse). L'étoile polaire, presque immobile pendant que tout le ciel tourne autour, a guidé les voyageurs et les marins pendant des siècles.",
  },
  Vel: {
    represente: "Les voiles d'un navire.",
    reperer: "Dans la Voie lactée australe, presque invisible depuis la France.",
    etoile: "Gamma des Voiles (Regor)",
    legende:
      "Elle faisait partie du navire Argo de Jason et des Argonautes, découpé en trois constellations au XVIIIe siècle.",
  },
  Vir: {
    represente: "Une jeune femme qui tient un épi de blé.",
    reperer:
      "Deuxième plus grande constellation, et la plus grande du zodiaque. En prolongeant la courbe du manche de la Grande Ourse jusqu'à Arcturus, puis encore plus loin, on arrive sur Spica, son étoile bleue.",
    etoile: "Spica (« l'épi »)",
    legende:
      "On y voit Déméter, déesse des moissons, ou sa fille Perséphone, ou encore Astrée, déesse de la justice, qui quitta la Terre quand les humains devinrent mauvais.",
  },
  Vol: {
    represente: "Un poisson volant.",
    reperer: "Près de la Carène, invisible depuis la France.",
    etoile: "Bêta du Poisson volant",
    legende:
      "Créée vers 1600 par les navigateurs néerlandais, d'après les poissons volants des mers tropicales. Elle n'a pas de légende.",
  },
  Vul: {
    represente: "Un petit renard tenant une oie.",
    reperer:
      "Faible, au milieu du triangle d'été. Elle contient la nébuleuse Dumbbell, observable aux jumelles.",
    etoile: "Anser (« l'oie »)",
    legende:
      "Créée au XVIIe siècle par Johannes Hevelius. Elle n'a pas de légende grecque.",
  },
};
