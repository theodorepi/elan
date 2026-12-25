// Bibliothèque d'exercices.
// Une ligne = nom | groupe | matériel (a+b = les deux) | mesure | consigne
// Mesures : kg (charge × reps), pc (reps + lest), rep (reps), sec (durée), secl (durée + lest), cm (hauteur ou distance × reps), cht (chrono, le plus court est le meilleur)
// Un « / » après la mesure signifie « par côté ».
// L'identifiant vient du nom : ne pas renommer un exercice sans fixer l'ancien identifiant avec « #ancien-id » en fin de nom.

import { EN } from './en.js';

export const CATS = {
  muscu: 'Muscu',
  cali: 'Calisthénie',
  explo: 'Explosivité',
  mob: 'Mobilité',
  prev: 'Prévention',
};

export const EQUIP = {
  barre: 'Barre et disques', rack: 'Rack', banc: 'Banc', halteres: 'Haltères', kettlebell: 'Kettlebell',
  machine: 'Machines', poulie: 'Poulie', traction: 'Barre de traction', dips: 'Barres parallèles',
  parallettes: 'Parallettes', anneaux: 'Anneaux', elastique: 'Élastique', medball: 'Médecine-ball',
  box: 'Box ou marche', corde: 'Corde à sauter', rouleau: 'Rouleau ou roue', mur: 'Mur',
};

