/* Original editorial copy. Proposed programmes pending operational confirmation. */
(() => {
 const detail = (intro, steps, included, options, practical) => ({intro,steps,included,options,practical});
 window.HP_EXCURSION_DETAILS = {
 orange: {
 fr: detail("Si votre idée des vacances ressemble à un fond d’écran de téléphone, vous allez être servi ! Imaginez du sable clair, une mer déclinée en cinquante nuances de turquoise et du temps pour vous. Nous organisons la journée ; votre mission, c’est de profiter.",[
 ["Le matin — cap sur la mer Rouge","Nous prévoyons votre prise en charge à l’hôtel, puis l’embarquement depuis la marina d’Hurghada."],
 ["À la rencontre de Nemo","Halte sur un récif pour découvrir poissons et coraux avec masque et tuba. On prend le temps de vous expliquer comment profiter de l’eau."],
 ["Orange Bay","Environ deux heures de détente sur l’île : baignade, photos ou grande compétition de farniente."],
 ["Déjeuner et White Island","Repas à bord, puis escale sur le banc de sable de White Island lorsque la marée et la mer le permettent. L’ordre des arrêts peut varier."],
 ["Fin d’après-midi","Retour au port puis à votre hôtel."]],
 ["Trajet hôtel–marina aller-retour","Croisière et arrêt snorkeling","Accès à Orange Bay","Masque, tuba et palmes selon le matériel disponible","Déjeuner à bord et boissons sans alcool"],
 ["Sortie privée ou petit groupe selon la formule","Organisation d’une occasion spéciale sur demande"],
 "Prévoyez votre serviette et votre protection solaire. La taxe maritime éventuelle sera précisée dans votre proposition ; White Island dépend de la marée et de la météo."),
 en: detail("If your idea of a holiday looks like a phone wallpaper, you're in the right place! Pale sand, fifty shades of turquoise and time just for you. We organise the day; your only mission is to enjoy it.",[
 ["Morning — off to the Red Sea","Hotel pickup, then boarding at a Hurghada marina."],
 ["Meet the underwater locals","Stop at a reef for mask-and-snorkel exploration among colourful fish and corals."],
 ["Orange Bay","Around two hours on the island for swimming, photos or a serious competition in doing absolutely nothing."],
 ["Lunch and White Island","Lunch on board and a stop at the White Island sandbank if the tide and sea allow. Stop order may vary."],
 ["Late afternoon","Return to the marina and transfer to your hotel."]],
 ["Return hotel-to-marina transfer","Boat trip and snorkelling stop","Orange Bay admission","Mask, snorkel and fins subject to equipment availability","Lunch on board and soft drinks"],
 ["Private or small-group departure depending on package","Special occasion arrangements on request"],
 "Bring a towel and sun protection. Any marine fee will be explained in your quote; White Island depends on tide and weather.")
 },
 dolphin: {
 fr: detail("Aujourd’hui, on laisse les embouteillages aux poissons ! Direction le large à la recherche des dauphins sauvages, avec de beaux récifs au programme. Les dauphins ne lisent pas nos agendas : s’ils nous font l’honneur de leur présence, c’est un bonus magique.",[
 ["Départ en matinée","Prise en charge à votre hôtel et embarquement à Hurghada."],
 ["Observation en mer","Navigation vers les zones fréquentées par les dauphins ; observation à distance, sans poursuite ni nourrissage."],
 ["Du bleu plein les yeux","Pause snorkeling sur les récifs accessibles et temps à bord pour ceux qui préfèrent jouer les capitaines bronzés."],
 ["Déjeuner et retour","Repas à bord, puis navigation de retour et transfert à l’hôtel."]],
 ["Transferts hôtel aller-retour","Sortie en bateau et haltes snorkeling","Matériel de snorkeling","Déjeuner et boissons sans alcool"],
 ["Bateau privé pour votre groupe","Itinéraire plus tranquille selon vos envies et les conditions"],
 "Les rencontres avec les animaux sauvages ne sont jamais garanties. On ne force pas une mise à l’eau près des dauphins. Taxe maritime éventuelle indiquée dans votre proposition."),
 en: detail("Today, we'll leave the traffic jams to the fish! Head offshore in search of wild dolphins, with beautiful reefs along the way. Dolphins don't read our calendars: if they honour us with a visit, it's a magical bonus.",[
 ["Morning departure","Hotel pickup and boarding in Hurghada."],
 ["Wildlife watching","Sail to areas frequented by dolphins and watch from a respectful distance, without chasing or feeding."],
 ["All the shades of blue","Snorkel accessible reefs, or stay on board and perfect your captain's tan."],
 ["Lunch and return","Lunch on board, sail back and transfer to the hotel."]],
 ["Return hotel transfers","Boat outing and snorkelling stops","Snorkelling equipment","Lunch and soft drinks"],
 ["Private boat for your group","A gentler route tailored to your wishes and conditions"],
 "Wildlife sightings are never guaranteed. No forced entry into the water near dolphins. Any marine fee is listed in your quote.")
 },
 safari: {
 fr: detail("On troque les tongs contre le foulard : aujourd’hui, place au sable, aux montagnes et au ciel qui devient doré. Vous allez peut-être rapporter un peu de désert dans vos chaussures (on vous avait prévenus !), mais surtout de sacrés souvenirs.",[
 ["Vers la mi-journée","Transfert de votre hôtel jusqu’à la base dans le désert et présentation du matériel."],
 ["Premières sensations","Initiation au quad puis buggy sur un parcours encadré (repères : 20 min et 15 min). Le but, c’est le plaisir, pas un record de vitesse."],
 ["Rencontre dans le désert","Trajet en 4x4 jusqu’au village bédouin, découverte du lieu et temps pour admirer les reliefs."],
 ["Coucher de soleil","Pause photos, dîner oriental et spectacle de soirée selon le programme retenu, puis retour à l’hôtel."]],
 ["Transport aller-retour","Parcours quad et buggy","Trajet en 4x4 et visite du village bédouin","Dîner et spectacle pour la formule complète"],
 ["Foulard et lunettes anti-poussière","Excursion privée ou rythme adapté à votre groupe"],
 "Des conditions d’âge, de santé et de conduite s’appliquent : notre équipe adapte la formule et vous précise les équipements et horaires avant réservation."),
 en: detail("Trade the flip-flops for a scarf: today's about sand, mountains and golden skies. You might bring a little desert back in your shoes (we warned you!), but the real souvenirs will be the memories.",[
 ["Around midday","Hotel transfer to the desert base and equipment introduction."],
 ["First adventures","Guided quad and buggy sessions (roughly 20 and 15 minutes). It's about having fun, not breaking speed records."],
 ["Desert discovery","4x4 drive to a Bedouin village, time to discover the place and enjoy the scenery."],
 ["Sunset","Photo break, an Egyptian dinner and evening show on the full itinerary, then hotel return."]],
 ["Return hotel transfers","Quad and buggy sessions","4x4 ride and Bedouin village visit","Dinner and show on the full package"],
 ["Dust scarf and goggles","Private departure or a pace suited to your group"],
 "Age, health and driving conditions apply. Our team will tailor the package and explain equipment and timings before booking.")
 },
 louxor: {
 fr: detail("Vous vous souvenez de vos cours d’histoire ? Aujourd’hui, ils prennent vie en version géante. Des colonnes de Karnak aux tombeaux des pharaons, on vous emmène rencontrer l’Égypte ancienne. Pas besoin d’un doctorat en hiéroglyphes : c’est justement le rôle du guide !",[
 ["Départ très matinal","Route depuis Hurghada vers Louxor, avec pause en chemin."],
 ["Karnak","Découverte du vaste complexe de temples et de ses impressionnantes colonnes."],
 ["De l’autre côté du Nil","Déjeuner, traversée du fleuve selon la formule, puis temple d’Hatchepsout et colosses de Memnon."],
 ["La vallée des Rois","Visite des tombeaux accessibles avec le guide, puis retour à Hurghada en soirée."]],
 ["Transport en minivan pour la formule petit groupe","Guide égyptologue francophone recruté et organisé par Mina","Billets des sites du circuit standard","Déjeuner au restaurant","Traversée du Nil prévue dans cette formule"],
 ["Entrée au tombeau de Toutankhamon ou autres tombeaux à billet spécial","Trajet avec Mina en véhicule privé selon disponibilité, et guide dédié","Formule avec nuit sur place ou montgolfière"],
 "Journée longue : notre équipe vous aide à choisir une formule adaptée. Les billets spéciaux et boissons hors repas seront détaillés dans le prix final."),
 en: detail("Remember your history lessons? Today they come to life, supersized. From Karnak's columns to the pharaohs' tombs, we'll introduce you to ancient Egypt. No PhD in hieroglyphics required: that's what the guide is for!",[
 ["Very early start","Drive from Hurghada to Luxor, with a break en route."],
 ["Karnak","Explore the vast temple complex and its impressive columns."],
 ["Across the Nile","Lunch, river crossing depending on the package, then Hatshepsut's temple and the Colossi of Memnon."],
 ["Valley of the Kings","Explore accessible tombs with your guide, then return to Hurghada in the evening."]],
 ["Minivan transport for the small-group package","French-speaking Egyptologist guide arranged by Mina (other languages on request)","Standard itinerary admission tickets","Restaurant lunch","Nile crossing planned for this package"],
 ["Tutankhamun's tomb or other separately ticketed tombs","Private transport with Mina subject to availability, and a dedicated guide","Overnight or hot air balloon package"],
 "A long day: we'll help choose a package that suits you. Special tickets and drinks not covered by the meal will be detailed in your quote.")
 },
 caire: {
 fr: detail("Les pyramides, vous les avez vues mille fois en photo. Attendez de vous retrouver au pied de Khéops ! Quant au Sphinx, il garde ses secrets depuis quelques millénaires : pas sûr qu’il réponde à vos questions, mais votre guide, lui, s’en chargera.",[
 ["Départ de nuit","Votre trajet depuis Hurghada est organisé pour profiter de la journée au Caire."],
 ["Sur le plateau de Gizeh","Découverte des grandes pyramides, du Sphinx et des panoramas sur le site."],
 ["Les trésors de l’Égypte","Visite du musée prévu dans votre formule, avec les explications du guide."],
 ["Déjeuner et Nil","Pause dans un restaurant ; balade sur le Nil dans la formule qui la prévoit."],
 ["Retour ou nuit sur place","Retour tardif à Hurghada, ou programme étalé sur deux jours sur demande."]],
 ["Transport aller-retour en minivan pour la formule journée","Guide égyptologue francophone recruté et organisé par Mina","Accès standard au plateau de Gizeh et au musée du circuit","Déjeuner"],
 ["Entrée à l’intérieur d’une pyramide (billet distinct)","Balade sur le Nil si non comprise dans la formule","Trajet privatif avec Mina selon disponibilité ou formule deux jours avec hébergement"],
 "Nous vous indiquons précisément le musée, le trajet et les admissions choisis dans votre proposition. Les entrées spéciales et boissons ne sont pas incluses par défaut."),
 en: detail("You've seen the pyramids a thousand times in photos. Wait until you're standing at the foot of the Great Pyramid! The Sphinx has kept its secrets for millennia: it might not answer your questions, but your guide certainly can.",[
 ["Night departure","We arrange the journey from Hurghada to make the most of your day in Cairo."],
 ["Giza Plateau","Discover the great pyramids, the Sphinx and the site's panoramic views."],
 ["Egypt's treasures","Explore the museum included in your package, with your guide."],
 ["Lunch and the Nile","Restaurant break; a river trip on packages that include it."],
 ["Return or overnight stay","Late return to Hurghada, or a two-day itinerary on request."]],
 ["Return minivan transport on the day-trip package","French-speaking Egyptologist guide arranged by Mina (other languages on request)","Standard Giza Plateau and itinerary museum admission","Lunch"],
 ["Interior of a pyramid (separate ticket)","Nile boat ride if not in the package","Private transport with Mina subject to availability, or two-day package with accommodation"],
 "Your quote specifies the museum, route and admission tickets. Special admissions and drinks are not included by default.")
 },
 prive: {
 fr: detail("Un bateau pour vous, pas de course au transat ni de débat avec quarante inconnus sur l’heure du déjeuner. Que vous soyez en famille, en amoureux ou avec vos amis, on imagine votre journée en mer ensemble. Vous choisissez l’ambiance, nous préparons le reste.",[
 ["On prépare votre sortie","Vous nous dites combien vous êtes, votre niveau de baignade et vos envies. Nous cherchons le bateau et l’itinéraire adaptés."],
 ["Embarquement","Rendez-vous au port et accueil par l’équipage ; briefing avant de prendre le large."],
 ["Votre programme","Haltes snorkeling, baignade et détente à bord selon la mer et votre rythme."],
 ["Retour à la carte","Durée et retour organisés ensemble avant le départ."]],
 ["Privatisation du bateau et équipage","Itinéraire convenu avec l’équipe","Matériel de snorkeling disponible selon bateau"],
 ["Transferts depuis votre hôtel","Déjeuner, boissons et restauration à bord","Escale sur une île (entrée et frais éventuels)","Décoration pour anniversaire ou événement"],
 "Formule sur mesure : chaque devis détaille la capacité, les prestations, les frais maritimes et les horaires."),
 en: detail("A boat just for you, no race for sun loungers and no debating lunch time with forty strangers. Family, friends or a romantic getaway: we'll design your day at sea together. You choose the mood; we'll arrange the rest.",[
 ["Plan your trip","Tell us your group size, swimming ability and wishes. We'll find a suitable boat and route."],
 ["Boarding","Meet the crew at the marina and get a briefing before sailing."],
 ["Your itinerary","Snorkelling stops, swimming and relaxing on board, at your pace and according to sea conditions."],
 ["Return your way","Duration and return time agreed before departure."]],
 ["Private boat and crew","Route agreed with our team","Snorkelling equipment depending on the boat"],
 ["Hotel transfers","Lunch, drinks and onboard catering","Island stop (entry and any fees)","Birthday or celebration decoration"],
 "Tailor-made package: your quote sets out the boat capacity, services, marine fees and timing.")
 },
 mahmya: {
 fr: detail("Vous cherchez le bouton pause de vos vacances ? Il se trouve quelque part entre les eaux turquoise et le sable de Mahmya. Ici, on alterne entre exploration des récifs et posture de méduse zen. Pas besoin d’être champion de natation pour apprécier le décor.",[
 ["En matinée","Transfert à la marina puis traversée vers Mahmya, sur l’île de Giftun."],
 ["Bienvenue au paradis","Installation dans l’espace plage et temps pour la baignade ou simplement admirer la mer."],
 ["Masque sur le nez","Temps snorkeling selon les conditions, avec possibilité de rester tranquillement sur la plage."],
 ["Déjeuner sur l’île","Buffet et pause détente avant la traversée retour, puis transfert à l’hôtel dans l’après-midi."]],
 ["Transport hôtel–marina aller-retour","Traversée et accès à Mahmya","Équipement de snorkeling","Déjeuner buffet et boissons sans alcool pendant le repas"],
 ["Privatisation du transport sur demande","Boissons hors repas et consommation supplémentaire"],
 "Taxe maritime éventuelle précisée avant réservation. Serviette, protection solaire et sac étanche sont les bienvenus."),
 en: detail("Looking for your holiday's pause button? It's somewhere between Mahmya's turquoise water and sandy beach. Switch between exploring reefs and perfecting the zen jellyfish pose. You don't need to be an Olympic swimmer to enjoy the scenery.",[
 ["Morning","Transfer to the marina and crossing to Mahmya on Giftun Island."],
 ["Welcome to paradise","Settle in at the beach and swim or just admire the sea."],
 ["Mask on","Snorkelling time depending on conditions; relax on the beach if you prefer."],
 ["Island lunch","Buffet and relaxation before the return crossing and afternoon hotel transfer."]],
 ["Return hotel-to-marina transport","Crossing and Mahmya admission","Snorkelling equipment","Buffet lunch and soft drinks during the meal"],
 ["Private transport on request","Drinks outside the meal and extra purchases"],
 "Any marine fee is explained before booking. Bring a towel, sun protection and a dry bag.")
 },
 giftun: {
 fr: detail("Le meilleur aquarium, c’est celui qui n’a pas de vitres ! Direction les récifs et les eaux claires autour de Giftun. Entre deux baignades, vous aurez tout le loisir de ne rien faire. Oui, c’est aussi une activité de vacances.",[
 ["Départ en matinée","Rendez-vous organisé à la marina et embarquement."],
 ["Les récifs de Giftun","Navigation et haltes snorkeling sur des sites choisis selon les conditions de la mer."],
 ["Pause détente","Temps de baignade ou repos à bord, avec escale à terre si prévue dans la formule."],
 ["Déjeuner et retour","Pause déjeuner, puis retour dans l’après-midi."]],
 ["Croisière autour de Giftun et haltes snorkeling","Matériel de snorkeling","Déjeuner à bord et boissons sans alcool"],
 ["Transfert hôtel aller-retour","Accès à une plage aménagée de l’île selon la formule","Bateau privé ou petit groupe"],
 "L’accès aux plages privées n’est pas inclus dans la base de cette sortie. Nous convenons avec vous des éventuels droits d’accès et frais maritimes."),
 en: detail("The best aquarium has no glass! Head to the reefs and clear waters around Giftun. Between swims, you'll have plenty of time to do absolutely nothing. Yes, that counts as a holiday activity.",[
 ["Morning departure","Meet at the arranged marina and board the boat."],
 ["Giftun reefs","Cruise and snorkelling stops selected for the sea conditions."],
 ["Relaxation break","Swim or relax on board, with an island stop if included in your package."],
 ["Lunch and return","Lunch break, then return in the afternoon."]],
 ["Cruise around Giftun and snorkelling stops","Snorkelling equipment","Lunch on board and soft drinks"],
 ["Return hotel transfer","Access to a serviced island beach depending on package","Private boat or small group"],
 "Private beach access is not part of this basic outing. We'll agree any entry and marine fees with you.")
 },
 abu: {
 fr: detail("Les tortues d’Abu Dabbab ont manifestement compris quelque chose à la vie : elles prennent leur temps. On vous invite à faire pareil dans cette baie du sud de la mer Rouge, entre herbiers, récifs et plage. Si une tortue passe, on admire, mais pas de paparazzi sous-marin !",[
 ["Départ tôt le matin","Long trajet depuis Hurghada vers la baie d’Abu Dabbab, près de Marsa Alam."],
 ["Exploration de la baie","Installation sur la plage puis découverte des zones de snorkeling accessibles depuis le rivage, avec observation respectueuse des herbiers."],
 ["Pause déjeuner et plage","Repas puis temps libre : baignade si les conditions le permettent, ou détente à terre."],
 ["Retour en fin de journée","Départ de la baie et transfert à votre hôtel."]],
 ["Transport aller-retour depuis Hurghada","Accès à la plage d’Abu Dabbab","Masque et tuba","Déjeuner"],
 ["Combinaison ou équipement de flottaison si disponible","Sortie bateau supplémentaire pour observer la faune, selon conditions"],
 "Tortues et dugongs sont des animaux sauvages : aucune rencontre n’est garantie. Le trajet est conséquent ; nous organisons les horaires et les pauses."),
 en: detail("Abu Dabbab's turtles have clearly figured something out about life: they take their time. Do the same in this southern Red Sea bay among seagrass, reefs and beach. If a turtle swims past, admire it without becoming an underwater paparazzo!",[
 ["Early morning","Long drive from Hurghada to Abu Dabbab Bay near Marsa Alam."],
 ["Explore the bay","Settle on the beach and discover accessible snorkelling areas from shore, respectfully observing the seagrass."],
 ["Lunch and beach time","Lunch followed by swimming if conditions allow, or relaxing on land."],
 ["Late-day return","Leave the bay and transfer to your hotel."]],
 ["Return transport from Hurghada","Abu Dabbab beach admission","Mask and snorkel","Lunch"],
 ["Wetsuit or flotation equipment if available","Additional wildlife-watching boat outing, conditions permitting"],
 "Turtles and dugongs are wild; sightings are never guaranteed. It's a long journey, so we'll arrange timing and breaks.")
 },
 ozirea: {
 fr: detail("Aujourd’hui, opération vitamine mer ! Ozirea, c’est une journée pour reprendre des couleurs, admirer le bleu de la mer et laisser votre montre au fond du sac. Le planning le plus compliqué sera de choisir entre baignade et détente.",[
 ["Le matin","Prise en charge à l’hôtel et embarquement pour Ozirea."],
 ["Pause snorkeling","Découverte des fonds marins selon les conditions et le programme du bateau."],
 ["Plage et déjeuner","Temps libre au bord de l’eau et buffet sur place."],
 ["Fin d’après-midi","Retour au port et transfert vers votre hôtel."]],
 ["Transferts hôtel–port aller-retour","Traversée et accès à Ozirea","Équipement de snorkeling","Déjeuner buffet et boissons sans alcool pendant le repas"],
 ["Bateau privé sur demande","Boissons et consommations hors repas"],
 "Les éventuels frais maritimes et services de plage supplémentaires seront détaillés dans votre proposition."),
 en: detail("Today calls for a dose of vitamin sea! Ozirea is a day to soak up the sun, enjoy the blue water and leave your watch at the bottom of your bag. Your toughest decision will be whether to swim or relax.",[
 ["Morning","Hotel pickup and boarding for Ozirea."],
 ["Snorkelling break","Explore the underwater world, depending on conditions and the boat itinerary."],
 ["Beach and lunch","Free time by the water and a buffet lunch ashore."],
 ["Late afternoon","Return to the port and transfer to your hotel."]],
 ["Return hotel-to-port transfers","Crossing and Ozirea admission","Snorkelling equipment","Buffet lunch and soft drinks during the meal"],
 ["Private boat on request","Drinks and purchases outside the meal"],
 "Any marine fees and extra beach services will be detailed in your quote.")
 },
 speedboat: {
 fr: detail("Envie de prendre le large sans attendre que toute la planète ait embarqué ? Le speedboat privatisé, c’est la version petit comité de la mer Rouge. Quelques amis, du turquoise, un capitaine et des escales qui vous ressemblent. Le seul programme que l’on n’essaiera pas de négocier : la météo.",[
 ["Départ choisi ensemble","Transfert à la marina, accueil du capitaine et briefing."],
 ["Cap sur le bleu","Navigation vers les récifs et bancs de sable accessibles, avec des haltes snorkeling adaptées."],
 ["Escales personnalisées","Une île ou une plage en plus si vous l’avez choisie dans votre formule."],
 ["Retour","Sortie d’environ 4 h ou 8 h selon la formule retenue, puis retour à l’hôtel."]],
 ["Speedboat réservé à votre groupe et capitaine","Transferts hôtel aller-retour","Masque et tuba","Boissons sans alcool"],
 ["Formule demi-journée ou journée complète","Escale à Orange Bay ou Ozirea, droits d’accès en supplément","Déjeuner ou collation selon le bateau"],
 "Capacité, météo et éventuelle taxe maritime précisées avant réservation. Les escales ne sont pas garanties si les conditions ne le permettent pas."),
 en: detail("Fancy heading out without waiting for half the planet to board? A private speedboat is the small-group version of the Red Sea. A few friends, turquoise water, a captain and stops to suit you. The only thing we won't try to negotiate with is the weather.",[
 ["Choose your departure","Transfer to the marina, meet your captain and get a briefing."],
 ["Into the blue","Head to accessible reefs and sandbanks, with suitable snorkelling stops."],
 ["Personalised stops","Add an island or beach if selected in your package."],
 ["Return","Around 4 or 8 hours depending on the package, then transfer to your hotel."]],
 ["Speedboat exclusively for your group and captain","Return hotel transfers","Mask and snorkel","Soft drinks"],
 ["Half-day or full-day package","Orange Bay or Ozirea stop, admission at extra cost","Lunch or snacks depending on the boat"],
 "Capacity, weather and any marine fee are explained before booking. Stops depend on conditions.")
 },
 quad: {
 fr: detail("Votre côté Indiana Jones réclame du désert ? On a ce qu’il faut ! Pas de temple piégé ni de course-poursuite, juste de belles pistes sablonneuses, des reliefs et un bon bol d’air. On roule ensemble, à un rythme adapté.",[
 ["Matin ou après-midi","Transfert de votre hôtel vers la base de quad."],
 ["Avant de démarrer","Présentation du véhicule, consignes et équipement de sécurité, puis prise en main encadrée."],
 ["En piste","Balade guidée d’environ 1 h 30 dans le désert et pause pour profiter des paysages."],
 ["Retour","Retour à la base, puis à l’hôtel."]],
 ["Transfert hôtel aller-retour","Quad individuel ou partagé selon la formule","Encadrement du parcours et équipement de sécurité requis"],
 ["Foulard et lunettes anti-poussière","Créneau coucher de soleil ou sortie privée"],
 "Nous vérifions les conditions d’âge et de conduite avec vous. Les circuits et horaires s’adaptent aux participants et aux conditions."),
 en: detail("Does your inner Indiana Jones need a little desert? We've got just the thing! No booby-trapped temples or car chases, just beautiful sandy tracks, hills and fresh air. We ride together at a suitable pace.",[
 ["Morning or afternoon","Hotel transfer to the quad base."],
 ["Before starting","Vehicle introduction, safety instructions and equipment, followed by supervised practice."],
 ["On the trail","Approximately 90 minutes of guided desert riding, with a break to enjoy the scenery."],
 ["Return","Back to base, then your hotel."]],
 ["Return hotel transfers","Individual or shared quad depending on package","Guided route and required safety equipment"],
 ["Dust scarf and goggles","Sunset slot or private departure"],
 "We'll check age and driving requirements with you. Routes and times depend on the riders and conditions.")
 },
 buggy: {
 fr: detail("Le désert version quatre roues : on grimpe dans le buggy, on laisse la ville derrière soi et on se met plein de paysages dans les yeux. Le brushing parfait ? On ne vous promet rien. La petite aventure à partager, ça, c’est l’idée !",[
 ["Départ le matin ou l’après-midi","Transfert vers la base désertique et installation dans le buggy."],
 ["Briefing et prise en main","Explication des consignes et départ accompagné sur des pistes adaptées."],
 ["Environ 1 h 30 de buggy","Balade et pauses panoramiques selon le circuit choisi."],
 ["Retour ou soirée","Retour à l’hôtel, ou prolongation avec un dîner et un spectacle pour la formule après-midi complète."]],
 ["Aller-retour depuis l’hôtel","Buggy pour 2 ou 4 personnes selon disponibilité","Circuit accompagné et équipement de sécurité"],
 ["Formule après-midi avec dîner et spectacle","Foulard et lunettes de protection contre la poussière","Sortie privatisée sur demande"],
 "Les conditions d’âge, de conduite et de santé sont précisées par notre équipe avant le départ."),
 en: detail("The desert on four wheels: climb into the buggy, leave the city behind and fill your eyes with scenery. A perfect hairdo? No promises. A little adventure to share? That's the idea!",[
 ["Morning or afternoon departure","Transfer to the desert base and settle into your buggy."],
 ["Briefing and familiarisation","Safety instructions and guided departure along suitable trails."],
 ["Around 90 minutes of buggy riding","Ride and panoramic breaks according to the chosen route."],
 ["Return or evening","Hotel return, or extend the afternoon package with dinner and a show."]],
 ["Return hotel transfers","Two- or four-person buggy depending on availability","Guided route and safety equipment"],
 ["Afternoon package with dinner and show","Dust scarf and protective goggles","Private outing on request"],
 "Our team explains age, driving and health requirements before departure.")
 },
 montgolfiere: {
 fr: detail("Oui, le réveil va sonner beaucoup trop tôt. Mais quand le soleil se lève sur Louxor et que le Nil se dessine sous vos pieds, vous risquez de pardonner à votre réveil. Puis retour sur terre pour découvrir les temples en vrai.",[
 ["Départ de nuit ou veille du vol","Trajet vers Louxor avec organisation adaptée au décollage à l’aube."],
 ["Le lever du soleil vu d’en haut","Accueil, briefing et vol en montgolfière avec l’opérateur autorisé, si les conditions permettent le décollage."],
 ["Louxor sur terre","Visite prévue de Karnak, du temple d’Hatchepsout et de la vallée des Rois."],
 ["Déjeuner puis retour","Repas dans un restaurant local, retour vers Hurghada ou nuit supplémentaire."]],
 ["Transferts convenus depuis Hurghada","Billet pour le vol en montgolfière","Guide égyptologue francophone pour les visites culturelles","Entrées standard des sites de l’itinéraire journée","Déjeuner dans la formule journée"],
 ["Nuitée à Louxor pour un rythme plus confortable","Visites ou tombeaux à billet supplémentaire","Trajet avec Mina en véhicule privé selon disponibilité, et guide dédié"],
 "Le vol dépend de la météo et des autorisations, et certaines restrictions d’accès s’appliquent. Nous précisons les conditions de report dans votre proposition."),
 en: detail("Yes, the alarm will ring ridiculously early. But when the sun rises over Luxor and the Nile appears beneath your feet, you might forgive your alarm clock. Then it's back to earth to explore the temples for real.",[
 ["Night departure or the day before","Travel to Luxor with arrangements suited to a dawn take-off."],
 ["Sunrise from above","Welcome, briefing and balloon flight with the authorised operator, if conditions permit take-off."],
 ["Luxor on the ground","Planned visits to Karnak, Hatshepsut's temple and the Valley of the Kings."],
 ["Lunch and return","Local restaurant lunch, then return to Hurghada or an additional night."]],
 ["Agreed transfers from Hurghada","Hot air balloon flight ticket","French-speaking Egyptologist guide for cultural visits","Standard admission to sites in the day itinerary","Lunch in the day package"],
 ["Overnight stay in Luxor for a gentler pace","Additional visits or separately ticketed tombs","Private transport with Mina subject to availability, and a dedicated guide"],
 "Flying depends on weather and authorisation, and access restrictions apply. Rescheduling terms will be explained in your quote.")
 },
 ville: {
 fr: detail("Hurghada, c’est bien plus que la piscine de votre hôtel ! On vous emmène voir la ville qui vit derrière les cartes postales : des quartiers animés, de bonnes odeurs, des petites adresses et, promis, pas besoin de devenir expert en négociation au bout de dix minutes.",[
 ["On vient vous chercher","Mina organise le départ depuis votre hôtel et construit la balade selon vos envies."],
 ["La ville au quotidien","Direction les quartiers vivants, le vieux Hurghada, les commerces et marchés locaux selon le circuit choisi."],
 ["Entre mer et traditions","Un détour par la marina, les environs de la mosquée ou un lieu de vie local, selon ce qui vous intéresse et les possibilités d’accès."],
 ["Une pause à l’égyptienne","Envie de goûter quelque chose, prendre un thé ou rapporter un souvenir ? Mina vous aide à trouver une adresse et à comprendre les prix."],
 ["Retour à votre hôtel","On adapte le rythme, les arrêts et le retour à votre groupe."]],
 ["Trajet aller-retour depuis l’hôtel","Circuit en ville convenu ensemble","Accompagnement local et conseils de Mina"],
 ["Pause thé, dégustation ou repas local","Arrêts personnalisés : marché, boutiques, marina ou visite du soir","Prolongation de la balade avec chauffeur"],
 "Les consommations, achats et entrées particulières restent à votre charge sauf mention contraire dans votre devis. Nous adaptons l’itinéraire aux horaires d’ouverture et à vos envies."),
 en: detail("Hurghada is much more than your hotel pool! Discover the city beyond the postcards: lively neighbourhoods, tempting aromas and little local favourites. No need to become an expert haggler in the first ten minutes.",[
 ["Hotel pickup","Mina arranges pickup and plans the route around your preferences."],
 ["Everyday local life","Explore lively neighbourhoods, old Hurghada, shops and markets according to the chosen itinerary."],
 ["Sea and traditions","A detour to the marina, the area around the mosque or a local meeting place, depending on your wishes and access."],
 ["An Egyptian break","Fancy a tea, a taste of local food or a souvenir? Mina can recommend a spot and help with prices."],
 ["Back to your hotel","The pace, stops and return are tailored to your group."]],
 ["Return hotel transfer","Agreed city itinerary","Local accompaniment and advice from Mina"],
 ["Tea, food tasting or local meal","Tailored stops: market, shops, marina or evening visit","Longer outing with a driver"],
 "Drinks, purchases and special admissions are at your expense unless included in the quote. We'll adapt the route to opening times and your wishes.")
 },
 spa: {
 fr: detail("Après avoir joué les aventuriers dans le désert et les poissons dans la mer Rouge, place à la méduse zen ! Un massage, un moment de calme et un peu de temps pour vous — la seule performance attendue, c’est de réussir à déconnecter.",[
 ["On choisit votre parenthèse","Dites-nous si vous préférez un massage relaxant ou une formule spa plus complète. Mina recherche un établissement adapté."],
 ["Rendez-vous au spa","Horaire et trajet organisés selon la formule. L’équipe du spa vous accueille et vous présente le soin retenu."],
 ["Déconnexion","Profitez du massage et, selon votre formule, des espaces ou soins de bien-être convenus."],
 ["Retour tranquille","Retour à l’hôtel ou prolongation de votre sortie en ville si vous le souhaitez."]],
 ["Réservation du créneau auprès de l’établissement","Massage ou prestation de bien-être choisie","Coordination locale par Mina"],
 ["Transfert hôtel aller-retour","Formule hammam, sauna ou soins complémentaires si disponibles","Formule duo ou rendez-vous groupé"],
 "La durée, les prestations exactes, le prix et les conditions du spa sont confirmés ensemble avant réservation. Signalez vos besoins ou contre-indications directement à l’établissement."),
 en: detail("After playing adventurer in the desert and fish in the Red Sea, it's time for the zen jellyfish! A massage, a quiet moment and some time for yourself — the only achievement expected is switching off.",[
 ["Choose your break","Tell us whether you prefer a relaxing massage or a longer spa package. Mina looks for a suitable venue."],
 ["Your spa appointment","Timing and transport arranged according to the package. The spa welcomes you and explains the chosen treatment."],
 ["Switch off","Enjoy your massage and, depending on the package, the agreed wellness facilities or treatments."],
 ["A relaxed return","Return to the hotel or continue your outing in town if you wish."]],
 ["Reservation with the spa","Chosen massage or wellness service","Local coordination by Mina"],
 ["Return hotel transfers","Hammam, sauna or extra treatments if available","Couples' package or group appointment"],
 "Duration, exact services, price and spa conditions are agreed before booking. Tell the venue directly about any relevant needs or contraindications.")
 },
 taxi: {
 fr: detail("Envie d’un dîner en ville, d’une course ou d’improviser une petite escapade ? Pas besoin de transformer votre téléphone en centre de recherche de taxis. Mina est chauffeur sur place : dites-lui où vous voulez aller et on organise le trajet.",[
 ["Vous nous dites où aller","Adresse de départ et destination, nombre de voyageurs et heure souhaitée."],
 ["Le trajet est organisé","Mina vous confirme sa disponibilité, le véhicule et le prix avant votre départ."],
 ["On vient vous chercher","Rendez-vous au lieu convenu et trajet direct ou avec les arrêts prévus ensemble."],
 ["Et pour le retour ?","On prévoit un horaire de retour ou un second trajet si vous le souhaitez."]],
 ["Trajet convenu dans le devis","Chauffeur et véhicule adapté au groupe","Rendez-vous et tarif définis à l’avance"],
 ["Aller-retour, attente sur place ou plusieurs arrêts","Déplacement hors Hurghada","Chauffeur à disposition pour une demi-journée ou journée"],
 "Mina assure les trajets selon sa disponibilité. Les coûts d’attente, de distance supplémentaire et les sièges enfant éventuels sont convenus avant le départ."),
 en: detail("Fancy dinner in town, a shopping trip or a little spontaneous outing? No need to turn your phone into a taxi research centre. Mina is a local driver: tell him where you'd like to go and we'll arrange the ride.",[
 ["Tell us where to go","Pickup address, destination, number of passengers and preferred time."],
 ["Arrange the ride","Mina confirms availability, vehicle and price before departure."],
 ["Pickup","Meet at the agreed spot and travel directly or with the planned stops."],
 ["And the way back?","Arrange a return time or a second trip if you wish."]],
 ["Ride agreed in your quote","Driver and vehicle matched to the group","Meeting point and fare agreed in advance"],
 ["Return ride, waiting time or several stops","Travel outside Hurghada","Half-day or full-day driver hire"],
 "Mina drives subject to availability. Waiting time, extra distance and potential child-seat needs are agreed before departure.")
 },
 arrivee: {
 fr: detail("Après l’avion, la dernière chose dont vous avez envie, c’est un épisode de Koh-Lanta avec vos valises. Mina peut vous attendre à l’aéroport, vous emmener jusqu’à votre hôtel et vous donner les petits tuyaux qui changent tout. Bienvenue en Égypte !",[
 ["Avant votre vol","Vous nous communiquez votre heure d’arrivée, votre vol, votre hôtel et la taille de votre groupe. On convient du lieu de rendez-vous."],
 ["Bienvenue à Hurghada","Mina vous retrouve à la sortie après les formalités et les bagages, selon le transfert confirmé."],
 ["Une carte SIM locale ?","Si vous en avez besoin, il vous conseille sur les offres et peut organiser un arrêt pour acheter la vôtre."],
 ["Un passage par l’épicerie ?","Eau, boissons et petites choses à grignoter : sur demande, arrêt dans un commerce local aux prix affichés, loin des achats improvisés à l’aéroport."],
 ["Direction votre hôtel","Trajet jusqu’à votre hébergement, premiers repères utiles et coordonnées de votre contact sur place pour la suite du séjour."]],
 ["Transfert aéroport d’Hurghada–hôtel convenu","Accueil personnel par Mina selon disponibilité","Conseils pratiques à l’arrivée et organisation des arrêts convenus"],
 ["Arrêts carte SIM ou épicerie à organiser à l’avance","Transfert retour, siège enfant selon disponibilité","Véhicule pour groupe ou bagages supplémentaires"],
 "Les achats (carte SIM, courses, etc.) sont à votre charge aux prix du commerce. Le trajet, les éventuels frais d’attente et les arrêts sont convenus avant votre arrivée. Florian reste joignable en français à distance et Mina votre contact local durant le séjour."),
 en: detail("After a flight, the last thing you want is a survival challenge involving your suitcases. Mina can meet you at the airport, take you to your hotel and share the little tips that make all the difference. Welcome to Egypt!",[
 ["Before your flight","Share your arrival time, flight, hotel and group size. We'll agree where to meet."],
 ["Welcome to Hurghada","Mina meets you after arrival formalities and luggage collection, according to the confirmed transfer."],
 ["Need a local SIM?","He can advise on available offers and arrange a stop to buy your own SIM if needed."],
 ["A quick grocery stop?","Water, drinks and snacks: on request, stop at a local shop with displayed prices rather than relying on airport purchases."],
 ["Off to your hotel","Transfer to your accommodation, useful local tips and your local contact details for the rest of the holiday."]],
 ["Agreed Hurghada airport-to-hotel transfer","Personal welcome by Mina subject to availability","Arrival advice and arrangement of agreed stops"],
 ["SIM or grocery stops arranged in advance","Return transfer, child seat subject to availability","Larger vehicle for groups or extra luggage"],
 "SIM cards and groceries are paid for by you at shop prices. The route, any waiting fees and stops are agreed before arrival. Florian remains reachable remotely in French and Mina remains your local contact during the stay.")
 },
 conseil: {
 fr: detail("Mer, désert, pyramides… et une seule semaine de vacances ? Respirez ! Vous n’êtes pas chef de projet, vous êtes en vacances. Dites-nous ce que vous aimez et on vous aide à construire un séjour qui vous ressemble.",[
 ["Faisons connaissance","Indiquez vos dates, votre hôtel, vos envies, les personnes qui voyagent avec vous et votre budget."],
 ["On imagine votre séjour","Nous étudions un enchaînement réaliste des activités, en gardant du temps pour le repos."],
 ["On ajuste ensemble, même sur place","On modifie les sorties, le rythme et les formules avant de vous présenter une proposition claire. Une fois à Hurghada, Florian reste joignable à distance en français et Mina vous accompagne sur place, même les jours sans excursion."]],
 ["Échange avec notre équipe","Suggestions d’activités adaptées","Proposition récapitulative sans engagement"],
 ["Sorties privées ou petit groupe","Programme pour famille, couple ou amis","Occasion spéciale ou transfert"],
 "L’échange ne vaut pas réservation. Les excursions et prestations payantes sont détaillées dans votre proposition."),
 en: detail("Sea, desert, pyramids… and only one week's holiday? Take a breath! You're on holiday, not managing a project. Tell us what you love and we'll help create a trip that feels like you.",[
 ["Let's get to know you","Share your dates, hotel, interests, fellow travellers and budget."],
 ["Imagine your stay","We'll work out a realistic sequence of activities, leaving time to relax."],
 ["Adjust together, even during your stay","We'll refine trips, pace and packages before presenting a clear proposal. During your stay, Florian remains reachable remotely in French and Mina is your local contact, even on days with no excursion."]],
 ["Conversation with our team","Suitable activity suggestions","A proposal with no obligation"],
 ["Private or small-group outings","Family, couple or friends' itinerary","Special occasion or transfer"],
 "Our discussion is not a booking. Paid excursions and services are detailed separately in your proposal.")
 }
 };
})();
