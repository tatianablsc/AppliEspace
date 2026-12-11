// Fiches des 88 constellations officielles, rangées par code à 3 lettres
// (le même code que dans le catalogue d'étoiles : "Ori" pour Orion...).
// La meilleure période d'observation n'est pas écrite ici : elle est
// calculée dans l'appli selon la position de l'utilisateur.

export type TexteConstellation = {
  represente: string; // ce que la constellation représente
  reperer: string; // comment la trouver dans le ciel
  etoile: string; // son étoile la plus brillante
  origine: string; // quel peuple ou quel pays l'a inventée, et quand
  legende: string; // la légende ou l'histoire de son nom
};

export const TEXTES_CONSTELLATIONS: Record<string, TexteConstellation> = {
  And: {
    represente: "Une princesse enchaînée à un rocher.",
    reperer:
      "Elle part d'un coin du grand carré de Pégase et forme une longue ligne d'étoiles vers Persée. Elle contient la galaxie d'Andromède, visible à l'œil nu comme une petite tache floue loin des villes.",
    etoile: "Alphératz",
    origine:
      "Grèce antique. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste. Toute la famille de la légende (Céphée, Cassiopée, Andromède, Persée et le monstre marin) se trouve dans la même zone du ciel.",
    legende:
      "Fille du roi Céphée et de la reine Cassiopée, Andromède est attachée à un rocher pour être offerte à un monstre marin, puni pour la vanité de sa mère. Le héros Persée la sauve en tuant le monstre.",
  },
  Ant: {
    represente: "Une pompe à air, la machine pneumatique des physiciens.",
    reperer:
      "Petite et peu lumineuse, elle se trouve sous l'Hydre, très bas sur l'horizon sud depuis la France.",
    etoile: "Alpha de la Machine pneumatique",
    origine:
      "France, années 1750. L'abbé Nicolas-Louis de Lacaille, astronome français, a passé deux ans au cap de Bonne-Espérance, en Afrique du Sud, où il a mesuré près de 10 000 étoiles du ciel austral. Il y a créé 14 constellations, presque toutes en hommage aux outils des sciences et des arts.",
    legende:
      "Pas de légende : c'est un hommage à la machine qui permet de faire le vide, inventée au XVIIe siècle.",
  },
  Aps: {
    represente: "Un oiseau de paradis.",
    reperer: "Tout près du pôle Sud céleste : on ne peut jamais la voir depuis la France.",
    etoile: "Alpha de l'Oiseau de Paradis",
    origine:
      "Pays-Bas, vers 1597. Les navigateurs néerlandais Pieter Dirkszoon Keyser et Frederick de Houtman ont noté les étoiles du ciel austral pendant le premier voyage des Pays-Bas vers l'Indonésie. Le cartographe Petrus Plancius les a dessinées sur un globe céleste en 1598.",
    legende:
      "Pas de légende : elle représente les oiseaux de paradis de Nouvelle-Guinée, dont les Européens ne connaissaient alors que les plumes.",
  },
  Aqr: {
    represente: "Un homme qui verse de l'eau d'une jarre.",
    reperer:
      "Grande mais peu lumineuse, elle se trouve sous Pégase, entre le Capricorne et les Poissons. Son repère est un petit groupe de 4 étoiles en forme de Y : la jarre.",
    etoile: "Sadalsuud",
    origine:
      "Mésopotamie (l'Irak actuel), il y a plus de 3 000 ans. Les Babyloniens y voyaient déjà un géant versant de l'eau, lié au dieu Ea, dieu des eaux douces. Les Grecs l'ont reprise. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste.",
    legende:
      "Constellation du zodiaque. Les Grecs y voyaient Ganymède, un jeune berger enlevé par Zeus pour devenir l'échanson des dieux, celui qui leur servait à boire.",
  },
  Aql: {
    represente: "Un aigle en vol.",
    reperer:
      "Son étoile Altaïr forme, avec Véga (la Lyre) et Deneb (le Cygne), le grand « triangle d'été », très visible les soirs d'été. Altaïr est encadrée par deux étoiles plus faibles, sur une même ligne.",
    etoile: "Altaïr",
    origine:
      "Mésopotamie, puis Grèce. Les Babyloniens voyaient déjà un aigle à cet endroit du ciel. Les Grecs l'ont gardé. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste.",
    legende:
      "C'est l'aigle de Zeus, qui portait sa foudre. C'est lui qui aurait enlevé le berger Ganymède pour l'emmener sur l'Olympe.",
  },
  Ara: {
    represente: "Un autel.",
    reperer:
      "Elle se trouve sous la queue du Scorpion, trop au sud pour être bien vue depuis la France.",
    etoile: "Bêta de l'Autel",
    origine:
      "Grèce antique. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste.",
    legende:
      "Pour les Grecs, c'est l'autel sur lequel les dieux de l'Olympe ont prêté serment avant leur guerre contre les Titans. La Voie lactée au-dessus serait la fumée de l'autel.",
  },
  Ari: {
    represente: "Un bélier.",
    reperer:
      "Petite constellation du zodiaque entre les Poissons et le Taureau. On la repère grâce à deux étoiles proches, Hamal et Sheratan, sous le Triangle.",
    etoile: "Hamal",
    origine:
      "Mésopotamie. Les Babyloniens l'appelaient « l'ouvrier agricole » ; les Grecs en ont fait un bélier. Il y a environ 2 000 ans, le Soleil s'y trouvait au tout début du printemps : c'est pour ça que le Bélier est le premier signe du zodiaque.",
    legende:
      "C'est le bélier à la toison d'or qui a sauvé deux enfants, Phrixos et Hellé. Sa toison est ensuite devenue le trésor recherché par Jason et les Argonautes.",
  },
  Aur: {
    represente: "Un conducteur de char, avec une chèvre dans les bras.",
    reperer:
      "Elle forme un grand pentagone d'étoiles au-dessus d'Orion et du Taureau. Sa très brillante étoile jaune, Capella, est l'une des plus lumineuses du ciel d'hiver.",
    etoile: "Capella",
    origine:
      "Mésopotamie, puis Grèce. Les Babyloniens y voyaient un bâton de berger recourbé ; les Grecs en ont fait un conducteur de char. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste.",
    legende:
      "On y voit Érichthonios, roi d'Athènes, qui aurait inventé le char tiré par quatre chevaux. Capella signifie « petite chèvre » : c'est la chèvre Amalthée, qui a nourri Zeus bébé.",
  },
  Boo: {
    represente: "Un bouvier, un gardien de bœufs.",
    reperer:
      "En prolongeant la courbe du manche de la Grande Ourse, on tombe sur Arcturus, une étoile orangée très brillante. Le Bouvier forme autour d'elle une sorte de cerf-volant.",
    etoile: "Arcturus",
    origine:
      "Grèce antique. Le Bouvier est déjà cité au VIIIe siècle avant J.-C. dans l'Odyssée d'Homère, ce qui en fait l'une des plus anciennes constellations grecques. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste.",
    legende:
      "Le Bouvier semble pousser la Grande Ourse autour du pôle. Arcturus signifie d'ailleurs « le gardien de l'ourse » en grec.",
  },
  Cae: {
    represente: "Un burin, l'outil des graveurs.",
    reperer: "Minuscule et très faible, juste à côté de la Colombe, au ras de l'horizon sud depuis la France.",
    etoile: "Alpha du Burin",
    origine:
      "France, années 1750. L'abbé Nicolas-Louis de Lacaille, astronome français, a passé deux ans au cap de Bonne-Espérance, en Afrique du Sud, où il a mesuré près de 10 000 étoiles du ciel austral. Il y a créé 14 constellations, presque toutes en hommage aux outils des sciences et des arts.",
    legende:
      "Pas de légende : c'est un hommage au burin, l'outil des graveurs.",
  },
  Cam: {
    represente: "Une girafe.",
    reperer:
      "Grande mais très faible, elle occupe la zone entre la Petite Ourse, Cassiopée et le Cocher. Il faut un ciel bien noir pour la voir.",
    etoile: "Bêta de la Girafe",
    origine:
      "Pays-Bas, 1612. Elle a été créée par le cartographe Petrus Plancius dans une grande zone vide près du pôle. Son nom latin, Camelopardalis, voulait dire « chameau-léopard » : c'est ainsi que les Romains appelaient la girafe.",
    legende:
      "Pas de légende grecque. Plancius y voyait le chameau sur lequel Rébecca partit rejoindre Isaac, dans la Bible.",
  },
  Cnc: {
    represente: "Un crabe.",
    reperer:
      "Discrète constellation du zodiaque entre les Gémeaux et le Lion. En son centre se trouve l'amas de la Ruche, un groupe d'étoiles visible comme une petite tache floue.",
    etoile: "Tarf",
    origine:
      "Mésopotamie. Les Babyloniens y voyaient déjà un crabe, ou parfois une tortue. Les Grecs l'ont reprise. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste.",
    legende:
      "Pendant le combat d'Hercule contre l'Hydre de Lerne, la déesse Héra envoya un crabe pincer le pied du héros. Hercule l'écrasa, et Héra le plaça dans le ciel.",
  },
  CVn: {
    represente: "Deux chiens de chasse tenus en laisse.",
    reperer:
      "Juste sous le manche de la Grande Ourse. Son étoile principale, Cor Caroli, est assez seule dans cette zone, ce qui la rend facile à trouver.",
    etoile: "Cor Caroli",
    origine:
      "Pologne, 1690. Elle a été créée par Jan Heweliusz (Johannes Hevelius en latin), le grand astronome de Gdańsk, qui observait le ciel depuis un observatoire installé sur les toits de sa maison. Elle apparaît dans son atlas du ciel, le « Firmamentum Sobiescianum », publié après sa mort.",
    legende:
      "Ce sont les deux chiens du Bouvier, qui l'aident à poursuivre la Grande Ourse.",
  },
  CMa: {
    represente: "Un grand chien.",
    reperer:
      "En prolongeant vers le bas-gauche la ceinture d'Orion (les 3 étoiles alignées), on arrive sur Sirius, l'étoile la plus brillante de tout le ciel nocturne.",
    etoile: "Sirius",
    origine:
      "Égypte, puis Grèce. Les Égyptiens observaient Sirius il y a plus de 4 000 ans pour régler leur calendrier. Les Grecs ont dessiné un chien autour. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste.",
    legende:
      "C'est l'un des chiens du chasseur Orion, qui le suit dans le ciel. Les Égyptiens surveillaient le retour de Sirius à l'aube, qui annonçait la crue du Nil.",
  },
  CMi: {
    represente: "Un petit chien.",
    reperer:
      "Elle est presque réduite à une seule étoile brillante, Procyon, à l'est d'Orion. Procyon forme avec Sirius et Bételgeuse le « triangle d'hiver ».",
    etoile: "Procyon",
    origine:
      "Grèce antique. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste. Elle est presque réduite à deux étoiles : Procyon et Gomeisa.",
    legende:
      "C'est le second chien du chasseur Orion. Procyon signifie « avant le chien » : elle se lève juste avant Sirius.",
  },
  Cap: {
    represente: "Une chèvre avec une queue de poisson.",
    reperer:
      "Constellation du zodiaque en forme de grand triangle aplati, sous l'Aigle. Elle reste assez basse vers le sud depuis la France.",
    etoile: "Deneb Algedi",
    origine:
      "Mésopotamie, il y a plus de 3 000 ans. Les Babyloniens y voyaient déjà une « chèvre-poisson », symbole du dieu Ea. C'est l'une des plus anciennes constellations connues. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste.",
    legende:
      "On y voit le dieu Pan qui, attaqué par le monstre Typhon, sauta dans une rivière : la partie de son corps sous l'eau se transforma en poisson.",
  },
  Car: {
    represente: "La carène, c'est-à-dire la coque d'un navire.",
    reperer:
      "Elle est trop au sud pour être vue depuis la France. Dans l'hémisphère Sud, elle contient Canopus, la deuxième étoile la plus brillante du ciel nocturne.",
    etoile: "Canopus",
    origine:
      "Grèce antique, puis France. Le grand navire Argo faisait partie des 48 constellations de Ptolémée (vers l'an 150). Au XVIIIe siècle, le Français Nicolas-Louis de Lacaille l'a trouvé trop grand et l'a découpé en trois : la Carène, la Poupe et les Voiles.",
    legende:
      "Elle faisait partie du navire Argo, sur lequel Jason et les Argonautes partirent chercher la Toison d'or. Ce navire géant a été découpé en trois constellations au XVIIIe siècle.",
  },
  Cas: {
    represente: "Une reine assise sur son trône.",
    reperer:
      "Ses 5 étoiles principales dessinent un grand W (ou M selon l'heure), de l'autre côté de l'étoile polaire par rapport à la Grande Ourse. Elle est visible toute l'année depuis la France.",
    etoile: "Schédar",
    origine:
      "Grèce antique. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste. En 1572, l'astronome danois Tycho Brahe y a observé une « étoile nouvelle » (en fait une étoile qui explosait), ce qui a prouvé que le ciel des étoiles pouvait changer.",
    legende:
      "Reine d'Éthiopie et mère d'Andromède, Cassiopée se vantait d'être plus belle que les nymphes de la mer. Pour la punir, Poséidon la plaça dans le ciel où elle tourne autour du pôle, parfois la tête en bas.",
  },
  Cen: {
    represente: "Un centaure, mi-homme mi-cheval.",
    reperer:
      "On ne voit que sa partie nord, très bas sur l'horizon sud. Elle contient Alpha du Centaure, le système d'étoiles le plus proche du Soleil, invisible depuis la France.",
    etoile: "Alpha du Centaure",
    origine:
      "Grèce antique. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste. Il y a 2 000 ans, elle était plus haute dans le ciel de la Grèce qu'aujourd'hui : l'axe de la Terre bouge très lentement et change les étoiles visibles au fil des siècles.",
    legende:
      "On y voit Chiron, le plus sage des centaures, qui fut le professeur de héros comme Achille, Jason et Hercule.",
  },
  Cep: {
    represente: "Un roi.",
    reperer:
      "Elle a la forme d'une petite maison au toit pointu, entre Cassiopée et l'étoile polaire. Elle est visible toute l'année depuis la France.",
    etoile: "Aldéramin",
    origine:
      "Grèce antique. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste.",
    legende:
      "Céphée est le roi d'Éthiopie, mari de Cassiopée et père d'Andromède. Il dut accepter de sacrifier sa fille au monstre marin pour sauver son royaume.",
  },
  Cet: {
    represente: "Une baleine, ou plutôt un monstre marin.",
    reperer:
      "Très grande constellation sous les Poissons et le Bélier. Elle contient Mira, une étoile étonnante dont l'éclat change beaucoup en environ 11 mois.",
    etoile: "Diphda",
    origine:
      "Grèce antique. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste. Son étoile Mira (« la merveilleuse ») a été la première étoile variable découverte, en 1596, par l'astronome allemand David Fabricius.",
    legende:
      "C'est le monstre marin envoyé par Poséidon pour dévorer Andromède. Persée le tua juste à temps.",
  },
  Cha: {
    represente: "Un caméléon.",
    reperer: "Tout près du pôle Sud céleste : elle n'est jamais visible depuis la France.",
    etoile: "Alpha du Caméléon",
    origine:
      "Pays-Bas, vers 1597. Les navigateurs néerlandais Pieter Dirkszoon Keyser et Frederick de Houtman ont noté les étoiles du ciel austral pendant le premier voyage des Pays-Bas vers l'Indonésie. Le cartographe Petrus Plancius les a dessinées sur un globe céleste en 1598.",
    legende:
      "Pas de légende : elle s'inspire des animaux exotiques découverts pendant les grands voyages.",
  },
  Cir: {
    represente: "Un compas de dessinateur.",
    reperer: "Petite constellation près d'Alpha du Centaure, invisible depuis la France.",
    etoile: "Alpha du Compas",
    origine:
      "France, années 1750. L'abbé Nicolas-Louis de Lacaille, astronome français, a passé deux ans au cap de Bonne-Espérance, en Afrique du Sud, où il a mesuré près de 10 000 étoiles du ciel austral. Il y a créé 14 constellations, presque toutes en hommage aux outils des sciences et des arts.",
    legende:
      "Pas de légende : c'est un hommage au compas des dessinateurs et des géomètres.",
  },
  Col: {
    represente: "Une colombe.",
    reperer:
      "Sous le Lièvre, lui-même sous Orion. Elle reste très basse sur l'horizon sud depuis la France.",
    etoile: "Phact",
    origine:
      "Pays-Bas, 1592. Elle a été créée par le cartographe Petrus Plancius, à partir d'étoiles qui n'appartenaient à aucune constellation, sous le Lièvre.",
    legende:
      "On y voit la colombe envoyée par Noé depuis l'Arche pour trouver la terre ferme après le Déluge.",
  },
  Com: {
    represente: "Une chevelure.",
    reperer:
      "Entre le Lion et le Bouvier. Elle ressemble à une petite poussière d'étoiles faibles : c'est un amas d'étoiles proche de nous.",
    etoile: "Bêta de la Chevelure de Bérénice",
    origine:
      "Égypte grecque, vers 245 avant J.-C. L'astronome Conon de Samos, qui travaillait à Alexandrie, l'a nommée pour faire plaisir à la reine Bérénice. Elle n'est devenue une vraie constellation qu'en 1602, grâce à l'astronome danois Tycho Brahe.",
    legende:
      "Avec l'Écu de Sobieski, c'est l'une des deux seules constellations liées à une personne réelle : la reine égyptienne Bérénice II. Elle offrit sa chevelure aux dieux pour que son mari revienne vivant de la guerre.",
  },
  CrA: {
    represente: "Une couronne, côté sud.",
    reperer:
      "Un petit arc d'étoiles sous le Sagittaire, très bas sur l'horizon sud depuis la France.",
    etoile: "Alpha de la Couronne australe (Meridiana)",
    origine:
      "Grèce antique. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste.",
    legende:
      "Pour les Grecs, c'était une couronne de lauriers, parfois liée au centaure du Sagittaire, parfois au dieu Dionysos.",
  },
  CrB: {
    represente: "Une couronne, côté nord.",
    reperer:
      "Un joli demi-cercle de 7 étoiles entre le Bouvier et Hercule, très facile à reconnaître.",
    etoile: "Alphecca (aussi appelée Gemma, « la perle »)",
    origine:
      "Grèce antique. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste. Les peuples autochtones d'Amérique du Nord y voyaient aussi un cercle : un cercle de chefs assis, ou de danseurs.",
    legende:
      "C'est la couronne d'Ariane, offerte par le dieu Dionysos le jour de leur mariage. Il la lança dans le ciel où ses joyaux devinrent des étoiles.",
  },
  Crv: {
    represente: "Un corbeau.",
    reperer:
      "Un petit quadrilatère de 4 étoiles bien visibles, sous la Vierge, à droite de l'étoile Spica.",
    etoile: "Gienah",
    origine:
      "Mésopotamie, puis Grèce. Les Babyloniens y voyaient déjà un corbeau posé sur le dos du serpent (l'Hydre). Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste.",
    legende:
      "Apollon envoya un corbeau chercher de l'eau. L'oiseau traîna en route et mentit pour s'excuser. Apollon le punit en le plaçant dans le ciel, pour toujours assoiffé, à côté de la Coupe qu'il ne peut pas atteindre.",
  },
  Crt: {
    represente: "Une coupe.",
    reperer: "À côté du Corbeau, sur le dos de l'Hydre. Ses étoiles sont faibles.",
    etoile: "Delta de la Coupe",
    origine:
      "Grèce antique. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste.",
    legende:
      "C'est la coupe d'Apollon. L'Hydre, sur laquelle elle est posée, empêche le Corbeau d'y boire.",
  },
  Cru: {
    represente: "Une croix.",
    reperer:
      "La plus petite des 88 constellations. Invisible depuis la France, elle est le grand repère du ciel austral et figure sur plusieurs drapeaux (Australie, Nouvelle-Zélande, Brésil).",
    etoile: "Acrux",
    origine:
      "Europe, XVIe siècle. Les marins portugais et espagnols qui naviguaient vers le sud l'utilisaient pour trouver la direction du pôle Sud. Elle est devenue une constellation séparée du Centaure sur les cartes à la fin du XVIe siècle.",
    legende:
      "Les Grecs la voyaient comme une partie du Centaure. Elle est devenue une constellation à part au XVIe siècle, avec les grands voyages des navigateurs européens.",
  },
  Cyg: {
    represente: "Un cygne en vol, les ailes déployées.",
    reperer:
      "Elle forme une grande croix couchée le long de la Voie lactée, d'où son autre nom : la « Croix du Nord ». Deneb, en haut de la croix, fait partie du triangle d'été.",
    etoile: "Deneb",
    origine:
      "Grèce antique. Les Grecs l'appelaient simplement « l'oiseau ». Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste.",
    legende:
      "Zeus se serait transformé en cygne pour séduire la reine Léda. Une autre version y voit Cycnos, changé en cygne alors qu'il pleurait son ami Phaéton tombé dans un fleuve.",
  },
  Del: {
    represente: "Un dauphin.",
    reperer:
      "Petite et charmante, à côté d'Altaïr (l'Aigle). Ses 4 étoiles en losange et sa queue ressemblent vraiment à un dauphin qui saute.",
    etoile: "Rotanev",
    origine:
      "Grèce antique. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste.",
    legende:
      "Le dauphin aurait convaincu la néréide Amphitrite d'épouser Poséidon. Pour le remercier, le dieu de la mer le plaça parmi les étoiles.",
  },
  Dor: {
    represente: "Une dorade, ou un poisson-épée.",
    reperer:
      "Invisible depuis la France. Elle contient une partie du Grand Nuage de Magellan, une petite galaxie voisine de la nôtre.",
    etoile: "Alpha de la Dorade",
    origine:
      "Pays-Bas, vers 1597. Les navigateurs néerlandais Pieter Dirkszoon Keyser et Frederick de Houtman ont noté les étoiles du ciel austral pendant le premier voyage des Pays-Bas vers l'Indonésie. Le cartographe Petrus Plancius les a dessinées sur un globe céleste en 1598.",
    legende:
      "Pas de légende : elle représente la dorade coryphène, un poisson des mers tropicales.",
  },
  Dra: {
    represente: "Un dragon.",
    reperer:
      "Il serpente entre la Grande Ourse et la Petite Ourse. Sa tête est un petit quadrilatère près de l'étoile Véga. Il est visible toute l'année depuis la France.",
    etoile: "Eltanin",
    origine:
      "Grèce antique. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste. Il y a environ 4 700 ans, à l'époque des pyramides d'Égypte, l'étoile polaire n'était pas celle d'aujourd'hui : c'était Thuban, une étoile du Dragon.",
    legende:
      "C'est Ladon, le dragon à cent têtes qui gardait les pommes d'or du jardin des Hespérides. Hercule le tua pour accomplir l'un de ses douze travaux.",
  },
  Equ: {
    represente: "Un petit cheval, ou une tête de cheval.",
    reperer:
      "La deuxième plus petite constellation, entre le Dauphin et Pégase. Ses étoiles sont faibles.",
    etoile: "Kitalpha",
    origine:
      "Grèce antique. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste. C'est la plus petite des 48 constellations de Ptolémée.",
    legende:
      "On y voit Céléris, le frère du cheval ailé Pégase, offert par le dieu Mercure à Castor.",
  },
  Eri: {
    represente: "Un fleuve.",
    reperer:
      "Il commence près de Rigel (Orion) et serpente très loin vers le sud. Depuis la France, on n'en voit que la partie nord ; son étoile principale, Achernar, est invisible.",
    etoile: "Achernar",
    origine:
      "Grèce antique. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste. Les Grecs l'arrêtaient à l'étoile Acamar ; elle a été prolongée jusqu'à Achernar à la Renaissance, quand les marins européens ont découvert le ciel du Sud.",
    legende:
      "C'est le fleuve dans lequel tomba Phaéton, fils du Soleil, qui avait perdu le contrôle du char de son père et risquait de brûler la Terre.",
  },
  For: {
    represente: "Un fourneau de chimiste.",
    reperer: "Faible constellation dans une boucle de l'Éridan, basse sur l'horizon sud.",
    etoile: "Dalim",
    origine:
      "France, années 1750. L'abbé Nicolas-Louis de Lacaille, astronome français, a passé deux ans au cap de Bonne-Espérance, en Afrique du Sud, où il a mesuré près de 10 000 étoiles du ciel austral. Il y a créé 14 constellations, presque toutes en hommage aux outils des sciences et des arts.",
    legende:
      "Pas de légende : c'est un hommage aux fourneaux des chimistes.",
  },
  Gem: {
    represente: "Deux jumeaux.",
    reperer:
      "Constellation du zodiaque en haut à gauche d'Orion. On la reconnaît à ses deux étoiles brillantes et proches, Castor et Pollux, les têtes des jumeaux.",
    etoile: "Pollux",
    origine:
      "Mésopotamie. Les Babyloniens l'appelaient déjà « les grands jumeaux ». Les Grecs l'ont reprise avec Castor et Pollux. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste.",
    legende:
      "Castor et Pollux étaient des jumeaux inséparables. Quand Castor, mortel, mourut au combat, Pollux, immortel, demanda à Zeus de partager son immortalité avec lui. Zeus les réunit dans le ciel.",
  },
  Gru: {
    represente: "Une grue, l'oiseau.",
    reperer: "Sous le Poisson austral, presque invisible depuis la France.",
    etoile: "Alnair",
    origine:
      "Pays-Bas, vers 1597. Les navigateurs néerlandais Pieter Dirkszoon Keyser et Frederick de Houtman ont noté les étoiles du ciel austral pendant le premier voyage des Pays-Bas vers l'Indonésie. Le cartographe Petrus Plancius les a dessinées sur un globe céleste en 1598.",
    legende:
      "Pas de légende grecque. Pour les Égyptiens, la grue était un oiseau sacré lié à l'astronomie.",
  },
  Her: {
    represente: "Le héros Hercule, à genoux.",
    reperer:
      "Entre la Couronne boréale et la Lyre. Son centre est un quadrilatère d'étoiles appelé la « Clé de voûte ». Il contient le grand amas d'étoiles M13, visible aux jumelles.",
    etoile: "Kornéphoros",
    origine:
      "Grèce antique. Les premiers Grecs ne savaient pas qui elle représentait et l'appelaient « l'homme à genoux ». Plus tard, on y a vu Hercule. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste.",
    legende:
      "Hercule, fils de Zeus, est célèbre pour ses douze travaux. Dans le ciel, il pose le pied sur la tête du Dragon, qu'il a vaincu dans le jardin des Hespérides.",
  },
  Hor: {
    represente: "Une horloge à balancier.",
    reperer: "Faible et allongée, près de l'Éridan, invisible depuis la France.",
    etoile: "Alpha de l'Horloge",
    origine:
      "France, années 1750. L'abbé Nicolas-Louis de Lacaille, astronome français, a passé deux ans au cap de Bonne-Espérance, en Afrique du Sud, où il a mesuré près de 10 000 étoiles du ciel austral. Il y a créé 14 constellations, presque toutes en hommage aux outils des sciences et des arts.",
    legende:
      "Pas de légende : c'est un hommage aux horloges, indispensables pour mesurer le temps en astronomie.",
  },
  Hya: {
    represente: "Un serpent d'eau géant.",
    reperer:
      "C'est la plus grande des 88 constellations : elle s'étire sur plus d'un quart du ciel, du Cancer jusqu'à la Balance. Sa tête est un petit groupe d'étoiles sous le Cancer.",
    etoile: "Alphard (« la solitaire »), seule étoile brillante dans sa zone",
    origine:
      "Mésopotamie, puis Grèce. Les Babyloniens y voyaient déjà un long serpent. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste.",
    legende:
      "C'est l'Hydre de Lerne, le monstre à plusieurs têtes qui repoussaient quand on les coupait. Hercule la vainquit lors de son deuxième travail.",
  },
  Hyi: {
    represente: "Un serpent d'eau mâle.",
    reperer: "Près du pôle Sud céleste, invisible depuis la France.",
    etoile: "Bêta de l'Hydre mâle",
    origine:
      "Pays-Bas, vers 1597. Les navigateurs néerlandais Pieter Dirkszoon Keyser et Frederick de Houtman ont noté les étoiles du ciel austral pendant le premier voyage des Pays-Bas vers l'Indonésie. Le cartographe Petrus Plancius les a dessinées sur un globe céleste en 1598.",
    legende:
      "Pas de légende : c'est le pendant austral de la grande Hydre.",
  },
  Ind: {
    represente: "Un Amérindien, avec des flèches.",
    reperer: "Dans le ciel austral, sous le Microscope, invisible depuis la France.",
    etoile: "Alpha de l'Indien",
    origine:
      "Pays-Bas, vers 1597. Les navigateurs néerlandais Pieter Dirkszoon Keyser et Frederick de Houtman ont noté les étoiles du ciel austral pendant le premier voyage des Pays-Bas vers l'Indonésie. Le cartographe Petrus Plancius les a dessinées sur un globe céleste en 1598.",
    legende:
      "Pas de légende : elle représente les peuples rencontrés par les navigateurs pendant leurs voyages.",
  },
  Lac: {
    represente: "Un lézard.",
    reperer:
      "Petit zigzag d'étoiles faibles entre le Cygne, Cassiopée et Andromède.",
    etoile: "Alpha du Lézard",
    origine:
      "Pologne, 1690. Elle a été créée par Jan Heweliusz (Johannes Hevelius en latin), le grand astronome de Gdańsk, qui observait le ciel depuis un observatoire installé sur les toits de sa maison. Elle apparaît dans son atlas du ciel, le « Firmamentum Sobiescianum », publié après sa mort.",
    legende:
      "Pas de légende : un petit lézard qui se faufile entre les grandes constellations.",
  },
  Leo: {
    represente: "Un lion couché.",
    reperer:
      "Constellation du zodiaque, bien visible au printemps. Sa tête et sa crinière forment un point d'interrogation à l'envers (la « Faucille »), avec Régulus en bas.",
    etoile: "Régulus",
    origine:
      "Mésopotamie, il y a plus de 3 000 ans. Les Babyloniens y voyaient déjà un lion. Pour les Égyptiens, le Soleil y passait au moment de la crue du Nil, quand les lions venaient boire au fleuve. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste.",
    legende:
      "C'est le lion de Némée, dont la peau était impossible à percer. Hercule l'étouffa à mains nues lors de son premier travail, puis porta sa peau comme armure.",
  },
  LMi: {
    represente: "Un petit lion.",
    reperer: "Petit groupe d'étoiles faibles entre le Lion et la Grande Ourse.",
    etoile: "Praecipua",
    origine:
      "Pologne, 1690. Elle a été créée par Jan Heweliusz (Johannes Hevelius en latin), le grand astronome de Gdańsk, qui observait le ciel depuis un observatoire installé sur les toits de sa maison. Elle apparaît dans son atlas du ciel, le « Firmamentum Sobiescianum », publié après sa mort.",
    legende:
      "Pas de légende : un petit lion à côté du grand.",
  },
  Lep: {
    represente: "Un lièvre.",
    reperer: "Juste sous les pieds d'Orion, bas vers le sud en hiver.",
    etoile: "Arneb",
    origine:
      "Grèce antique. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste.",
    legende:
      "C'est le gibier préféré du chasseur Orion. Il est placé sous ses pieds, poursuivi par les deux chiens du chasseur.",
  },
  Lib: {
    represente: "Une balance.",
    reperer:
      "Constellation du zodiaque entre la Vierge et le Scorpion. Ses étoiles principales forment un quadrilatère discret.",
    etoile: "Zubeneschamali",
    origine:
      "Mésopotamie. Les Babyloniens l'appelaient déjà « la balance ». Les Grecs, eux, en faisaient les pinces du Scorpion ; ce sont les Romains qui ont rétabli la balance, vers le Ier siècle avant J.-C.",
    legende:
      "C'est la seule constellation du zodiaque qui représente un objet. On y voit la balance d'Astrée, déesse de la justice, représentée par la Vierge voisine. Pour les Grecs, c'étaient les pinces du Scorpion.",
  },
  Lup: {
    represente: "Un loup.",
    reperer: "Entre le Scorpion et le Centaure, très bas sur l'horizon sud depuis la France.",
    etoile: "Alpha du Loup",
    origine:
      "Grèce antique. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste. Les Grecs l'appelaient seulement « la bête sauvage » ; le nom de loup lui a été donné plus tard, à la Renaissance.",
    legende:
      "Les Grecs y voyaient un animal sauvage tenu par le Centaure, qui l'apportait en offrande sur l'Autel voisin.",
  },
  Lyn: {
    represente: "Un lynx.",
    reperer:
      "Longue et très faible, entre la Grande Ourse et les Gémeaux. Il faut un ciel bien noir.",
    etoile: "Alpha du Lynx",
    origine:
      "Pologne, 1690. Elle a été créée par Jan Heweliusz (Johannes Hevelius en latin), le grand astronome de Gdańsk, qui observait le ciel depuis un observatoire installé sur les toits de sa maison. Elle apparaît dans son atlas du ciel, le « Firmamentum Sobiescianum », publié après sa mort.",
    legende:
      "Pas de légende. Hevelius disait qu'il fallait avoir des yeux de lynx pour la voir.",
  },
  Lyr: {
    represente: "Une lyre, l'instrument de musique.",
    reperer:
      "Petite constellation dominée par Véga, une étoile blanche très brillante, presque au-dessus de nos têtes les soirs d'été. Véga fait partie du triangle d'été.",
    etoile: "Véga",
    origine:
      "Grèce antique. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste. En 1850, Véga a été la première étoile (après le Soleil) à être photographiée.",
    legende:
      "C'est la lyre d'Orphée, musicien si doué qu'il charmait les animaux et les pierres. Il descendit aux Enfers pour ramener sa femme Eurydice.",
  },
  Men: {
    represente: "La montagne de la Table, en Afrique du Sud.",
    reperer:
      "Près du pôle Sud céleste, invisible depuis la France. C'est la constellation la plus faible des 88.",
    etoile: "Alpha de la Table",
    origine:
      "France, années 1750. L'abbé Nicolas-Louis de Lacaille, astronome français, a passé deux ans au cap de Bonne-Espérance, en Afrique du Sud, où il a mesuré près de 10 000 étoiles du ciel austral. Il y a créé 14 constellations, presque toutes en hommage aux outils des sciences et des arts.",
    legende:
      "Pas de légende : c'est la montagne de la Table, au pied de laquelle Lacaille observait le ciel.",
  },
  Mic: {
    represente: "Un microscope.",
    reperer: "Faible, sous le Capricorne, très basse sur l'horizon sud depuis la France.",
    etoile: "Gamma du Microscope",
    origine:
      "France, années 1750. L'abbé Nicolas-Louis de Lacaille, astronome français, a passé deux ans au cap de Bonne-Espérance, en Afrique du Sud, où il a mesuré près de 10 000 étoiles du ciel austral. Il y a créé 14 constellations, presque toutes en hommage aux outils des sciences et des arts.",
    legende:
      "Pas de légende : c'est un hommage au microscope.",
  },
  Mon: {
    represente: "Une licorne.",
    reperer:
      "Au milieu du triangle d'hiver (Bételgeuse, Sirius, Procyon). Ses étoiles sont faibles, mais elle traverse une jolie zone de la Voie lactée.",
    etoile: "Bêta de la Licorne",
    origine:
      "Pays-Bas, 1612. Elle a été créée par le cartographe Petrus Plancius, dans une zone vide entre Orion, le Grand Chien et le Petit Chien.",
    legende:
      "Pas de légende grecque. La licorne est un animal légendaire, symbole de pureté au Moyen Âge.",
  },
  Mus: {
    represente: "Une mouche.",
    reperer: "Juste sous la Croix du Sud, invisible depuis la France.",
    etoile: "Alpha de la Mouche",
    origine:
      "Pays-Bas, vers 1597. Les navigateurs néerlandais Pieter Dirkszoon Keyser et Frederick de Houtman ont noté les étoiles du ciel austral pendant le premier voyage des Pays-Bas vers l'Indonésie. Le cartographe Petrus Plancius les a dessinées sur un globe céleste en 1598.",
    legende:
      "Pas de légende : c'est la seule constellation qui représente un insecte.",
  },
  Nor: {
    represente: "Une règle et une équerre.",
    reperer: "Petite et faible, entre le Loup et l'Autel, invisible depuis la France.",
    etoile: "Gamma 2 de la Règle",
    origine:
      "France, années 1750. L'abbé Nicolas-Louis de Lacaille, astronome français, a passé deux ans au cap de Bonne-Espérance, en Afrique du Sud, où il a mesuré près de 10 000 étoiles du ciel austral. Il y a créé 14 constellations, presque toutes en hommage aux outils des sciences et des arts.",
    legende:
      "Pas de légende : c'est un hommage à la règle et à l'équerre des géomètres.",
  },
  Oct: {
    represente: "Un octant, instrument de navigation.",
    reperer:
      "Elle contient le pôle Sud céleste. Elle est donc toujours invisible depuis la France.",
    etoile: "Nu de l'Octant",
    origine:
      "France, années 1750. L'abbé Nicolas-Louis de Lacaille, astronome français, a passé deux ans au cap de Bonne-Espérance, en Afrique du Sud, où il a mesuré près de 10 000 étoiles du ciel austral. Il y a créé 14 constellations, presque toutes en hommage aux outils des sciences et des arts.",
    legende:
      "Pas de légende : c'est un hommage à l'octant, qui servait aux marins à mesurer la hauteur des étoiles.",
  },
  Oph: {
    represente: "Un homme qui tient un serpent.",
    reperer:
      "Grande constellation au-dessus du Scorpion, en forme de grosse maison. Elle sépare le Serpent en deux morceaux. Le Soleil la traverse chaque année, même si elle ne fait pas partie du zodiaque traditionnel.",
    etoile: "Rasalhague",
    origine:
      "Grèce antique. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste. En 1604, l'astronome allemand Johannes Kepler y a observé l'explosion d'une étoile, visible à l'œil nu pendant plus d'un an.",
    legende:
      "On y voit Asclépios, dieu de la médecine, capable de ramener les morts à la vie. Le serpent est devenu le symbole de la médecine, qu'on retrouve encore sur les pharmacies.",
  },
  Ori: {
    represente: "Un chasseur géant.",
    reperer:
      "La plus facile à reconnaître du ciel d'hiver : 3 étoiles alignées forment sa ceinture, entourées de 4 étoiles brillantes, dont Bételgeuse (orange) et Rigel (bleue). Sous la ceinture, la nébuleuse d'Orion est visible comme une petite tache floue.",
    etoile: "Rigel",
    origine:
      "Mésopotamie, puis Grèce. Les Babyloniens l'appelaient « le vrai berger du dieu Anu ». Les Égyptiens y voyaient Osiris, dieu de la renaissance. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste.",
    legende:
      "Orion se vantait de pouvoir tuer tous les animaux de la Terre. La déesse Gaïa envoya un scorpion qui le piqua. Les deux sont placés à l'opposé dans le ciel : quand le Scorpion se lève, Orion se couche.",
  },
  Pav: {
    represente: "Un paon.",
    reperer: "Dans le ciel austral, invisible depuis la France.",
    etoile: "Peacock (« paon » en anglais)",
    origine:
      "Pays-Bas, vers 1597. Les navigateurs néerlandais Pieter Dirkszoon Keyser et Frederick de Houtman ont noté les étoiles du ciel austral pendant le premier voyage des Pays-Bas vers l'Indonésie. Le cartographe Petrus Plancius les a dessinées sur un globe céleste en 1598.",
    legende:
      "Pas de légende grecque. Pour les Grecs, le paon était l'oiseau de la déesse Héra.",
  },
  Peg: {
    represente: "Un cheval ailé.",
    reperer:
      "Son corps forme le « grand carré de Pégase », 4 étoiles qui dessinent un immense carré, bien visible en automne. Une des étoiles du carré appartient en fait à Andromède.",
    etoile: "Enif",
    origine:
      "Mésopotamie, puis Grèce. Les Babyloniens appelaient son grand carré « le champ ». Les Grecs en ont fait le cheval ailé. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste.",
    legende:
      "Pégase est né du sang de la Méduse quand Persée lui coupa la tête. Le héros Bellérophon le monta pour combattre la Chimère, avant que le cheval ne s'envole vers l'Olympe.",
  },
  Per: {
    represente: "Le héros Persée.",
    reperer:
      "Entre Cassiopée et les Pléiades. Elle contient Algol, une étoile dont l'éclat baisse nettement pendant quelques heures tous les 3 jours environ.",
    etoile: "Mirfak",
    origine:
      "Grèce antique. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste. Chaque année vers le 12 août, les étoiles filantes des Perséides semblent sortir de cette constellation, d'où leur nom.",
    legende:
      "Persée coupa la tête de la Méduse, dont le regard changeait les gens en pierre. Algol, « l'étoile du démon », représente l'œil de la Méduse. Il sauva ensuite Andromède du monstre marin.",
  },
  Phe: {
    represente: "Un phénix, oiseau qui renaît de ses cendres.",
    reperer: "Dans le ciel austral, au ras de l'horizon sud depuis le sud de la France.",
    etoile: "Ankaa",
    origine:
      "Pays-Bas, vers 1597. Les navigateurs néerlandais Pieter Dirkszoon Keyser et Frederick de Houtman ont noté les étoiles du ciel austral pendant le premier voyage des Pays-Bas vers l'Indonésie. Le cartographe Petrus Plancius les a dessinées sur un globe céleste en 1598.",
    legende:
      "Le phénix est un oiseau légendaire qui brûle à la fin de sa vie, puis renaît de ses cendres.",
  },
  Pic: {
    represente: "Un chevalet de peintre.",
    reperer: "Près de Canopus, invisible depuis la France.",
    etoile: "Alpha du Peintre",
    origine:
      "France, années 1750. L'abbé Nicolas-Louis de Lacaille, astronome français, a passé deux ans au cap de Bonne-Espérance, en Afrique du Sud, où il a mesuré près de 10 000 étoiles du ciel austral. Il y a créé 14 constellations, presque toutes en hommage aux outils des sciences et des arts.",
    legende:
      "Pas de légende : c'est un hommage aux peintres.",
  },
  Psc: {
    represente: "Deux poissons reliés par un ruban.",
    reperer:
      "Constellation du zodiaque, sous le carré de Pégase. Ses étoiles sont faibles. Un petit cercle d'étoiles, « l'Anneau », forme l'un des poissons.",
    etoile: "Alpherg",
    origine:
      "Mésopotamie. Les Babyloniens y voyaient une hirondelle et une déesse reliées par un ruban. Les Grecs en ont fait deux poissons. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste.",
    legende:
      "Pour fuir le monstre Typhon, Aphrodite et son fils Éros se changèrent en poissons et plongèrent dans un fleuve, attachés par une corde pour ne pas se perdre.",
  },
  PsA: {
    represente: "Un poisson du sud.",
    reperer:
      "Presque réduite à Fomalhaut, une étoile brillante et isolée, basse vers le sud en automne.",
    etoile: "Fomalhaut (« la bouche du poisson »)",
    origine:
      "Mésopotamie, puis Grèce. C'est un poisson très ancien, plus ancien encore que les Poissons du zodiaque. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste.",
    legende:
      "C'est le poisson qui boit l'eau versée par le Verseau. On le dit parfois père des deux Poissons du zodiaque.",
  },
  Pup: {
    represente: "La poupe, l'arrière d'un navire.",
    reperer:
      "À gauche de Sirius, dans la Voie lactée. Depuis la France, on n'en voit que la partie nord, basse sur l'horizon.",
    etoile: "Naos",
    origine:
      "Grèce antique, puis France. Le grand navire Argo faisait partie des 48 constellations de Ptolémée (vers l'an 150). Au XVIIIe siècle, le Français Nicolas-Louis de Lacaille l'a trouvé trop grand et l'a découpé en trois : la Carène, la Poupe et les Voiles.",
    legende:
      "Elle faisait partie du navire Argo de Jason et des Argonautes, partis chercher la Toison d'or.",
  },
  Pyx: {
    represente: "Une boussole de navire.",
    reperer: "Petite et faible, à côté de la Poupe, basse sur l'horizon sud.",
    etoile: "Alpha de la Boussole",
    origine:
      "France, années 1750. L'abbé Nicolas-Louis de Lacaille, astronome français, a passé deux ans au cap de Bonne-Espérance, en Afrique du Sud, où il a mesuré près de 10 000 étoiles du ciel austral. Il y a créé 14 constellations, presque toutes en hommage aux outils des sciences et des arts.",
    legende:
      "Pas de légende : c'est la boussole d'un navire, placée à côté des morceaux du navire Argo.",
  },
  Ret: {
    represente: "Un réticule, la grille de visée d'une lunette.",
    reperer: "Petit losange près du Grand Nuage de Magellan, invisible depuis la France.",
    etoile: "Alpha du Réticule",
    origine:
      "France, années 1750. L'abbé Nicolas-Louis de Lacaille, astronome français, a passé deux ans au cap de Bonne-Espérance, en Afrique du Sud, où il a mesuré près de 10 000 étoiles du ciel austral. Il y a créé 14 constellations, presque toutes en hommage aux outils des sciences et des arts.",
    legende:
      "Pas de légende : c'est un hommage au réticule, la grille de visée avec laquelle Lacaille mesurait la position des étoiles.",
  },
  Sge: {
    represente: "Une flèche.",
    reperer:
      "Petite mais facile à reconnaître : 4 étoiles en forme de flèche, entre l'Aigle et le Cygne.",
    etoile: "Gamma de la Flèche",
    origine:
      "Grèce antique. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste. Bien qu'elle soit minuscule, les Grecs la connaissaient déjà, car sa forme de flèche est très nette.",
    legende:
      "On y voit la flèche avec laquelle Hercule tua l'aigle qui dévorait chaque jour le foie de Prométhée, puni par Zeus pour avoir donné le feu aux humains.",
  },
  Sgr: {
    represente: "Un archer, mi-homme mi-cheval.",
    reperer:
      "Constellation du zodiaque, basse vers le sud en été. Ses étoiles principales dessinent une théière. Le centre de notre galaxie, la Voie lactée, se trouve dans sa direction.",
    etoile: "Kaus Australis",
    origine:
      "Mésopotamie. Les Babyloniens y voyaient Pabilsag, un dieu archer mi-homme mi-animal, avec des ailes. Les Grecs l'ont repris sous forme de centaure. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste.",
    legende:
      "C'est un centaure qui tend son arc vers le cœur du Scorpion voisin, prêt à venger Orion.",
  },
  Sco: {
    represente: "Un scorpion.",
    reperer:
      "Constellation du zodiaque, basse vers le sud en été. Sa longue queue courbée se termine par un dard. Son cœur est Antarès, une énorme étoile rouge.",
    etoile: "Antarès (« le rival de Mars », à cause de sa couleur rouge)",
    origine:
      "Mésopotamie, il y a plus de 3 000 ans. Les Babyloniens y voyaient déjà un scorpion : c'est l'une des rares constellations qui ressemblent vraiment à ce qu'elles représentent. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste.",
    legende:
      "C'est le scorpion envoyé pour piquer le chasseur Orion. Ils ont été placés aux deux bouts du ciel pour qu'ils ne se croisent jamais.",
  },
  Scl: {
    represente: "Un atelier de sculpteur.",
    reperer: "Faible, sous la Baleine, très basse sur l'horizon sud. Elle contient le pôle Sud de notre galaxie.",
    etoile: "Alpha du Sculpteur",
    origine:
      "France, années 1750. L'abbé Nicolas-Louis de Lacaille, astronome français, a passé deux ans au cap de Bonne-Espérance, en Afrique du Sud, où il a mesuré près de 10 000 étoiles du ciel austral. Il y a créé 14 constellations, presque toutes en hommage aux outils des sciences et des arts.",
    legende:
      "Pas de légende : c'est un hommage aux sculpteurs.",
  },
  Sct: {
    represente: "Un bouclier.",
    reperer:
      "Petite, sous l'Aigle, dans une zone très riche de la Voie lactée appelée le « nuage de l'Écu ».",
    etoile: "Alpha de l'Écu",
    origine:
      "Pologne, 1684. Elle a été créée par Jan Heweliusz (Johannes Hevelius), le grand astronome de Gdańsk, pour honorer le roi de Pologne Jean III Sobieski, son protecteur. Son nom complet était « Scutum Sobiescianum », le bouclier de Sobieski. Elle figure dans son atlas du ciel publié en 1690.",
    legende:
      "Le roi Jean III Sobieski a sauvé Vienne, assiégée par l'armée ottomane, à la bataille de Vienne en 1683.",
  },
  Ser: {
    represente: "Un serpent.",
    reperer:
      "C'est la seule constellation coupée en deux morceaux : la tête d'un côté d'Ophiuchus et la queue de l'autre, car Ophiuchus tient le serpent dans ses mains.",
    etoile: "Unukalhai (« le cou du serpent »)",
    origine:
      "Grèce antique. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste. En 1930, quand l'Union astronomique internationale a fixé les frontières officielles des constellations, le Serpent est resté coupé en deux morceaux.",
    legende:
      "C'est le serpent d'Asclépios, dieu de la médecine. Le serpent, qui change de peau, était pour les Grecs un symbole de renaissance et de guérison.",
  },
  Sex: {
    represente: "Un sextant, instrument de mesure des angles.",
    reperer: "Très faible, sous le Lion, à côté de Régulus.",
    etoile: "Alpha du Sextant",
    origine:
      "Pologne, 1690. Elle a été créée par Jan Heweliusz (Johannes Hevelius en latin), le grand astronome de Gdańsk, qui observait le ciel depuis un observatoire installé sur les toits de sa maison. Elle apparaît dans son atlas du ciel, le « Firmamentum Sobiescianum », publié après sa mort. Le sextant lui rappelait celui qu'il avait perdu en 1679, dans l'incendie de son observatoire.",
    legende:
      "Pas de légende : c'est un hommage au sextant, l'instrument qui mesure les angles entre les étoiles.",
  },
  Tau: {
    represente: "Un taureau.",
    reperer:
      "Constellation du zodiaque, en haut à droite d'Orion. Sa tête est un V d'étoiles (les Hyades) avec Aldébaran, une étoile orange, comme œil. Les Pléiades, petit groupe d'étoiles bleues, sont sur son dos.",
    etoile: "Aldébaran",
    origine:
      "Mésopotamie, il y a plus de 4 000 ans. Les Babyloniens l'appelaient déjà « le taureau du ciel ». On pense que des dessins de la grotte de Lascaux, vieux de 17 000 ans, représentent déjà le Taureau et les Pléiades. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste.",
    legende:
      "Zeus se transforma en taureau blanc pour enlever la princesse Europe et l'emmener jusqu'en Crète. C'est elle qui a donné son nom à l'Europe.",
  },
  Tel: {
    represente: "Un télescope.",
    reperer: "Sous le Sagittaire, très basse et presque invisible depuis la France.",
    etoile: "Alpha du Télescope",
    origine:
      "France, années 1750. L'abbé Nicolas-Louis de Lacaille, astronome français, a passé deux ans au cap de Bonne-Espérance, en Afrique du Sud, où il a mesuré près de 10 000 étoiles du ciel austral. Il y a créé 14 constellations, presque toutes en hommage aux outils des sciences et des arts.",
    legende:
      "Pas de légende : c'est un hommage au télescope.",
  },
  Tri: {
    represente: "Un triangle.",
    reperer:
      "Petit triangle allongé entre Andromède et le Bélier. Elle contient la galaxie du Triangle, l'une des plus proches de la nôtre.",
    etoile: "Bêta du Triangle",
    origine:
      "Grèce antique. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste.",
    legende:
      "Les Grecs y voyaient le delta, la lettre grecque en forme de triangle, ou le delta du Nil en Égypte.",
  },
  TrA: {
    represente: "Un triangle, côté sud.",
    reperer: "Triangle bien net près d'Alpha du Centaure, invisible depuis la France.",
    etoile: "Atria",
    origine:
      "Pays-Bas, vers 1597. Les navigateurs néerlandais Pieter Dirkszoon Keyser et Frederick de Houtman ont noté les étoiles du ciel austral pendant le premier voyage des Pays-Bas vers l'Indonésie. Le cartographe Petrus Plancius les a dessinées sur un globe céleste en 1598.",
    legende:
      "Pas de légende : c'est le pendant austral du Triangle.",
  },
  Tuc: {
    represente: "Un toucan.",
    reperer:
      "Invisible depuis la France. Elle contient le Petit Nuage de Magellan, une petite galaxie voisine de la nôtre.",
    etoile: "Alpha du Toucan",
    origine:
      "Pays-Bas, vers 1597. Les navigateurs néerlandais Pieter Dirkszoon Keyser et Frederick de Houtman ont noté les étoiles du ciel austral pendant le premier voyage des Pays-Bas vers l'Indonésie. Le cartographe Petrus Plancius les a dessinées sur un globe céleste en 1598.",
    legende:
      "Pas de légende : elle représente le toucan, oiseau d'Amérique du Sud au grand bec.",
  },
  UMa: {
    represente: "Une grande ourse.",
    reperer:
      "Ses 7 étoiles les plus brillantes forment la « Grande Casserole ». En prolongeant 5 fois le bord de la casserole (côté opposé au manche), on trouve l'étoile polaire. Visible toute l'année depuis la France.",
    etoile: "Alioth",
    origine:
      "Connue par presque toutes les civilisations. Les Grecs y voyaient une ourse, les Romains sept bœufs (ce qui a donné le mot « septentrion », le nord), les Chinois une louche, les Anglais une charrue. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste.",
    legende:
      "Zeus aima la nymphe Callisto. Par jalousie, Héra la changea en ourse. Plus tard, son fils Arcas faillit la tuer à la chasse : Zeus les plaça tous deux dans le ciel, Callisto en Grande Ourse et Arcas en Petite Ourse.",
  },
  UMi: {
    represente: "Une petite ourse.",
    reperer:
      "Une « petite casserole » dont le bout du manche est l'étoile polaire, qui indique toujours le nord. Visible toute l'année depuis la France.",
    etoile: "L'étoile polaire",
    origine:
      "Grèce antique. Selon la tradition, le savant grec Thalès l'aurait fait connaître vers 600 avant J.-C. pour aider les marins à trouver le nord, comme le faisaient déjà les Phéniciens. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste.",
    legende:
      "C'est Arcas, le fils de Callisto (la Grande Ourse). L'étoile polaire, presque immobile pendant que tout le ciel tourne autour, a guidé les voyageurs et les marins pendant des siècles.",
  },
  Vel: {
    represente: "Les voiles d'un navire.",
    reperer: "Dans la Voie lactée australe, presque invisible depuis la France.",
    etoile: "Gamma des Voiles (Regor)",
    origine:
      "Grèce antique, puis France. Le grand navire Argo faisait partie des 48 constellations de Ptolémée (vers l'an 150). Au XVIIIe siècle, le Français Nicolas-Louis de Lacaille l'a trouvé trop grand et l'a découpé en trois : la Carène, la Poupe et les Voiles.",
    legende:
      "Elle faisait partie du navire Argo de Jason et des Argonautes, découpé en trois constellations au XVIIIe siècle.",
  },
  Vir: {
    represente: "Une jeune femme qui tient un épi de blé.",
    reperer:
      "Deuxième plus grande constellation, et la plus grande du zodiaque. En prolongeant la courbe du manche de la Grande Ourse jusqu'à Arcturus, puis encore plus loin, on arrive sur Spica, son étoile bleue.",
    etoile: "Spica (« l'épi »)",
    origine:
      "Mésopotamie. Les Babyloniens l'appelaient « le sillon », et son étoile Spica était l'épi de blé de la déesse des récoltes. Elle fait partie des 48 constellations décrites vers l'an 150 par Ptolémée, un astronome grec qui vivait à Alexandrie, en Égypte, dans son livre l'Almageste.",
    legende:
      "On y voit Déméter, déesse des moissons, ou sa fille Perséphone, ou encore Astrée, déesse de la justice, qui quitta la Terre quand les humains devinrent mauvais.",
  },
  Vol: {
    represente: "Un poisson volant.",
    reperer: "Près de la Carène, invisible depuis la France.",
    etoile: "Bêta du Poisson volant",
    origine:
      "Pays-Bas, vers 1597. Les navigateurs néerlandais Pieter Dirkszoon Keyser et Frederick de Houtman ont noté les étoiles du ciel austral pendant le premier voyage des Pays-Bas vers l'Indonésie. Le cartographe Petrus Plancius les a dessinées sur un globe céleste en 1598.",
    legende:
      "Pas de légende : elle représente les poissons volants que les marins voyaient sauter au-dessus des vagues.",
  },
  Vul: {
    represente: "Un petit renard tenant une oie.",
    reperer:
      "Faible, au milieu du triangle d'été. Elle contient la nébuleuse Dumbbell, observable aux jumelles.",
    etoile: "Anser (« l'oie »)",
    origine:
      "Pologne, 1690. Elle a été créée par Jan Heweliusz (Johannes Hevelius en latin), le grand astronome de Gdańsk, qui observait le ciel depuis un observatoire installé sur les toits de sa maison. Elle apparaît dans son atlas du ciel, le « Firmamentum Sobiescianum », publié après sa mort.",
    legende:
      "Pas de légende grecque : Hevelius y avait dessiné un renard qui tient une oie dans sa gueule.",
  },
};