const RAW = {
muscu: `
Développé couché barre|Pectoraux|barre+banc+rack|kg|Omoplates serrées, pieds ancrés, la barre touche le bas des pectoraux.
Développé couché haltères|Pectoraux|halteres+banc|kg|Descends jusqu'à l'étirement, coudes à 45° du buste. Note la charge d'un haltère.
Développé couché prise serrée|Triceps|barre+banc+rack|kg|Mains à largeur d'épaules, coudes près du corps.
Développé incliné barre|Pectoraux|barre+banc+rack|kg|Banc à 30°, la barre descend en haut des pectoraux.
Développé incliné haltères|Pectoraux|halteres+banc|kg|Banc à 30°, pousse en rapprochant légèrement les haltères.
Développé décliné barre|Pectoraux|barre+banc+rack|kg|Barre vers le bas des pectoraux, trajectoire contrôlée.
Développé machine convergente|Pectoraux|machine|kg|Règle le siège pour pousser à hauteur du milieu des pectoraux.
Développé au sol haltères|Pectoraux|halteres|kg|Marque une pause quand les coudes touchent le sol.
Écarté couché haltères|Pectoraux|halteres+banc|kg|Coudes légèrement fléchis et fixes, ouvre jusqu'à l'étirement.
Écarté poulie vis-à-vis|Pectoraux|poulie|kg|Buste penché, ramène les mains devant le sternum.
Écarté poulie basse|Pectoraux|poulie|kg|Monte les mains en arc jusqu'à hauteur du visage.
Pec deck|Pectoraux|machine|kg|Garde les épaules basses et contrôle le retour.
Pull-over haltère|Pectoraux|halteres+banc|kg|Bras presque tendus, côtes basses pendant la descente.
Soulevé de terre|Dos|barre|kg|Barre contre les tibias, dos plat, pousse le sol avec les jambes.
Soulevé de terre sumo|Fessiers|barre|kg|Pieds larges, genoux poussés vers l'extérieur, buste plus droit.
Rowing barre|Dos|barre|kg|Buste penché et fixe, tire la barre vers le nombril.
Rowing Pendlay|Dos|barre|kg|Chaque répétition repart du sol, tirage explosif.
Rowing haltère à un bras|Dos|halteres+banc|kg/|Tire le coude vers la hanche sans tourner le buste.
Rowing buste appuyé|Dos|halteres+banc|kg|Poitrine sur le banc incliné, aucune triche avec le bas du dos.
Rowing T-bar|Dos|barre|kg|Buste fixe, serre les omoplates en haut.
Rowing assis à la poulie|Dos|poulie|kg|Buste droit, étire les dorsaux à chaque retour.
Rowing machine|Dos|machine|kg|Poitrine contre l'appui, tire avec les coudes.
Tirage vertical prise large|Dos|poulie|kg|Tire la barre vers le haut de la poitrine, épaules basses.
Tirage vertical prise neutre|Dos|poulie|kg|Coudes vers les poches, buste à peine incliné.
Tirage vertical à un bras|Dos|poulie|kg/|Laisse l'omoplate monter, puis tire le coude vers la hanche.
Pull-over à la poulie|Dos|poulie|kg|Bras presque tendus, amène la barre aux cuisses.
Shrugs haltères|Dos|halteres|kg|Monte les épaules vers les oreilles sans rouler.
Extension lombaire au banc|Dos|machine|kg|Remonte jusqu'à l'alignement, sans cambrer au-delà.
Good morning|Ischios|barre+rack|kg|Recule les hanches, dos plat, charge légère au début.
Développé militaire barre|Épaules|barre+rack|kg|Fessiers et abdos serrés, passe la tête sous la barre en haut.
Développé épaules haltères|Épaules|halteres+banc|kg|Avant-bras verticaux, ne cambre pas.
Développé Arnold|Épaules|halteres+banc|kg|Tourne les paumes vers l'avant pendant la montée.
Développé épaules machine|Épaules|machine|kg|Dos plaqué, descends jusqu'à hauteur du menton.
Landmine press à un bras|Épaules|barre|kg/|Pousse vers l'avant et le haut, côtes basses. Doux pour l'épaule.
Push press|Épaules|barre+rack|kg|Courte flexion des genoux, puis transfère la poussée des jambes à la barre.
Élévations latérales haltères|Épaules|halteres|kg|Monte les coudes jusqu'à l'horizontale, sans élan.
Élévations latérales poulie|Épaules|poulie|kg/|Câble derrière ou devant toi, tension continue.
Élévations frontales|Épaules|halteres|kg|Monte jusqu'à hauteur des yeux, buste immobile.
Oiseau haltères|Épaules|halteres|kg|Buste penché, ouvre les bras avec l'arrière d'épaule.
Oiseau machine|Épaules|machine|kg|Bras presque tendus, sans serrer les omoplates à fond.
Face pull|Épaules|poulie|kg|Tire la corde vers le front, coudes hauts, pouces vers l'arrière.
Tirage menton prise large|Épaules|barre|kg|Mains larges, arrête les coudes à hauteur d'épaules.
Curl barre|Biceps|barre|kg|Coudes fixes le long du corps, descente lente.
Curl barre EZ|Biceps|barre|kg|Prise plus douce pour les poignets, même exécution stricte.
Curl haltères|Biceps|halteres|kg|Tourne la paume vers le haut en montant.
Curl marteau|Biceps|halteres|kg|Paumes face à face, coudes fixes.
Curl incliné haltères|Biceps|halteres+banc|kg|Banc à 60°, bras derrière le buste pour l'étirement.
Curl pupitre|Biceps|barre+machine|kg|Aisselles calées, ne verrouille pas brutalement en bas.
Curl à la poulie|Biceps|poulie|kg|Tension continue, coudes légèrement en avant.
Curl concentré|Biceps|halteres|kg/|Coude calé contre la cuisse, contraction en haut.
Extension triceps à la poulie|Triceps|poulie|kg|Coudes collés au corps, tends complètement les bras.
Extension triceps au-dessus de la tête|Triceps|poulie|kg|Coudes vers l'avant, étirement complet en bas.
Barre au front|Triceps|barre+banc|kg|Descends la barre derrière le front, coudes fixes.
Kickback haltère|Triceps|halteres|kg/|Bras parallèle au sol, seul l'avant-bras bouge.
Dips machine|Triceps|machine|kg|Coudes vers l'arrière, épaules basses.
Curl poignets|Avant-bras|halteres|kg|Avant-bras posés, amplitude complète.
Extension des poignets|Avant-bras|halteres|kg|Paumes vers le sol, mouvement lent.
Marche du fermier|Avant-bras|halteres|secl|Grand, épaules basses, petits pas rapides.
Suspension à la barre|Avant-bras|traction|secl|Prise complète, épaules actives.
Back squat|Quadriceps|barre+rack|kg|Inspire, gaine, descends au moins à la parallèle, genoux dans l'axe des pieds.
Front squat|Quadriceps|barre+rack|kg|Coudes hauts, buste droit pendant toute la montée.
Goblet squat|Quadriceps|halteres|kg|Charge contre la poitrine, coudes entre les genoux.
Hack squat|Quadriceps|machine|kg|Dos plaqué, descente contrôlée et profonde.
Presse à cuisses|Quadriceps|machine|kg|Garde le bassin collé au siège en bas.
Leg extension|Quadriceps|machine|kg|Pause d'une seconde jambes tendues.
Squat bulgare haltères|Quadriceps|halteres+banc|kg/|Pied arrière sur le banc, descends à la verticale.
Fente avant haltères|Quadriceps|halteres|kg/|Grand pas, genou arrière près du sol.
Fente arrière haltères|Quadriceps|halteres|kg/|Recule la jambe, garde l'appui sur le talon avant.
Fentes marchées|Quadriceps|halteres|kg/|Pas réguliers, buste droit, genou stable.
Montée sur box haltères|Quadriceps|halteres+box|kg/|Pousse avec la jambe du haut, sans élan de celle du bas.
Soulevé de terre roumain|Ischios|barre|kg|Hanches en arrière, barre contre les cuisses, étire les ischios.
Soulevé de terre roumain haltères|Ischios|halteres|kg|Genoux à peine fléchis, dos plat.
Soulevé de terre jambes tendues sur une jambe|Ischios|halteres|kg/|Bassin de face, la jambe arrière prolonge le buste.
Leg curl allongé|Ischios|machine|kg|Hanches collées au banc, descente lente.
Leg curl assis|Ischios|machine|kg|Buste légèrement penché pour étirer davantage.
Hip thrust barre|Fessiers|barre+banc|kg|Menton rentré, tibias verticaux en haut, pause d'une seconde.
Hip thrust sur une jambe|Fessiers|banc|pc/|Bassin horizontal, pousse dans le talon.
Pull through à la poulie|Fessiers|poulie|kg|Charnière de hanche, finis fessiers serrés.
Abduction machine|Fessiers|machine|kg|Pousse les genoux vers l'extérieur, retour freiné.
Adduction machine|Fessiers|machine|kg|Amplitude confortable, mouvement lent.
Mollets debout|Mollets|machine|kg|Étire bien en bas, pause en haut.
Mollets assis|Mollets|machine|kg|Amplitude complète, sans rebond.
Mollets sur une jambe|Mollets|box|pc/|Talon sous la marche, monte sur le gros orteil.
Crunch à la poulie|Abdos|poulie|kg|Enroule la colonne, hanches immobiles.
Crunch au sol|Abdos||pc|Décolle les omoplates en soufflant.
Relevé de jambes au sol|Abdos||rep|Bas du dos plaqué pendant toute la descente.
Roue abdominale|Abdos|rouleau|rep|Bassin rentré, avance seulement tant que le dos reste plat.
Russian twist|Abdos|medball|kg|Tourne les épaules, pas seulement les bras.
Sit-up décliné|Abdos|banc|pc|Remonte vertèbre par vertèbre.
Swing kettlebell|Fessiers|kettlebell|kg|Charnière de hanche explosive, les bras ne tirent pas.
Turkish get-up|Épaules|kettlebell|kg/|Bras vertical, regard sur la charge, chaque étape est stable.`,
cali: `
Pompes|Pectoraux||pc|Corps gainé, coudes à 45°, poitrine près du sol.
Pompes inclinées|Pectoraux|banc|rep|Mains surélevées pour alléger le mouvement.
Pompes déclinées|Pectoraux|banc|pc|Pieds surélevés, bassin aligné.
Pompes diamant|Triceps||pc|Mains rapprochées sous le sternum.
Pompes archer|Pectoraux||rep/|Un bras pousse, l'autre reste presque tendu.
Pompes sur parallettes|Pectoraux|parallettes|pc|Descends la poitrine sous les mains.
Pompes aux anneaux|Pectoraux|anneaux|pc|Anneaux tournés vers l'extérieur en haut.
Pompes à un bras|Pectoraux||rep/|Pieds larges, épaules parallèles au sol.
Pompes pseudo-planche|Épaules||pc|Mains au niveau des hanches, épaules loin devant.
Pompes piquées|Épaules||rep|Hanches hautes, la tête descend devant les mains.
Pompes piquées pieds surélevés|Épaules|box|rep|Buste presque vertical, coudes vers l'arrière.
Pompes en équilibre au mur|Épaules|mur|rep|Descends en trépied, tête devant les mains, corps gainé.
Pompes en équilibre libres|Épaules|parallettes|rep|Déséquilibre contrôlé vers l'avant pendant la descente.
Dips|Triceps|dips|pc|Épaules basses, descends au moins coudes à 90°.
Dips assistés à l'élastique|Triceps|dips+elastique|rep|Choisis un élastique qui permet 8 répétitions propres.
Dips négatifs|Triceps|dips|rep|Descente de 5 secondes, remonte avec les pieds.
Dips aux anneaux|Triceps|anneaux|pc|Anneaux près du corps, finis bras tendus, paumes vers l'avant.
Dips barre droite|Triceps|traction|pc|Penche-toi au-dessus de la barre, coudes vers l'arrière.
Dips coréens|Épaules|traction|rep|Barre derrière le dos, avance progressivement en amplitude.
Tractions pronation|Dos|traction|pc|Pars bras tendus, amène la poitrine vers la barre.
Tractions supination|Dos|traction|pc|Paumes vers toi, menton au-dessus de la barre.
Tractions prise neutre|Dos|traction|pc|Paumes face à face, souvent plus doux pour les épaules.
Tractions assistées à l'élastique|Dos|traction+elastique|rep|Amplitude complète, sans rebond sur l'élastique.
Tractions négatives|Dos|traction|rep|Saute en haut, descends en 5 secondes.
Tractions scapulaires|Dos|traction|rep|Bras tendus, abaisse seulement les omoplates.
Tractions explosives|Dos|traction|rep|Tire le plus haut possible, barre vers le bas de la poitrine.
Tractions poitrine à la barre|Dos|traction|rep|La poitrine touche la barre à chaque répétition.
Tractions archer|Dos|traction|rep/|Un bras tire, l'autre reste presque tendu.
Tractions en L|Dos|traction|rep|Jambes tendues à l'horizontale pendant tout le mouvement.
Tractions aux anneaux|Dos|anneaux|pc|Laisse les poignets tourner librement.
Tractions australiennes|Dos|traction|pc|Corps gainé sous la barre basse, poitrine à la barre.
Rowing aux anneaux|Dos|anneaux|pc|Plus tes pieds avancent, plus c'est dur.
Curl aux anneaux|Biceps|anneaux|rep|Corps gainé, seuls les avant-bras se plient.
Extension triceps aux anneaux|Triceps|anneaux|rep|Penché vers l'avant, coudes fixes.
Muscle-up barre|Dos|traction|pc|Tirage explosif vers les hanches, puis passe vite les coudes au-dessus.
Muscle-up négatif|Dos|traction|rep|Freine la transition le plus longtemps possible.
Muscle-up à l'élastique|Dos|traction+elastique|rep|Travaille la vitesse de transition, coudes ensemble.
Muscle-up aux anneaux|Dos|anneaux+traction|pc|Fausse prise, garde les anneaux près du corps.
Front lever groupé|Dos|traction|sec|Genoux à la poitrine, bras tendus, dos à l'horizontale.
Front lever groupé avancé|Dos|traction|sec|Dos plat, hanches ouvertes à 90°.
Front lever une jambe|Dos|traction|sec/|Une jambe tendue, l'autre repliée, hanches hautes.
Front lever écarté|Dos|traction|sec|Jambes tendues et écartées, bassin rentré.
Front lever|Dos|traction|sec|Corps droit à l'horizontale, omoplates abaissées.
Rowing front lever groupé|Dos|traction|rep|Tire la barre vers les hanches, dos horizontal.
Montées en front lever groupé|Dos|traction|rep|Depuis la suspension, monte bras tendus.
Back lever groupé|Dos|traction|sec|Bras tendus, dos plat, avance seulement sans gêne à l'épaule.
Back lever|Dos|traction|sec|Corps droit face au sol, fessiers serrés.
Skin the cat|Épaules|anneaux|rep|Rotation lente, reste dans une amplitude confortable.
Inclinaison planche|Épaules||sec|En position de pompe, avance les épaules devant les poignets.
Crow pose|Épaules||sec|Genoux sur les bras, regard devant les mains.
Planche groupée|Épaules|parallettes|sec|Bras tendus, omoplates écartées, genoux à la poitrine.
Planche groupée avancée|Épaules|parallettes|sec|Dos plat, hanches à hauteur d'épaules.
Planche écartée|Épaules|parallettes|sec|Jambes tendues et larges, forte inclinaison des épaules.
Planche|Épaules|parallettes|sec|Corps droit, bras verrouillés, omoplates poussées.
Pompes en planche groupée|Épaules|parallettes|rep|Garde les hanches à la même hauteur que les épaules.
Équilibre ventre au mur|Épaules|mur|sec|Mains près du mur, corps en ligne, pousse le sol.
Équilibre dos au mur|Épaules|mur|sec|Décolle un pied puis l'autre pour chercher l'équilibre.
Décollés d'équilibre au mur|Épaules|mur|rep|Ventre au mur, décolle les pieds et tiens 2 secondes.
Équilibre libre|Épaules||sec|Regard entre les mains, corrige avec les doigts.
Montée en équilibre groupée|Épaules||rep|Petites impulsions, épaules au-dessus des mains.
Marche en équilibre|Épaules||sec|Petits pas, corps gainé.
L-sit au sol|Abdos|parallettes|sec|Bras tendus, épaules basses, jambes à l'horizontale.
L-sit groupé|Abdos|parallettes|sec|Genoux à la poitrine, bras verrouillés.
V-sit|Abdos|parallettes|sec|Hanches en avant, jambes au-dessus de l'horizontale.
Relevé de genoux suspendu|Abdos|traction|pc|Enroule le bassin, sans balancer.
Relevé de jambes suspendu|Abdos|traction|rep|Jambes tendues, descente freinée.
Pieds à la barre|Abdos|traction|rep|Touche la barre avec les pieds, sans élan.
Essuie-glaces|Abdos|traction|rep/|Jambes hautes, rotation lente du bassin.
Dragon flag|Abdos|banc|rep|Corps droit, descends d'un bloc.
Dragon flag négatif|Abdos|banc|rep|Freine la descente sur 5 secondes.
Hollow hold|Abdos||sec|Bas du dos collé au sol, bras derrière la tête.
Hollow rocks|Abdos||rep|Bascule sans casser la forme du corps.
Arch hold|Dos||sec|Sur le ventre, décolle poitrine et cuisses.
Drapeau groupé|Abdos|traction|sec/|Bras tendus, pousse en bas et tire en haut.
Drapeau|Abdos|traction|sec/|Corps à l'horizontale, épaules verrouillées.
Squat au poids du corps|Quadriceps||pc|Talons au sol, amplitude complète.
Pistol squat|Quadriceps||pc/|Jambe libre tendue devant, talon au sol.
Pistol squat assisté|Quadriceps|anneaux|rep/|Aide-toi le moins possible avec les mains.
Shrimp squat|Quadriceps||pc/|Genou arrière vers le sol, buste penché.
Squat cosaque|Quadriceps||pc/|Descends d'un côté, l'autre jambe tendue.
Sissy squat|Quadriceps||pc|Genoux en avant, hanches ouvertes, progresse doucement.
Chaise au mur|Quadriceps|mur|secl|Cuisses à l'horizontale, dos plaqué.
Pont fessier|Fessiers||pc|Pousse dans les talons, fessiers serrés en haut.
Burpees|Pectoraux||rep|Rythme régulier, corps gainé en bas.`,
explo: `
Countermovement jump|Détente||cm|Descends vite, monte plus vite encore. Mesure au mur ou à la toise.
Squat jump|Détente||cm|Pause de 2 secondes en bas, puis saute sans contre-mouvement.
Saut d'attaque avec élan|Détente|mur|cm|Course d'élan complète, note ta hauteur de touche.
Saut de contre|Détente|mur|cm|Départ mains hautes, faible flexion, note ta hauteur de touche.
Box jump|Détente|box|cm|Réception souple et haute, redescends en marchant.
Box jump départ assis|Détente|box+banc|cm|Pars assis immobile, pousse d'un coup.
Box jump sur une jambe|Détente|box|cm/|Box basse, réception stable.
Drop jump|Détente|box|cm|Contact au sol le plus court possible. Note la hauteur de la box.
Depth jump vers box|Détente|box|cm|Tombe, rebondis et saute sur la deuxième box.
Réception de saut freinée|Détente|box|rep|Tombe d'une box, fige la réception 2 secondes, genoux alignés.
Sauts groupés|Détente||rep|Genoux à la poitrine, enchaîne avec des contacts courts.
Sauts de haies|Détente|box|rep|Obstacles bas, rebonds rapides, chevilles rigides.
Fentes sautées|Détente||rep/|Change de jambe en l'air, réception silencieuse.
Squat bulgare sauté|Détente|banc|rep/|Explose à la montée, réception stable.
Squat sauté haltères|Détente|halteres|kg|Charge légère, vitesse maximale.
Squat sauté barre hexagonale|Détente|barre|kg|Charge modérée, saute le plus haut possible.
Saut en longueur sans élan|Pliométrie||cm|Balance les bras, réception stable. Mesure au talon.
Triple bond sans élan|Pliométrie||cm|Trois sauts enchaînés à pieds joints. Note la distance totale.
Foulées bondissantes|Pliométrie||rep/|Grandes foulées, genou haut, pied actif.
Cloche-pied enchaîné|Pliométrie||rep/|Contacts courts, bassin haut.
Bonds latéraux|Pliométrie||rep/|Pousse sur le côté, fige la réception sur une jambe.
Pogo jumps|Pliométrie||rep|Rebonds de chevilles, genoux presque tendus.
Pogo jumps sur une jambe|Pliométrie||rep/|Petits rebonds rapides, pied rigide.
Corde à sauter|Pliométrie|corde|sec|Rebonds bas et réguliers sur l'avant du pied.
Corde à sauter double tour|Pliométrie|corde|rep|Saute plus haut, tourne avec les poignets.
Montée sur box explosive|Pliométrie|box|rep/|Décolle en haut, réception sur la même jambe.
Sprint 5 mètres|Appuis et vitesse||cht|Départ position de défense, trois appuis puissants.
Sprint 10 mètres|Appuis et vitesse||cht|Buste incliné, récupération complète entre les répétitions.
Sprint 20 mètres|Appuis et vitesse||cht|Redresse-toi progressivement.
Navette 5-10-5|Appuis et vitesse||cht/|Abaisse le bassin avant chaque changement de direction.
Pas chassés rapides|Appuis et vitesse||rep/|Reste bas, les pieds ne se croisent pas.
Pas croisés et sprint|Appuis et vitesse||rep/|Premier pas croisé, puis accélère sur 5 mètres.
Appuis rapides sur place|Appuis et vitesse||sec|Fréquence maximale pendant toute la durée.
Échelle de rythme|Appuis et vitesse||rep|Appuis légers, regard devant toi.
Départ au signal|Appuis et vitesse||rep|Réagis à un signal et sprinte 5 mètres.
Lancer de médecine-ball au-dessus de la tête|Puissance du haut|medball+mur|rep|Tronc gainé, accélère comme sur une attaque.
Lancer de médecine-ball au sol|Puissance du haut|medball|rep|Monte sur la pointe des pieds, puis frappe le sol.
Lancer de médecine-ball en rotation|Puissance du haut|medball+mur|rep/|La hanche part avant les bras.
Passe poitrine médecine-ball|Puissance du haut|medball+mur|rep|Pousse vite, rattrape et enchaîne.
Lancer de médecine-ball vers l'arrière|Puissance du haut|medball|cm|Extension complète des hanches. Note la distance.
Pompes claquées|Puissance du haut||rep|Décolle les mains, réception souple.
Développé couché vitesse|Puissance du haut|barre+banc+rack|kg|Environ la moitié de ton maximum, montée la plus rapide possible.
Épaulé debout|Haltérophilie|barre|kg|Extension complète des hanches, puis coudes rapides sous la barre.
Épaulé suspendu|Haltérophilie|barre|kg|Pars au-dessus des genoux, barre près du corps.
Tirage d'épaulé|Haltérophilie|barre|kg|Extension violente, bras tendus.
Arraché debout|Haltérophilie|barre|kg|Prise large, barre proche du corps.
Arraché haltère à un bras|Haltérophilie|halteres|kg/|D'un seul élan du sol au bras tendu.
Jeté debout|Haltérophilie|barre+rack|kg|Flexion courte, pousse puis passe sous la barre.
Swing kettlebell explosif|Haltérophilie|kettlebell|kg|Séries courtes, vitesse de hanche maximale.`,
mob: `
Dislocations d'épaules|Épaules|elastique|rep|Prise large, passe les bras d'avant en arrière sans forcer.
Dormeur|Épaules||sec/|Sur le côté, pousse doucement l'avant-bras vers le sol.
Étirement des pectoraux à la porte|Épaules|mur|sec/|Avant-bras sur le mur, avance la poitrine.
Étirement du grand dorsal|Épaules|traction|sec/|Accroche une main, recule les hanches.
Glissés au mur|Épaules|mur|rep|Avant-bras au mur, monte sans hausser les épaules.
Rotations contrôlées d'épaule|Épaules||rep/|Le plus grand cercle possible, lentement.
Suspension passive|Épaules|traction|sec|Relâche les épaules et respire.
Posture de l'enfant bras tendus|Épaules||sec|Hanches vers les talons, mains loin devant.
Rotations thoraciques à quatre pattes|Dos||rep/|Main derrière la tête, ouvre le coude vers le plafond.
Livre ouvert|Dos||rep/|Couché sur le côté, ouvre le bras en gardant les genoux joints.
Extension thoracique au rouleau|Dos|rouleau|rep|Rouleau sous les omoplates, côtes basses.
Chat-vache|Dos||rep|Enroule puis creuse, vertèbre par vertèbre.
Passe sous le corps|Dos||rep/|À quatre pattes, glisse un bras sous le buste.
Cobra|Dos||sec|Bassin au sol, allonge la colonne.
Torsion allongée|Dos||sec/|Épaules au sol, genoux d'un côté.
Pont complet|Dos||sec|Pousse les épaules au-dessus des mains, progresse doucement.
World's greatest stretch|Hanches||rep/|Fente basse, coude au sol, puis ouvre le bras vers le ciel.
90/90|Hanches||rep/|Passe d'un côté à l'autre, buste grand.
Étirement 90/90 tenu|Hanches||sec/|Penche le buste sur le tibia avant, dos long.
Fléchisseurs de hanche à genou|Hanches||sec/|Bassin rentré, fessier serré, avance légèrement.
Couch stretch|Hanches|mur|sec/|Tibia arrière contre le mur, bassin rentré.
Pigeon|Hanches||sec/|Hanches de face, descends sans douleur au genou.
Grenouille|Hanches||sec|Genoux larges, recule les hanches.
Squat profond tenu|Hanches||sec|Talons au sol, coudes contre les genoux.
Squat profond avec rotation|Hanches||rep/|En bas du squat, ouvre un bras vers le plafond.
Balancés de jambe avant-arrière|Hanches|mur|rep/|Amplitude progressive, buste stable.
Balancés de jambe latéraux|Hanches|mur|rep/|Pied d'appui stable, jambe souple.
Rotations contrôlées de hanche|Hanches||rep/|Le plus grand cercle possible, bassin fixe.
Papillon|Hanches||sec|Dos long, laisse descendre les genoux.
Fente latérale dynamique|Hanches||rep/|Alterne les côtés, talon au sol.
Genou au mur|Chevilles|mur|rep/|Le genou touche le mur, le talon reste au sol.
Étirement des mollets jambe tendue|Chevilles|mur|sec/|Talon au sol, jambe arrière tendue.
Étirement du soléaire|Chevilles|mur|sec/|Même position, genou arrière fléchi.
Mobilité de cheville à l'élastique|Chevilles|elastique|rep/|L'élastique tire l'articulation vers l'arrière.
Cercles de chevilles|Chevilles||rep/|Lentement, dans les deux sens.
Étirement des ischios à l'élastique|Jambes|elastique|sec/|Sur le dos, jambe tendue, bassin au sol.
Pince assise|Jambes||sec|Bascule le bassin avant d'arrondir le dos.
Jefferson curl|Jambes|halteres|kg|Très léger, enroule vertèbre par vertèbre.
Chien tête en bas|Jambes||sec|Pousse le sol, alterne la flexion des genoux.
Inchworm|Jambes||rep|Marche avec les mains jusqu'à la planche, puis reviens.
Étirement des quadriceps debout|Jambes||sec/|Genoux joints, bassin rentré.
Rouleau quadriceps|Jambes|rouleau|sec/|Lentement, arrête-toi sur les zones sensibles.
Rouleau mollets|Jambes|rouleau|sec/|Croise les jambes pour doser la pression.
Mobilité des poignets|Poignets||rep|À quatre pattes, bascule dans toutes les directions.
Étirement des fléchisseurs des poignets|Poignets||sec|Paumes au sol, doigts vers toi, recule doucement.`,
prev: `
Rotation externe à l'élastique|Épaule|elastique|rep/|Coude au corps, ouvre l'avant-bras lentement.
Rotation externe bras à 90°|Épaule|elastique|rep/|Coude à hauteur d'épaule, freine le retour.
Rotation externe haltère allongé|Épaule|halteres|kg/|Sur le côté, charge légère, retour lent.
Rotation interne à l'élastique|Épaule|elastique|rep/|Coude au corps, ramène la main vers le ventre.
Écartés à l'élastique|Épaule|elastique|rep|Bras tendus devant toi, serre les omoplates.
Élévations en Y|Épaule|banc|rep|Sur banc incliné, pouces vers le haut.
Élévations en T|Épaule|banc|rep|Bras à l'horizontale, omoplates serrées.
Élévations en W|Épaule|banc|rep|Coudes pliés, tourne les mains vers le plafond.
Pompes scapulaires|Épaule||rep|Bras tendus, rapproche puis écarte les omoplates.
Décélération d'épaule à l'élastique|Épaule|elastique|rep/|Freine le bras après un geste d'attaque.
Port de kettlebell retournée|Épaule|kettlebell|secl/|Poignet droit, coude à 90°, marche lentement.
Nordic curl|Genou||rep|Descends d'un bloc le plus lentement possible.
Nordic curl assisté|Genou|elastique|rep|L'élastique t'aide en fin de descente.
Nordic inversé|Genou||rep|Hanches ouvertes, penche-toi vers l'arrière.
Squat espagnol|Genou|elastique|sec|Élastique derrière les genoux, tibias verticaux.
Descente de marche contrôlée|Genou|box|pc/|Le talon effleure le sol, genou aligné.
Montée Poliquin|Genou|box|rep/|Talon surélevé, genou en avant, amplitude confortable.
Extension terminale du genou|Genou|elastique|rep/|Tends le genou contre l'élastique.
Marche latérale à l'élastique|Genou|elastique|rep/|Genoux légèrement fléchis, pieds parallèles.
Clamshell|Genou|elastique|rep/|Pieds joints, ouvre le genou sans tourner le bassin.
Planche Copenhague|Genou|banc|sec/|Jambe du haut sur le banc, bassin aligné.
Pont ischios talons éloignés|Genou||sec|Talons loin des fessiers, bassin haut.
Équilibre sur une jambe|Cheville||sec/|Yeux fermés pour augmenter la difficulté.
Équilibre en étoile|Cheville||rep/|Va toucher le plus loin possible dans chaque direction.
Mollets excentriques|Cheville|box|pc/|Monte à deux pieds, descends sur un en 4 secondes.
Relevés de pointe au mur|Cheville|mur|rep|Dos au mur, lève les avant-pieds.
Éversion à l'élastique|Cheville|elastique|rep/|Tourne le pied vers l'extérieur, lentement.
Saut et réception sur une jambe|Cheville||rep/|Fige la réception 3 secondes.
Gainage planche|Tronc||secl|Coudes sous les épaules, bassin rentré.
Gainage latéral|Tronc||sec/|Corps aligné, bassin haut.
Pallof press|Tronc|poulie|kg/|Résiste à la rotation, bras tendus devant toi.
Pallof press élastique|Tronc|elastique|rep/|Tends les bras sans laisser le buste tourner.
Dead bug|Tronc||rep/|Bas du dos plaqué, bras et jambe opposés.
Bird dog|Tronc||rep/|Allonge bras et jambe opposés, bassin stable.
Rotation à la poulie|Tronc|poulie|kg/|Tourne avec les hanches et le tronc, bras tendus.
Bûcheron à la poulie|Tronc|poulie|kg/|Du haut vers la hanche opposée.
Superman|Tronc||rep|Décolle bras et jambes, nuque longue.
Marche de l'ours|Tronc||sec|Genoux près du sol, dos stable.
Port de valise|Tronc|halteres|secl/|Une seule charge, reste parfaitement droit.
Flexions du cou allongé|Tronc||rep|Menton rentré, décolle à peine la tête.`,
};

// Exercices où l'on soulève tout son corps : le poids compte dans le 1RM et le volume
const BODY = new Set(['tractions-pronation', 'tractions-supination', 'tractions-prise-neutre', 'tractions-aux-anneaux', 'dips', 'dips-aux-anneaux', 'dips-barre-droite', 'muscle-up-barre', 'muscle-up-aux-anneaux']);
// Barre chargée d'un seul côté : pas de calcul des disques
const ONE_END = new Set(['landmine-press-a-un-bras', 'rowing-t-bar']);

export const slug = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/œ/g, 'oe').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const EXOS = Object.entries(RAW).flatMap(([cat, txt]) => txt.trim().split('\n').map(l => {
  const [n, group, eq, t, cue] = l.split('|');
  const [name, id] = n.split('#');
  const key = id || slug(name);
  return { id: key, bw: BODY.has(key), bar: t[0] === 'k' && eq.split('+').includes('barre') && !ONE_END.has(key), name, cat, group, equip: eq ? eq.split('+') : [], type: t.replace('/', ''), uni: t.endsWith('/'), cue, en: (EN[key] || '').split(' / ')[0], alt: EN[key] };
}));

// Figures : étapes = exercice, séries × objectif (reps ou secondes)
export const SKILLS = [
  { id: 'muscle-up', name: 'Muscle-up', goal: 'Passer au-dessus de la barre en un seul mouvement', steps: [
    ['tractions-pronation', 3, 8], ['dips-barre-droite', 3, 8], ['tractions-poitrine-a-la-barre', 3, 5],
    ['tractions-explosives', 4, 5], ['muscle-up-negatif', 4, 3], ['muscle-up-a-l-elastique', 4, 3], ['muscle-up-barre', 3, 1]] },
  { id: 'front-lever', name: 'Front lever', goal: 'Tenir le corps droit à l’horizontale sous la barre', steps: [
    ['tractions-scapulaires', 3, 10], ['hollow-hold', 3, 30], ['front-lever-groupe', 3, 15], ['front-lever-groupe-avance', 3, 12],
    ['front-lever-une-jambe', 3, 10], ['front-lever-ecarte', 3, 8], ['front-lever', 3, 5]] },
  { id: 'planche', name: 'Planche', goal: 'Tenir le corps droit, bras tendus, sans appui des pieds', steps: [
    ['inclinaison-planche', 3, 30], ['pompes-pseudo-planche', 3, 10], ['crow-pose', 3, 20], ['planche-groupee', 3, 15],
    ['planche-groupee-avancee', 3, 12], ['planche-ecartee', 3, 6], ['planche', 3, 3]] },
  { id: 'handstand', name: 'Handstand', goal: 'Tenir l’équilibre sur les mains sans mur', steps: [
    ['mobilite-des-poignets', 2, 10], ['pompes-piquees', 3, 10], ['equilibre-ventre-au-mur', 3, 45], ['equilibre-dos-au-mur', 3, 30],
    ['decolles-d-equilibre-au-mur', 4, 5], ['equilibre-libre', 3, 10], ['equilibre-libre', 3, 30]] },
];

// Séances prêtes à l'emploi : id | nom | catégorie, puis exercice | séries x min-max | repos (s) | + si enchaîné avec le suivant
const TPL = `
= push|Push|muscu
developpe-couche-barre|4x6-8|150
developpe-incline-halteres|3x8-10|120
developpe-epaules-halteres|3x8-10|120
elevations-laterales-halteres|3x12-15|75
extension-triceps-a-la-poulie|3x10-12|75
= pull|Pull|muscu
tractions-pronation|4x6-10|150
rowing-barre|3x8-10|120
tirage-vertical-prise-neutre|3x10-12|90
face-pull|3x12-15|75
curl-halteres|3x10-12|75
= legs|Jambes|muscu
back-squat|4x5-8|180
souleve-de-terre-roumain|3x8-10|150
squat-bulgare-halteres|3x8-10|90
leg-curl-allonge|3x10-12|90
mollets-debout|4x10-15|60
= full|Full body|muscu
back-squat|3x6-8|150
developpe-couche-barre|3x6-8|150
rowing-barre|3x8-10|120
hip-thrust-barre|3x8-10|120
elevations-laterales-halteres|3x12-15|60|+
curl-marteau|3x10-12|75
= calif|Force calisthénie|cali
tractions-pronation|5x5-8|150
dips|4x6-10|150
tractions-australiennes|3x10-12|90|+
pompes-declinees|3x10-15|90
pistol-squat|3x5-8|90
releve-de-jambes-suspendu|3x8-12|75
= calisk|Figures et équilibre|cali
mobilite-des-poignets|2x10-15|30
equilibre-ventre-au-mur|4x20-45|90
front-lever-groupe|4x10-15|120
planche-groupee|4x8-15|120
tractions-explosives|4x3-5|120
hollow-hold|3x20-40|60
= detente|Explosivité et détente|explo
pogo-jumps|3x20-25|60
countermovement-jump|4x3-4|120
box-jump|4x3-4|120
fentes-sautees|3x5-6|90
lancer-de-medecine-ball-au-dessus-de-la-tete|4x5-6|90
sprint-10-metres|5x1-1|90
= mobil|Mobilité complète|mob
world-s-greatest-stretch|2x5-6|20
rotations-thoraciques-a-quatre-pattes|2x8-10|20
90-90|2x6-8|20
flechisseurs-de-hanche-a-genou|2x40-60|15
genou-au-mur|2x10-12|20
dislocations-d-epaules|2x10-12|20
squat-profond-tenu|2x45-60|20
= activ|Activation avant match|mob
corde-a-sauter|2x45-60|30
balances-de-jambe-avant-arriere|1x10-12|15
world-s-greatest-stretch|1x4-5|15
ecartes-a-l-elastique|2x12-15|20
rotation-externe-a-l-elastique|2x12-15|20
pogo-jumps|2x15-20|30
countermovement-jump|3x3-3|45
= preven|Épaules, genoux, chevilles|prev
rotation-externe-bras-a-90|3x12-15|45
elevations-en-y|3x10-12|45
nordic-curl|3x4-6|90
planche-copenhague|3x15-25|45
squat-espagnol|3x30-45|60
mollets-excentriques|3x10-12|45
gainage-lateral|2x30-45|30
= emom|EMOM calisthénie|cali|emom,5,60,0,0
tractions-pronation|1x5-5|0
pompes|1x12-12|0
squat-au-poids-du-corps|1x15-15|0
= tabata|Tabata gainage|prev|tab,2,20,10,0
gainage-planche|1x20-20|0
hollow-hold|1x20-20|0
gainage-lateral|1x20-20|0
marche-de-l-ours|1x20-20|0
= circexplo|Circuit explosif|explo|tours,3,30,30,90
sauts-groupes|1x8-8|0
pompes-claquees|1x6-6|0
bonds-lateraux|1x8-8|0
lancer-de-medecine-ball-au-sol|1x8-8|0
montee-sur-box-explosive|1x6-6|0`;

export const TEMPLATES = TPL.trim().split('\n= ').map(b => {
  const [h, ...ls] = b.replace(/^= /, '').split('\n');
  const [id, name, cat, c] = h.split('|'), [m, rounds, on, off, pause] = (c || '').split(',');
  return { id, name, cat, ...(c && { circ: { m, rounds: +rounds, on: +on, off: +off, pause: +pause } }), items: ls.map(l => {
    const [ex, s, rest, ss] = l.split('|');
    const [, n, lo, hi] = s.match(/(\d+)x(\d+)-(\d+)/);
    return { ex, sets: +n, lo: +lo, hi: +hi, rest: +rest, ss: !!ss };
  }) };
});

// Mesures et tests. ex = exercice dont les séances alimentent aussi la courbe ; low = le plus petit est le meilleur
export const TESTS = [
  { k: 'poids', name: 'Poids', unit: 'kg', d: 1 },
  { k: 'detente', name: 'Détente sur place', unit: 'cm', d: 0, ex: 'countermovement-jump', m: 'cm', how: 'Trois essais bien reposés, garde le meilleur.' },
  { k: 'attaque', name: 'Hauteur d’attaque', unit: 'cm', d: 0, ex: 'saut-d-attaque-avec-elan', m: 'cm', how: 'Élan complet, note la hauteur touchée au mur.' },
  { k: 'contre', name: 'Hauteur de contre', unit: 'cm', d: 0, ex: 'saut-de-contre', m: 'cm', how: 'Sans élan, mains hautes, note la hauteur touchée.' },
  { k: 'longueur', name: 'Saut en longueur', unit: 'cm', d: 0, ex: 'saut-en-longueur-sans-elan', m: 'cm', how: 'Pieds joints, mesure jusqu’au talon le plus proche du départ.' },
  { k: 'sprint10', name: 'Sprint 10 mètres', unit: 's', d: 2, low: true, ex: 'sprint-10-metres', m: 'tm', how: 'Filme ton départ et ton arrivée, ou fais-toi chronométrer.' },
  { k: 'sprint20', name: 'Sprint 20 mètres', unit: 's', d: 2, low: true, ex: 'sprint-20-metres', m: 'tm', how: 'Filme ton départ et ton arrivée, ou fais-toi chronométrer.' },
  { k: 'navette', name: 'Navette 5-10-5', unit: 's', d: 2, low: true, ex: 'navette-5-10-5', m: 'tm', how: 'Teste toujours en partant du même côté.' },
  { k: 'tractions', name: 'Tractions max', unit: 'reps', d: 0, ex: 'tractions-pronation', m: 'reps', how: 'Pronation, bras tendus en bas, sans élan.' },
];
