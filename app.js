import {seed} from './species.js?v=22';
import {collagePanelHtml, mountCollage} from './collage.js?v=3';
import {loadStickerIndex, stickerMatch, stickerCandidates, stickerDiagnostics} from './stickers.js?v=13';
const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// ============================================================================
// STANDAARD SUPABASE VERBINDING (Zodat vrienden direct jouw data en foto's zien)
// ============================================================================
const DEFAULT_SUPABASE_URL = 'https://ungxityeqrsyvykemaep.supabase.co'; 
const DEFAULT_SUPABASE_KEY = 'sb_publishable_eWyAc7GqPMxz9LKKl3b-JA_kjoCdhEa';
// ============================================================================

const validPages=['dashboard','vogels','fotos','ontdekken','statistieken','instellingen'];
const rarityOrder=['Algemeen','Schaars','Zeldzaam','Dwaalgast'];

const fallbackAlgemeen=new Set(["Knobbelzwaan","Rotgans","Brandgans","Grauwe Gans","Toendrarietgans","Kleine Rietgans","Kolgans","Eider","Zwarte Zee-eend","Brilduiker","Nonnetje","Grote Zaagbek","Middelste Zaagbek","Bergeend","Krooneend","Tafeleend","Kuifeend","Zomertaling","Slobeend","Krakeend","Smient","Wilde Eend","Pijlstaart","Wintertaling","Dodaars","Fuut","Geoorde Fuut","Holenduif","Houtduif","Turkse Tortel","Gierzwaluw","Koekoek","Waterral","Waterhoen","Meerkoet","Ooievaar","Blauwe Reiger","Grote Zilverreiger","Kleine Zilverreiger","Lepelaar","Jan-van-gent","Aalscholver","Scholekster","Kluut","Zilverplevier","Goudplevier","Bontbekplevier","Kleine Plevier","Kievit","Regenwulp","Wulp","Grutto","Rosse Grutto","Oeverloper","Witgat","Zwarte Ruiter","Groenpootruiter","Bosruiter","Tureluur","Houtsnip","Watersnip","Steenloper","Kanoet","Kemphaan","Krombekstrandloper","Drieteenstrandloper","Bonte Strandloper","Kleine Strandloper","Drieteenmeeuw","Kokmeeuw","Dwergmeeuw","Zwartkopmeeuw","Stormmeeuw","Kleine Mantelmeeuw","Zilvermeeuw","Geelpootmeeuw","Pontische Meeuw","Grote Mantelmeeuw","Dwergstern","Zwarte Stern","Visdief","Noordse Stern","Grote Stern","Wespendief","Bruine Kiekendief","Blauwe Kiekendief","Sperwer","Havik","Zeearend","Buizerd","Kerkuil","Steenuil","Ransuil","Bosuil","IJsvogel","Groene Specht","Zwarte Specht","Middelste Bonte Specht","Grote Bonte Specht","Kleine Bonte Specht","Torenvalk","Boomvalk","Slechtvalk","Wielewaal","Grauwe Klauwier","Ekster","Gaai","Kauw","Roek","Zwarte Kraai","Raaf","Goudhaan","Vuurgoudhaan","Pimpelmees","Koolmees","Kuifmees","Zwarte Mees","Matkop","Glanskop","Baardman","Staartmees","Boomleeuwerik","Veldleeuwerik","Oeverzwaluw","Boerenzwaluw","Huiszwaluw","Cetti's Zanger","Bladkoning","Fluiter","Tjiftjaf","Fitis","Zwartkop","Tuinfluiter","Braamsluiper","Grasmus","Sprinkhaanzanger","Snor","Spotvogel","Bosrietzanger","Kleine Karekiet","Rietzanger","Boomklever","Boomkruiper","Winterkoning","Spreeuw","Beflijster","Merel","Kramsvogel","Zanglijster","Koperwiek","Grote Lijster","Grauwe Vliegenvanger","Roodborst","Nachtegaal","Blauwborst","Bonte Vliegenvanger","Zwarte Roodstaart","Gekraagde Roodstaart","Paapje","Roodborsttapuit","Tapuit","Heggenmus","Huismus","Ringmus","Engelse Kwikstaart","Gele Kwikstaart","Noordse Kwikstaart","Grote Gele Kwikstaart","Witte Kwikstaart","Rouwkwikstaart","Boompieper","Graspieper","Oeverpieper","Waterpieper","Keep","Vink","Appelvink","Goudvink","Groenling","Kneu","Frater","Kleine Barmsijs","Grote Barmsijs","Kruisbek","Putter","Europese Kanarie","Sijs","Sneeuwgors","Geelgors","Rietgors","Grote Canadese Gans","Nijlgans","Fazant","Rotsduif","Halsbandparkiet"]);
const fallbackSchaars=new Set(["Kleine Zwaan","Wilde Zwaan","Witbuikrotgans","Zwarte Rotgans","Roodhalsgans","Taigarietgans","Dwerggans","IJseend","Grote Zee-eend","Casarca","Witoogeend","Topper","Kwartel","Patrijs","Flamingo","Roodhalsfuut","Kuifduiker","Zomertortel","Nachtzwaluw","Porseleinhoen","Kraanvogel","Roodkeelduiker","Parelduiker","IJsduiker","Noordse Stormvogel","Grauwe Pijlstormvogel","Noordse Pijlstormvogel","Zwarte Ooievaar","Roerdomp","Woudaap","Kwak","Koereiger","Purperreiger","Zwarte Ibis","Steltkluut","Morinelplevier","Strandplevier","Poelruiter","Bokje","Temmincks Strandloper","Paarse Strandloper","Blonde Ruiter","Gestreepte Strandloper","Grauwe Franjepoot","Rosse Franjepoot","Alk","Zeekoet","Kleinste Jager","Kleine Jager","Middelste Jager","Grote Jager","Kleine Burgemeester","Grote Burgemeester","Lachstern","Reuzenstern","Witwangstern","Witvleugelstern","Visarend","Rode Wouw","Zwarte Wouw","Ruigpootbuizerd","Velduil","Oehoe","Hop","Bijeneter","Draaihals","Roodpootvalk","Smelleken","Klapekster","Bonte Kraai","Buidelmees","Strandleeuwerik","Roodstuitzwaluw","Pallas' Boszanger","Humes Bladkoning","Siberische Tjiftjaf","Waterrietzanger","Grote Karekiet","Graszanger","Pestvogel","Kleine Vliegenvanger","Grote Pieper","Duinpieper","Roodkeelpieper","Roodmus","Grote Kruisbek","IJsgors","Ortolaan","Grauwe Gors","Zwarte Zwaan","Indische Gans","Mandarijneend","Chileense Flamingo","Grote Alexanderparkiet"]);
const fallbackZeldzaam=new Set(["Kleine Canadese Gans","Sneeuwgans","Ross' Gans","Koningseider","Stellers Eider","Brilzee-eend","Amerikaanse Zee-eend","Ringsnaveleend","Kleine Topper","Blauwvleugeltaling","Amerikaanse Smient","Amerikaanse Wintertaling","Korhoen","Oosterse Tortel","Alpengierzwaluw","Vale Gierzwaluw","Kwartelkoning","Klein Waterhoen","Kleinst Waterhoen","Geelsnavelduiker","Stormvogeltje","Vaal Stormvogeltje","Kuhls Pijlstormvogel","Grote Pijlstormvogel","Vale Pijlstormvogel","Ralreiger","Kuifaalscholver","Dwergaalscholver","Griel","Amerikaanse Goudplevier","Aziatische Goudplevier","Steppekievit","Witstaartkievit","Terekruiter","Kleine Geelpootruiter","Grote Grijze Snip","Poelsnip","Vorkstaartplevier","Steppevorkstaartplevier","Breedbekstrandloper","Bairds Strandloper","Bonapartes Strandloper","Grote Franjepoot","Papegaaiduiker","Zwarte Zeekoet","Kleine Alk","Vorkstaartmeeuw","Kleine Kokmeeuw","Lachmeeuw","Franklins Meeuw","Ringsnavelmeeuw","Dougalls Stern","Grijze Wouw","Slangenarend","Vale Gier","Monniksgier","Schreeuwarend","Bastaardarend","Dwergarend","Steenarend","Steppekiekendief","Grauwe Kiekendief","Arendbuizerd","Ruigpootuil","Dwergooruil","Sneeuwuil","Scharrelaar","Grijskopspecht","Kleine Torenvalk","Eleonora's Valk","Giervalk","Roodoogvireo","Bruine Klauwier","Turkestaanse Klauwier","Daurische Klauwier","Kleine Klapekster","Roodkopklauwier","Notenkraker","Kuifleeuwerik","Kortteenleeuwerik","Rotszwaluw","Grauwe Fitis","Noordse Boszanger","Raddes Boszanger","Bruine Boszanger","Bergfluiter","Balkanbergfluiter","Iberische Tjiftjaf","Sperwergrasmus","Westelijke Baardgrasmus","Balkanbaardgrasmus","Provençaalse Grasmus","Kleine Sprinkhaanzanger","Siberische Sprinkhaanzanger","Krekelzanger","Kleine Spotvogel","Oostelijke Vale Spotvogel","Orpheusspotvogel","Veldrietzanger","Struikrietzanger","Zwartkoprietzanger","Rotskruiper","Taigaboomkruiper","Roze Spreeuw","Waterspreeuw","Goudlijster","Siberische Lijster","Vale Lijster","Bruine Lijster","Zwartkeellijster","Noordse Nachtegaal","Roodkeelnachtegaal","Blauwstaart","Withalsvliegenvanger","Izabeltapuit","Woestijntapuit","Bonte Tapuit","Alpenheggenmus","Balkankwikstaart","Citroenkwikstaart","Mongoolse Pieper","Siberische Boompieper","Petsjorapieper","Siberische Waterpieper","Haakbek","Woestijnvink","Witstuitbarmsijs","Witbandkruisbek","Zwartkopgors","Cirlgors","Witkopgors","Wilgengors","Dwerggors","Bosgors","Noordse Waterlijster","Zwartkopzanger","Mirtezanger","Rosse Stekelstaart","Kleinste Canadese Gans","Heilige Ibis","Monniksparkiet","Huiskraai","Bruinkopdiksnavelmees"]);

function getRarity(s){
    if(s.rarity && rarityOrder.includes(s.rarity)) return s.rarity;
    if(fallbackAlgemeen.has(s.name)) return 'Algemeen';
    if(fallbackSchaars.has(s.name)) return 'Schaars';
    if(fallbackZeldzaam.has(s.name)) return 'Zeldzaam';
    return 'Dwaalgast';
}

const groupPaths = {
    "Zwanen en ganzen": `<path d="M18 6c-1.8 0-3 1.4-3 3.4 0 2.6-.7 5.2-2.2 6.4-2.8-.4-6.4.4-8.8 3.2 0 1.6 1.8 2.6 4.8 2.6h9.4c2.8 0 4.6-1.6 4.6-3.8 0-2-1.4-3.4-3.6-3.8 1-1.4 1.6-3.6 1.6-5.4 0-1.6-1.2-2.6-2.8-2.6zm2.8 1.6l2.4.7-2.4.9v-1.6z"/>`,
    "Eenden en zaagbekken": `<path d="M18.2 9.2c-1.8 0-3.1 1.3-3.1 3 0 .7.2 1.4.5 1.9-2.8-.3-6.6.4-9.2 1.9L3.8 14.5 3 18.2c1.4 2.4 4.4 3.4 8.6 3.4h6.6c3.2 0 5.2-1.5 5.2-3.6 0-1.6-1.1-2.8-2.8-3.3.5-.7.8-1.6.8-2.5 0-1.7-1.4-3-3.2-3zm3.2 1.4l2.8.8-2.8.8v-1.6z"/>`,
    "Hoenderachtigen": `<path d="M17.5 8.5c-1.4 0-2.5 1.1-2.5 2.5 0 .6.2 1.1.4 1.5-3.2-.2-6.8 1.4-8.9 4.5l-2.5 2 1.2 1.2 2.2-.8c1.5.9 3.4 1.4 5.6 1.4 3.8 0 6.5-2.2 6.5-5.2 0-1.2-.5-2.2-1.2-3 .5-.5.7-1.1.7-1.8 0-1.3-1.1-2.3-2.5-2.3zm2.5 1.2l2 .6-2 .6v-1.2zM11 20.8v2.7h1.5v-2.7H11zm3 0v2.7h1.5v-2.7H14z"/>`,
    "Futen en flamingo's": `<path d="M17.5 4.5l-2.2 1.2 1.4 1.3c-.6 1.6-1.2 4.8-1.5 7.2-3.2-.3-6.8.8-9.2 3.6l-.8 2.2c1.8 1.2 4.8 1.8 8.8 1.8h4.8c2.4 0 4-1.2 4-3 0-1.4-.9-2.5-2.4-3 .3-2.4.9-5.8 1.6-7.6 0-1.5-1.1-2.6-2.5-2.6l-2-1.1zm2.8 2.4l3.2.7-3.2.7V6.9z"/>`,
    "Duiven en zandhoenders": `<path d="M17.2 7.5c-1.5 0-2.7 1.2-2.7 2.7 0 .6.2 1.2.5 1.6-2.8.2-5.8 1.8-8.2 4.6L3.2 19l1.4 1.4 3.4-1.4c1.6.9 3.4 1.3 5.2 1.3 4.2 0 7-2.6 7-6 0-1.4-.5-2.6-1.4-3.5.5-.5.8-1.2.8-2 0-1.5-1.1-2.7-2.4-2.7zm2.4 1.4l2.2.7-2.2.7V8.9zM11.5 20.3v2.7H13v-2.7h-1.5zm2.5 0v2.7h1.5v-2.7H14z"/>`,
    "Nachtzwaluwen, gierzwaluwen en koekoeken": `<path d="M12 10.5c-2.6-3.8-6.8-6.4-10.5-7 1.8 3.6 4.8 7 8.2 8.8L6.5 18l3.5-2.2 2 1.4 2-1.4 3.5 2.2-3.2-5.7c3.4-1.8 6.4-5.2 8.2-8.8-3.7.6-7.9 3.2-10.5 7z"/>`,
    "Rallen, kraanvogels en trappen": `<path d="M17.2 7.5c-1.4 0-2.5 1.1-2.5 2.5 0 .7.2 1.3.6 1.8-2.8.2-5.8 1.6-7.8 4L5.2 14l-.7 3.2c1.4 2 3.8 3.1 7 3.1 3.8 0 6.5-2 6.5-4.8 0-1.3-.5-2.4-1.4-3.2.6-.5 1-1.3 1-2.3 0-1.4-1.1-2.5-2.4-2.5zm2.4 1.2l2.6.8-2.6.8V8.7zM10.5 20.2v3.3H12v-3.3h-1.5zm3 0v3.3H15v-3.3h-1.5z"/>`,
    "Duikers en stormvogels": `<path d="M17.8 9.5c-1.6 0-2.8 1.2-2.8 2.8 0 .7.2 1.3.6 1.8-3.4-.2-7.8.6-10.8 2.5L2.5 16l-.5 2.8c2 1.6 5.6 2.4 10.2 2.4h6.2c2.6 0 4.4-1.1 4.4-2.8 0-1.3-.9-2.3-2.4-2.7.5-.6.8-1.4.8-2.3 0-1.6-1.4-2.9-3.4-2.9zm3.4 1.2l3.3.7-3.3.8v-1.5z"/>`,
    "Ooievaars, pelikanen, reigers en lepelaars": `<path d="M18.2 3.8c-1.3 0-2.4 1-2.4 2.3 0 2.2-1.4 4.8-2.6 6.4-2.6 0-5.4 1.2-7.4 3.4l-1.8 2.1h7.8v5.5h1.5V18h2v5.5h1.5V17.8c2-.6 3.4-2 3.4-3.8 0-1.3-.7-2.4-1.8-3.1 1-1.5 1.8-3.6 1.8-5.2 0-1.1-.9-1.9-2-1.9zm2 1l3.6.7-3.6.8V4.8z"/>`,
    "Genten en aalscholvers": `<path d="M17.5 5.2c-1.5 0-2.6 1.2-2.6 2.7 0 1.8-.5 3.8-1.4 5-2.6.4-5.2 2-7.2 4.6L4 20.5l2.2.8 2.4-1.6c1.4.6 2.9.9 4.4.9 3.6 0 6.2-2.2 6.2-5.4 0-1.6-.6-3-1.7-4 .7-1.1 1.1-2.5 1.1-3.8 0-1.3-1.1-2.2-2.1-2.2zm2.1 1.1l3.2.6-1.2 1.2-2-.6V6.3z"/>`,
    "Plevieren, kluten en kieviten": `<path d="M17.2 7.8c-1.5 0-2.7 1.2-2.7 2.7 0 .6.2 1.2.5 1.7-2.8.2-5.8 1.5-8 3.8l-3 1.8.8 1.3 3.2-.8c1.4.7 3 1.1 4.8 1.1 3.8 0 6.4-2 6.4-4.8 0-1.2-.5-2.3-1.3-3.1.5-.5.8-1.2.8-2 0-1.5-1-2.7-2.5-2.7zm2.5 1.3l2.5.6-2.5.7V9.1zM11 19.4v4.1h1.5v-4.1H11zm3 0v4.1h1.5v-4.1H14z"/>`,
    "Wulpen, ruiters en snippen": `<path d="M16.5 7.5c-1.5 0-2.6 1.1-2.6 2.6 0 .6.2 1.2.5 1.6-2.8.2-5.8 1.5-8 3.9l-2.9 1.9.8 1.2 3.1-.8c1.4.7 3 1.1 4.8 1.1 3.6 0 6.1-1.9 6.1-4.6 0-1.2-.5-2.2-1.3-3 .5-.5.8-1.1.8-1.9 0-1.4-1-2.5-2.3-2.5zm2.2 1.2c2.2.2 4.1 1.4 4.8 3.4l-1.1.5c-.7-1.4-2-2.3-3.7-2.6V8.7zM10.8 19v4.5h1.4V19h-1.4zm2.8 0v4.5H15V19h-1.4z"/>`,
    "Strandlopers en franjepoten": `<path d="M16.8 8.8c-1.4 0-2.5 1.1-2.5 2.5 0 .6.2 1.1.5 1.5-2.6.2-5.4 1.3-7.4 3.4l-2.9 1.6.7 1.2 2.9-.7c1.3.6 2.8 1 4.4 1 3.4 0 5.8-1.8 5.8-4.3 0-1.1-.4-2-1.2-2.7.5-.4.7-1.1.7-1.8 0-1.3-1-2.4-2-2.4zm2 1.1l2.8.6-2.8.6V9.9zM11 19.3v3.7h1.4v-3.7H11zm2.8 0v3.7h1.4v-3.7h-1.4z"/>`,
    "Alkachtigen en jagers": `<path d="M15.5 5c-2.2 0-3.8 1.6-3.8 3.8 0 1.2.4 2.2 1 3-2.2 1.5-3.7 4-3.7 6.8 0 1.6.8 2.8 2.2 3.4h5.6c2.2 0 3.7-1.6 3.7-4.2 0-3.2-1.4-6-3.4-7.4.6-.7 1-1.6 1-2.6C18.1 6.2 17 5 15.5 5zm2.6 1.8c1.8.2 3.2 1.2 3.4 2.6-.9.6-2.1.9-3.4.9V6.8z"/>`,
    "Meeuwen": `<path d="M12 12.2C8.8 8.2 4.6 6.5 1.5 7.2c2.4 1.6 5.2 4.2 7.4 7.4L6.8 18l3.4-1.4 1.8 1.2 1.8-1.2 3.4 1.4-2.1-3.4c2.2-3.2 5-5.8 7.4-7.4-3.1-.7-7.3 1-10.5 5z"/>`,
    "Sterns": `<path d="M12 11.5C8.6 7.4 4.2 5.2 1.2 5.6c2.8 2 5.8 5 7.8 8.2L5.5 20l4.6-3.4 1.9 1.6 1.9-1.6 4.6 3.4-3.5-6.2c2-3.2 5-6.2 7.8-8.2-3-.4-7.4 1.8-10.8 5.9z"/>`,
    "Roofvogels": `<path d="M12 10.2C8.4 6.8 4 5.5 1 6.5l1.8 1.2L1.2 9l2.2.8-.8 1.4c2.8.2 5.4 1.4 7.2 3.4L7.8 19h8.4l-2-4.4c1.8-2 4.4-3.2 7.2-3.4l-.8-1.4 2.2-.8-1.6-1.3L23 6.5c-3-1-7.4.3-11 3.7z"/>`,
    "Uilen": `<path d="M8.2 4.5l1.6 2.2c1.4-.4 3-.4 4.4 0l1.6-2.2.9 3.2c1.2 1 1.9 2.5 1.9 4.2 0 1.4-.4 2.7-1.1 3.7.7 1.2 1.1 2.6 1.1 4.1 0 2.2-1.4 3.8-3.6 3.8H9c-2.2 0-3.6-1.6-3.6-3.8 0-1.5.4-2.9 1.1-4.1-.7-1-1.1-2.3-1.1-3.7 0-1.7.7-3.2 1.9-4.2l.9-3.2zm1.8 5.2a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2zm4 0a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2zm-2 2.6l-1 1.6 1 1.2 1-1.2-1-1.6z"/>`,
    "Hop, ijsvogels en spechten": `<path d="M7 3v18h2.2V3H7zm6.8 2.8c-1.4 0-2.5 1.1-2.5 2.5 0 .6.2 1.1.5 1.6l-2.6 1.6.8 1.2 1.8-1c-.5 1.2-.8 2.6-.8 4.1 0 2.6 1.5 4.8 3.8 6.2l1.2-1.2c-1.2-1.2-1.8-2.8-1.8-4.6 0-1.8.6-3.4 1.6-4.5.4-.5.7-1.1.7-1.8 0-1.4-.8-2.6-1.9-3.1l1.2-1H13.8zm-2.5 1.7l-2.1.6 2.1.6V7.5z"/>`,
    "Valken": `<path d="M12 9.8C8.2 5.8 3.8 4.2 1 4.8c2.6 2.2 5.4 5.4 7.6 8.8L6.4 19.5l3.8-2 1.8 1.5 1.8-1.5 3.8 2-2.2-5.9c2.2-3.4 5-6.6 7.6-8.8-2.8-.6-7.2 1-11 5z"/>`,
    "Klauwieren en wielewaal": `<path d="M17.2 7.5c-1.5 0-2.7 1.2-2.7 2.7 0 .6.2 1.2.5 1.6-2.8.3-5.8 1.9-8 4.7L3.2 19.5l1.4 1.3 3.4-1.6c1.5.8 3.2 1.2 5 1.2 3.9 0 6.6-2.4 6.6-5.6 0-1.3-.5-2.5-1.3-3.3.5-.5.8-1.2.8-2 0-1.5-1-2.7-2.4-2.7zm2.4 1.2l2.6.6-.6 1.1-2-.5V8.7zM11.2 20.4v3.1h1.5v-3.1h-1.5zm2.8 0v3.1h1.5v-3.1H14z"/>`,
    "Kraaiachtigen": `<path d="M17.5 6.8c-1.6 0-2.9 1.3-2.9 2.9 0 .7.2 1.3.6 1.8-3 .3-6.2 2-8.5 5L2.8 19.5l1.5 1.5 3.6-1.6c1.6.9 3.5 1.3 5.5 1.3 4.2 0 7.1-2.6 7.1-6.1 0-1.4-.5-2.7-1.4-3.6.5-.5.8-1.3.8-2.1 0-1.6-1.1-2.8-2.4-2.8zm2.4 1.2l3.1.8-3.1 1V8zM11.2 20.7v2.8h1.5v-2.8h-1.5zm3 0v2.8h1.5v-2.8h-1.5z"/>`,
    "Mezen en goudhaantjes": `<path d="M16.2 8.2c-1.6 0-2.9 1.3-2.9 2.9 0 .5.1 1 .4 1.4-2.6.2-5.2 1.6-7 3.9L3.5 18.8l1.2 1.3 2.9-1.2c1.4.9 3.1 1.4 5 1.4 3.8 0 6.4-2.3 6.4-5.4 0-1.2-.5-2.3-1.2-3.1.4-.5.6-1.1.6-1.8 0-1.5-1-2.5-2.2-2.5zm2.2 1.3l1.8.6-1.8.6V9.5zM11 20.3v3.2h1.4v-3.2H11zm2.8 0v3.2h1.4v-3.2h-1.4z"/>`,
    "Leeuweriken en zwaluwen": `<path d="M12 11.2C8.6 7 4.2 4.8 1.2 5.4c2.8 2.2 5.6 5.4 7.6 8.6L5 20.5l5.2-3.8 1.8 1.5 1.8-1.5 5.2 3.8-3.8-6.5c2-3.2 4.8-6.4 7.6-8.6-3-.6-7.4 1.6-10.8 5.8z"/>`,
    "Zangers": `<path d="M16.8 8c-1.5 0-2.7 1.2-2.7 2.7 0 .6.2 1.1.5 1.5-2.7.2-5.6 1.7-7.7 4.3L3.2 19l1.3 1.3 3.3-1.4c1.5.8 3.2 1.2 5 1.2 3.8 0 6.4-2.3 6.4-5.4 0-1.3-.5-2.4-1.3-3.2.5-.5.8-1.1.8-1.9 0-1.4-1-2.6-2.4-2.6zm2.4 1.3l2.4.5-2.4.6V9.3zM11.2 20.1v3.4h1.4v-3.4h-1.4zm2.8 0v3.4h1.4v-3.4H14z"/>`,
    "Lijsters, spreeuwen en boomklevers": `<path d="M17.2 7.2c-1.5 0-2.7 1.2-2.7 2.7 0 .6.2 1.2.5 1.6-2.8.3-5.8 1.8-8 4.6L3.4 18.8l1.4 1.4 3.3-1.4c1.6.9 3.4 1.3 5.3 1.3 4 0 6.8-2.5 6.8-5.8 0-1.4-.5-2.6-1.4-3.4.5-.5.8-1.2.8-2 0-1.5-1.1-2.7-2.4-2.7zm2.4 1.3l2.4.7-2.4.7V8.5zM11.2 20.1v3.4h1.5v-3.4h-1.5zm2.8 0v3.4h1.5v-3.4H14z"/>`,
    "Vliegenvangers, roodstaarten en tapuiten": `<path d="M16.6 7.8c-1.5 0-2.7 1.2-2.7 2.7 0 .6.2 1.1.5 1.6-2.6.3-5.4 1.8-7.4 4.4L3.6 19.2l1.3 1.3 3.1-1.4c1.5.8 3.1 1.2 4.9 1.2 3.7 0 6.3-2.3 6.3-5.4 0-1.3-.5-2.4-1.3-3.2.5-.5.8-1.1.8-1.9 0-1.4-1-2.5-2.1-2.5zm2.1 1.3l2.1.5-2.1.6V9.1zM11 20.3v3.2h1.4v-3.2H11zm2.8 0v3.2h1.4v-3.2h-1.4z"/>`,
    "Mussen, heggenmussen, kwikstaarten en piepers": `<path d="M16.8 8c-1.5 0-2.7 1.2-2.7 2.7 0 .6.2 1.1.5 1.5-2.7.2-5.6 1.7-7.8 4.3L2.8 19.2l1.3 1.3 3.5-1.5c1.5.8 3.2 1.2 5 1.2 3.8 0 6.4-2.3 6.4-5.4 0-1.3-.5-2.4-1.3-3.2.5-.5.8-1.1.8-1.9 0-1.4-1-2.6-2.2-2.6zm2.2 1.3l2.1.6-2.1.6V9.3zM11.2 20.2v3.3h1.4v-3.3h-1.4zm2.8 0v3.3h1.4v-3.3H14z"/>`,
    "Vinken": `<path d="M16.8 7.8c-1.6 0-2.8 1.2-2.8 2.8 0 .6.2 1.1.5 1.6-2.7.2-5.6 1.7-7.7 4.3L3.2 19l1.4 1.4 3.2-1.4c1.5.8 3.3 1.3 5.2 1.3 3.9 0 6.6-2.4 6.6-5.6 0-1.3-.5-2.5-1.3-3.3.5-.5.8-1.2.8-2 0-1.5-1-2.6-2.3-2.6zm2.3 1.1l2.4 1.1-2.4 1.1V8.9zM11.2 20.3v3.2h1.5v-3.2h-1.5zm2.8 0v3.2h1.5v-3.2H14z"/>`,
    "Gorzen en Amerikaanse zangers": `<path d="M16.8 7.8c-1.6 0-2.8 1.2-2.8 2.8 0 .6.2 1.1.5 1.6-2.7.2-5.6 1.7-7.7 4.3L3.2 19l1.4 1.4 3.2-1.4c1.5.8 3.3 1.3 5.2 1.3 3.9 0 6.6-2.4 6.6-5.6 0-1.3-.5-2.5-1.3-3.3.5-.5.8-1.2.8-2 0-1.5-1-2.6-2.3-2.6zm2.3 1.2l2.2.9-2.2.9V9zM11.2 20.3v3.2h1.5v-3.2h-1.5zm2.8 0v3.2h1.5v-3.2H14z"/>`,
    "Gevestigde exoten": `<path d="M16.5 6.5c-1.8 0-3.2 1.4-3.2 3.2 0 .7.2 1.3.6 1.8-2.8.4-5.6 2.2-7.6 5.2L2.8 21l1.6 1.2 3.2-2c1.5.7 3.2 1.1 5 1.1 4 0 6.8-2.5 6.8-6 0-1.5-.5-2.8-1.4-3.8.5-.6.8-1.3.8-2.2 0-1.6-1.1-2.8-2.3-2.8zm2.3 1.2c1.6.2 2.8 1.2 2.8 2.6l-1.4.4c-.2-.8-.7-1.3-1.4-1.5V7.7zM11.2 21.3v2.2h1.5v-2.2h-1.5zm2.8 0v2.2h1.5v-2.2H14z"/>`
};

function groupIcon(groupName, size=48){
    const path = groupPaths[groupName] || groupPaths["Zangers"];
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="#a3425e" style="opacity:0.82;display:block">${path}</svg>`;
}

function getHashPage(){
    const h=location.hash.replace('#','');
    return validPages.includes(h)?h:'dashboard';
}

// Een korte pop-animatie op de sticker van de net aangevinkte soort.
function celebrateSeen(id){
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const card=[...document.querySelectorAll('[data-species-card]')]
        .find(el=>el.dataset.speciesCard===String(id));
    if(card){
        card.classList.remove('sticker-celebrate');
        // Restart als de gebruiker snel opnieuw een vogel toevoegt.
        void card.offsetWidth;
        card.classList.add('sticker-celebrate');
        card.addEventListener('animationend',()=>card.classList.remove('sticker-celebrate'),{once:true});
    }
}

let page=getHashPage(),term='',group='Alle groepen',rarity='Alle zeldzaamheden',filter='alle',sortBy='standaard',modal=null, busy=false, message='',msgType='notice';
let species=seed.map((s,idx)=>({...s, idx, rarity:getRarity(s)}));
let entries=(()=>{try{return JSON.parse(localStorage.getItem('vogelboek-entries')||'{}')}catch{return {}}})();

// Persoonlijke zoeklijsten staan bewust los van de levenslijst en de jaarlijst.
// Gastgegevens blijven op dit apparaat; accounts synchroniseren via Supabase.
const WISH_KEY='vogelboek-zoeklijsten-v1';
const WISH_TYPES=['see','photo'];
const wishKey=uid=>WISH_KEY+':'+(uid||'anon');
function emptyWishes(){return {see:[],photo:[]}}
function cleanWishes(obj){
    const result=emptyWishes();
    const allowed=new Set(seed.map(s=>String(s.id)));
    for(const type of WISH_TYPES){
        if(!Array.isArray(obj?.[type]))continue;
        result[type]=[...new Set(obj[type].map(String).filter(id=>allowed.has(id)))];
    }
    return result;
}
function readWishes(uid=null){
    try{return cleanWishes(JSON.parse(localStorage.getItem(wishKey(uid))||'{}'))}
    catch{return emptyWishes()}
}
function saveWishes(uid=null){
    try{localStorage.setItem(wishKey(uid),JSON.stringify(wishes))}catch(e){console.warn('Zoeklijsten lokaal opslaan mislukt:',e)}
}
let wishes=readWishes(null);
let wishOwner=null;
let wishesSyncError='';
const wishPending=new Set();
// Tijdelijke zoektekst: wordt niet opgeslagen en verandert geen waarnemingen.
const wishSearch={see:'',photo:''};
function needsGoodPhoto(s){
    const e=entries[s.id];
    return !!e?.seen && (!hasPh(e)||!!e.proofPhoto);
}
function activeWishlist(type){
    const ids=new Set(wishes[type]||[]);
    return species.filter(s=>ids.has(String(s.id))&&(type==='see'?!entries[s.id]?.seen:needsGoodPhoto(s)))
        .sort((a,b)=>a.name.localeCompare(b.name,'nl'));
}
async function loadWishes(uid){
    if(!supabase||session?.user?.id!==uid)return;
    const local=readWishes(uid), guest=readWishes(null);
    const response=await supabase.from('discovery_wishes').select('species_id,wish_type').eq('user_id',uid);
    if(session?.user?.id!==uid)return;
    if(response.error){
        wishesSyncError=response.error.message;
        wishes=cleanWishes({see:[...local.see,...guest.see],photo:[...local.photo,...guest.photo]});
        wishOwner=uid;saveWishes(uid);render();
        console.warn('Online zoeklijsten ophalen mislukt:',response.error.message);
        return;
    }
    const remote=emptyWishes();
    for(const row of response.data||[]){
        if(WISH_TYPES.includes(row.wish_type))remote[row.wish_type].push(String(row.species_id));
    }
    let merged=cleanWishes({see:[...remote.see,...guest.see],photo:[...remote.photo,...guest.photo]});
    const imports=[];
    for(const type of WISH_TYPES){
        for(const id of guest[type])if(!remote[type].includes(id))imports.push({user_id:uid,species_id:id,wish_type:type});
    }
    if(imports.length){
        const {error}=await supabase.from('discovery_wishes').upsert(imports,{onConflict:'user_id,species_id,wish_type'});
        if(session?.user?.id!==uid)return;
        if(error){wishesSyncError=error.message;console.warn('Gastzoeklijsten overnemen mislukt:',error.message)}
        else{wishesSyncError='';localStorage.removeItem(wishKey(null))}
    }else wishesSyncError='';
    wishes=merged;wishOwner=uid;saveWishes(uid);render();
}
async function toggleWish(type,id){
    id=String(id);
    if(!WISH_TYPES.includes(type)||!species.some(s=>String(s.id)===id))return;
    const token=type+':'+id;
    if(wishPending.has(token))return;
    wishPending.add(token);
    const uid=session?.user?.id||null;
    const before=cleanWishes(wishes);
    const selected=new Set(wishes[type]);
    const adding=!selected.has(id);
    if(adding)selected.add(id);else selected.delete(id);
    wishes={...wishes,[type]:[...selected]};
    saveWishes(uid);
    const previousScroll=window.scrollY;
    render();window.scrollTo(0,previousScroll);
    try{
        if(uid&&supabase){
            const query=adding
                ?supabase.from('discovery_wishes').upsert({user_id:uid,species_id:id,wish_type:type},{onConflict:'user_id,species_id,wish_type'})
                :supabase.from('discovery_wishes').delete().eq('user_id',uid).eq('species_id',id).eq('wish_type',type);
            const {error}=await query;
            if(error)throw error;
        }
    }catch(e){
        if((session?.user?.id||null)===uid){
            wishes=before;saveWishes(uid);
            notify('Zoeklijst aanpassen mislukt: '+e.message,'error');
        }
    }finally{wishPending.delete(token);const y=window.scrollY;render();window.scrollTo(0,y)}
}

let supabase=null,session=null,cloud=false,canEdit=true;

let savedConfig=JSON.parse(localStorage.getItem('vogelboek-config')||'null');
let hasDefault = DEFAULT_SUPABASE_URL.startsWith('https://') && DEFAULT_SUPABASE_KEY.length > 10;
let config = (savedConfig?.url && savedConfig?.key) ? savedConfig : (hasDefault ? {url:DEFAULT_SUPABASE_URL.trim(), key:DEFAULT_SUPABASE_KEY.trim()} : null);

const STORE='vogelboek-entries', META='vogelboek-meta', BANNER='vogelboek-banner-tot';
let recovery=false, showForgot=false, lastSyncError='', hasVideoCol=true, syncing=false, localUrls={}, photoCache={};
function saveLocal(){try{localStorage.setItem(STORE,JSON.stringify(entries))}catch(e){notify('Opslaan op dit apparaat mislukt: '+e.message,'error')}}
const getMeta=()=>{try{return JSON.parse(localStorage.getItem(META)||'{}')}catch{return {}}};
const setMeta=m=>{try{localStorage.setItem(META,JSON.stringify({...getMeta(),...m}))}catch{}};
function notify(t,typ='notice'){message=t;msgType=typ;render()}
const hasPh=e=>!!(e&&(e.photo||e.photoPath||e.localPhoto));
// ---- Filmpjes: beginbeeld als "foto" voor soorten met alleen een filmpje ----
let posterCache={}, posterState={}, posterBusy=false;
const hasMedia=e=>hasPh(e)||!!(e&&e.videoUrl);
const vsrc=id=>{const e=entries[id];return (e&&e.photo)||photoCache[id]||(!hasPh(e)&&posterCache[id])||''};
const vidBadge=()=>'<span class="vid-badge" aria-label="Filmpje" title="Filmpje">▶</span>';
function softRender(){if([...document.querySelectorAll('video')].some(v=>!v.paused&&!v.ended))return;render()}
function capturePoster(url){
    return new Promise((res,rej)=>{
        const v=document.createElement('video');
        v.crossOrigin='anonymous';v.muted=true;v.playsInline=true;v.preload='auto';
        let done=false;
        const end=()=>{try{v.removeAttribute('src');v.load()}catch{}};
        const fail=e=>{if(done)return;done=true;clearTimeout(t);end();rej(e||Error('geen beginbeeld'))};
        const t=setTimeout(()=>fail(Error('time-out')),20000);
        v.onerror=()=>fail(Error('filmpje laadt niet'));
        v.onloadeddata=()=>{try{v.currentTime=Math.min(0.1,(v.duration||0.2)/2)}catch(e){fail(e)}};
        v.onseeked=()=>{
            if(done)return;
            try{
                const w=v.videoWidth,h=v.videoHeight;if(!w||!h)throw Error('geen beeld');
                const r=Math.min(1,640/w),c=document.createElement('canvas');
                c.width=Math.round(w*r);c.height=Math.round(h*r);
                c.getContext('2d').drawImage(v,0,0,c.width,c.height);
                c.toBlob(b=>{if(done)return;if(!b)return fail(Error('beginbeeld maken mislukt'));done=true;clearTimeout(t);end();res(b)},'image/jpeg',0.8);
            }catch(e){fail(e)}
        };
        v.src=url;
    });
}
// Eén filmpje tegelijk, en het beginbeeld wordt bewaard zodat het filmpje niet telkens opnieuw hoeft te laden.
function queuePosters(){
    if(posterBusy)return;
    const id=Object.keys(entries).find(k=>{const e=entries[k];return e&&e.seen&&e.videoUrl&&!hasPh(e)&&!posterState[k+'|'+e.videoUrl]});
    if(!id)return;
    const url=entries[id].videoUrl;posterState[id+'|'+url]=1;posterBusy=true;
    (async()=>{
        try{
            const rec=await photoGet('poster:'+id).catch(()=>null);
            let blob=rec&&rec.url===url?rec.blob:null;
            if(!blob){blob=await capturePoster(url);photoPut('poster:'+id,{url,blob}).catch(()=>{})}
            if(posterCache[id])URL.revokeObjectURL(posterCache[id]);
            posterCache[id]=URL.createObjectURL(blob);
            softRender();
        }catch{ /* bv. geen toestemming van de video-host: de tegel toont dan zelf het eerste videobeeld */ }
        finally{posterBusy=false;setTimeout(queuePosters,60)}
    })();
}


// ---- Lokale fotoopslag (IndexedDB): groot genoeg voor honderden verkleinde foto's ----
const idb=()=>new Promise((res,rej)=>{const r=indexedDB.open('vogelboek',1);r.onupgradeneeded=()=>r.result.createObjectStore('photos');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
async function idbOp(mode,fn){const db=await idb();return new Promise((res,rej)=>{const tx=db.transaction('photos',mode);const rq=fn(tx.objectStore('photos'));tx.oncomplete=()=>res(rq&&rq.result);tx.onerror=()=>rej(tx.error);tx.onabort=()=>rej(tx.error)})}
const photoPut=(id,blob)=>idbOp('readwrite',s=>s.put(blob,id));
const photoGet=id=>idbOp('readonly',s=>s.get(id));
const photoDel=id=>idbOp('readwrite',s=>s.delete(id));
const clearLocalPhotos=()=>idbOp('readwrite',s=>s.clear()).catch(()=>{});
function setLocalUrl(id,blob){if(localUrls[id])URL.revokeObjectURL(localUrls[id]);localUrls[id]=URL.createObjectURL(blob);photoCache[id]=localUrls[id]}
async function loadLocalPhotos(){
    let any=false;
    for(const [id,e] of Object.entries(entries)){if(e.localPhoto&&!localUrls[id]){try{const b=await photoGet(id);if(b){setLocalUrl(id,b);any=true}}catch{}}}
    if(any)render();
}

// ---- Foto verkleinen vóór opslaan (scheelt veel ruimte) ----
async function compressImage(file,max=1600,q=0.8){
    let bmp;
    try{bmp=await createImageBitmap(file,{imageOrientation:'from-image'})}
    catch{bmp=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(Error('Deze foto kan niet worden gelezen. Probeer een jpg of png.'));i.src=URL.createObjectURL(file)})}
    const w=bmp.width||bmp.naturalWidth,h=bmp.height||bmp.naturalHeight,r=Math.min(1,max/Math.max(w,h));
    const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*r));c.height=Math.max(1,Math.round(h*r));
    const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(bmp,0,0,c.width,c.height);
    const blob=await new Promise(res=>c.toBlob(res,'image/jpeg',q));
    if(!blob)throw Error('Foto verkleinen mislukt.');
    return blob;
}

// ---- Video: alleen een link naar een bestand in je eigen GitHub; er wordt niets geüpload naar dit vogelboek ----
function normVideoUrl(raw){
    raw=String(raw||'').trim();if(!raw)return '';
    let u;try{u=new URL(raw)}catch{throw Error('Het filmpje-adres is geen geldige link.')}
    if(u.protocol!=='https:')throw Error('Gebruik een https-link naar je filmpje.');
    const h=u.hostname.toLowerCase();
    if(h==='github.com'){
        const m=u.pathname.match(/^\/([^/]+)\/([^/]+)\/(?:blob|raw)\/(.+)$/);
        if(!m)throw Error('Gebruik de link naar het videobestand in je GitHub-repository.');
        u=new URL('https://raw.githubusercontent.com/'+m[1]+'/'+m[2]+'/'+m[3]);
    }else if(!(h==='raw.githubusercontent.com'||h==='media.githubusercontent.com'||h.endsWith('.github.io'))){
        throw Error('Alleen links naar je eigen GitHub worden ondersteund (github.com, raw.githubusercontent.com of github.io).');
    }
    if(!/\.(mp4|webm|mov|m4v)$/i.test(u.pathname))throw Error('De link moet naar een videobestand wijzen (.mp4, .webm of .mov).');
    return u.href;
}
function videoHtml(e){
    if(!e||!e.videoUrl)return '';
    const u=esc(e.videoUrl);
    return `<video controls preload="metadata" playsinline src="${u}" style="display:block;width:100%;height:auto;max-height:380px;margin-top:10px;border-radius:12px;background:#000"></video><small class="muted">Speelt het filmpje niet af? <a href="${u}" target="_blank" rel="noopener">Open de link</a></small>`;
}
function videoHelp(){
    return `<details style="margin:-2px 0 14px"><summary class="muted" style="cursor:pointer">Hoe voeg ik een filmpje toe?</summary><ol class="muted" style="padding-left:18px;font-size:13px;line-height:1.5"><li>Maak een gratis GitHub-account en een repository (bijv. “vogelfilmpjes”). Zet onder <i>Settings → Pages</i> GitHub Pages aan.</li><li>Upload je filmpje (.mp4) in die repository. In de browser kan dat tot 25 MB per bestand; groter kan via Git, tot 100 MB.</li><li>Plak hierboven de link naar het bestand, bij voorkeur de Pages-link (https://jouwnaam.github.io/vogelfilmpjes/filmpje.mp4).</li></ol><p class="muted" style="font-size:12px">Bij een gratis GitHub-account is de repository openbaar: iedereen met de link kan het filmpje zien. Het filmpje telt niet mee in de opslag van dit vogelboek.</p></details>`;
}

// ---- Cloud (Supabase): optioneel, bovenop de lokale opslag ----
const bucket=()=>supabase.storage.from('bird-photos');
async function initCloud(){
    render();
    loadLocalPhotos();
    if(!config?.url||!config?.key)return;
    try{
        if(/type=recovery/.test(location.hash))recovery=true;
        const {createClient}=await import('https://esm.sh/@supabase/supabase-js@2');
        supabase=createClient(config.url,config.key);
        const {data:{session:s}}=await supabase.auth.getSession();
        session=s;
        wishOwner=session?.user?.id||null;
        wishes=readWishes(wishOwner);
        if(location.hash.includes('access_token=')){history.replaceState(null,'','#'+(recovery?'instellingen':'dashboard'));page=recovery?'instellingen':'dashboard'}
        supabase.auth.onAuthStateChange((_ev,s2)=>{
            if(_ev==='PASSWORD_RECOVERY'){recovery=true;page='instellingen'}
            const was=session?.user?.id;
            session=s2;
            const uid=s2?.user?.id||null;
            if(uid!==was){wishOwner=uid;wishes=readWishes(uid);wishesSyncError=''}
            if(uid&&uid!==was)setTimeout(()=>fetchCloud(),0);
            render();
        });
        if(session)await fetchCloud();
    }catch(e){message='Online opslag is nu niet bereikbaar; je gegevens blijven op dit apparaat. ('+e.message+')';msgType='error'}
    render();
}

async function fetchCloud(){
    if(!supabase||!session)return;
    const uid=session.user.id;
    try{
        const cols='species_id,seen_date,location,photo_path,is_proof_photo,created_at';
        const q=c=>supabase.from('observations').select(c).eq('user_id',uid);
        let res=await q(cols+',video_url');
        if(res.error&&/video_url/.test(res.error.message||'')){hasVideoCol=false;res=await q(cols)}
        if(res.error)throw res.error;
        const meta=getMeta();
        if(meta.owner&&meta.owner!==uid){entries={};photoCache={};localUrls={};await clearLocalPhotos()}
        const cloudMap={},heal=[];
        for(const d of res.data){
            let pp=d.photo_path||'';
            if(pp&&!pp.startsWith(uid+'/')){pp='';heal.push(d.species_id)}   // verwijst naar de map van iemand anders: nooit gebruiken
            cloudMap[d.species_id]={seen:true,date:d.seen_date||'',location:d.location||'',photoPath:pp,proofPhoto:!!d.is_proof_photo,videoUrl:d.video_url||'',own:uid,sync:true};
        }
        const merged={...cloudMap};
        for(const [id,e] of Object.entries(entries)){
            // Alleen wat bij dit account hoort, of wat anoniem op dit apparaat is ingevoerd, blijft. Al het andere (oude of andermans gegevens) wordt verwijderd.
            const mine=e.own===uid||(e.own==='anon'&&e.sync!==true);
            if(!mine){
                if(localUrls[id]){URL.revokeObjectURL(localUrls[id]);delete localUrls[id]}
                delete photoCache[id];
                await photoDel(id).catch(()=>{});
                continue;
            }
            if(e.sync===true){if(merged[id]&&e.localPhoto)merged[id].localPhoto=true;continue}
            merged[id]={...(cloudMap[id]||{}),...e,own:uid,sync:false};
        }
        entries=merged;cloud=true;
        setMeta({owner:uid});saveLocal();
        for(const k of Object.keys(photoCache))if(!localUrls[k])delete photoCache[k];
        await loadLocalPhotos();
        render();
        for(const id of heal)supabase.from('observations').update({photo_path:null}).eq('user_id',uid).eq('species_id',id).then(()=>{},()=>{});
        await syncPending();
        await loadWishes(uid);
    }catch(e){notify('Online ophalen mislukt: '+e.message+'. Je gegevens blijven op dit apparaat.','error')}
}

async function pushOne(id,retry=true){
    const e=entries[id];if(!e||!session||!supabase)return;
    const uid=session.user.id;
    let path=e.photoPath||null,oldPath=null,blob=null;
    if(path&&!path.startsWith(uid+'/'))path=null;
    if(e.pendingPhoto&&e.localPhoto)blob=await photoGet(id);
    else if(e.photo&&!path)blob=await (await fetch(e.photo)).blob();
    if(blob){
        oldPath=path;
        path=uid+'/'+id+'/'+crypto.randomUUID()+'.jpg';
        const up=await bucket().upload(path,blob,{contentType:blob.type||'image/jpeg'});
        if(up.error)throw up.error;
    }
    const row={user_id:uid,species_id:id,seen_date:e.date||null,location:e.location||null,photo_path:path,is_proof_photo:!!e.proofPhoto};
    if(hasVideoCol)row.video_url=e.videoUrl||null;
    const {error}=await supabase.from('observations').upsert(row,{onConflict:'user_id,species_id'});
    if(error){
        if(hasVideoCol&&/video_url/.test(error.message||'')&&retry){hasVideoCol=false;if(blob)await bucket().remove([path]).catch(()=>{});return pushOne(id,false)}
        if(blob)await bucket().remove([path]).catch(()=>{});
        throw error;
    }
    if(oldPath&&oldPath!==path)await bucket().remove([oldPath]).catch(()=>{});
    entries[id]={...entries[id],photoPath:path,sync:true,pendingPhoto:false};
    delete entries[id].photo;
    saveLocal();
}

async function syncPending(){
    if(!supabase||!session||syncing)return;
    syncing=true;lastSyncError='';
    try{for(const id of Object.keys(entries)){if(entries[id].sync!==true)await pushOne(id)}}
    catch(e){lastSyncError=e.message}
    finally{syncing=false}
    saveLocal();render();
}

// Altijd eerst lokaal opslaan; daarna (indien ingelogd) online bijwerken.
async function persist(id,obj,file){
    const old=entries[id]||{};
    const o={...old,...obj,seen:true};
    o.videoUrl=normVideoUrl(obj.videoUrl!==undefined?obj.videoUrl:old.videoUrl);
    if(file){
        if(!file.type.startsWith('image/'))throw Error('Kies een afbeeldingsbestand.');
        if(file.size>30*1024*1024)throw Error('Deze foto is erg groot (max. 30 MB). Kies een kleinere.');
        const blob=await compressImage(file);
        await photoPut(id,blob);setLocalUrl(id,blob);
        o.localPhoto=true;o.pendingPhoto=true;
    }
    o.own=session?session.user.id:'anon';o.sync=false;entries[id]=o;saveLocal();
    lastSyncError='';
    if(session&&supabase){try{await pushOne(id)}catch(e){lastSyncError=e.message}}
}

async function removeEntry(id){
    const e=entries[id];
    delete entries[id];
    if(localUrls[id]){URL.revokeObjectURL(localUrls[id]);delete localUrls[id]}
    delete photoCache[id];
    if(posterCache[id]){URL.revokeObjectURL(posterCache[id]);delete posterCache[id]}
    await photoDel('poster:'+id).catch(()=>{});
    await photoDel(id).catch(()=>{});
    saveLocal();
    if(session&&supabase){
        const {error}=await supabase.from('observations').delete().eq('species_id',id).eq('user_id',session.user.id);
        if(error)throw error;
        if(e?.photoPath)await bucket().remove([e.photoPath]).catch(()=>{});
    }
}

async function photoUrl(id){
    const e=entries[id];
    if(!e)return '';
    if(localUrls[id])return localUrls[id];
    if(e.photo)return e.photo;
    if(!e.photoPath||!supabase)return '';
    const {data,error}=await bucket().createSignedUrl(e.photoPath,3600);
    if(!error&&data?.signedUrl)return data.signedUrl;
    const pub=bucket().getPublicUrl(e.photoPath);
    return pub?.data?.publicUrl||'';
}
async function refreshPhoto(id){
    if(localUrls[id]){photoCache[id]=localUrls[id];return}
    delete photoCache[id];
    if(entries[id]?.photoPath)photoCache[id]=await photoUrl(id);
}
async function loadPhotos(){
    if(!supabase)return;
    const ps=Object.entries(entries).filter(([id,e])=>e.photoPath&&!Object.prototype.hasOwnProperty.call(photoCache,id));
    await Promise.all(ps.map(async([id])=>{photoCache[id]=await photoUrl(id)}));
    render();
}

async function doLogout(){
    const unsynced=Object.values(entries).filter(e=>e.sync!==true).length;
    const t='Uitloggen? Je gegevens blijven in je account staan; de kopie op dit apparaat wordt gewist.'+(unsynced?' Let op: '+unsynced+' waarneming(en) zijn nog niet online opgeslagen en gaan dan verloren.':'');
    if(!confirm(t))return;
    try{await supabase.auth.signOut()}catch{}
    session=null;cloud=false;recovery=false;entries={};photoCache={};for(const k of Object.keys(posterCache))URL.revokeObjectURL(posterCache[k]);posterCache={};posterState={};
    wishOwner=null;wishes=readWishes(null);wishesSyncError='';
    for(const k of Object.keys(localUrls)){URL.revokeObjectURL(localUrls[k]);delete localUrls[k]}
    await clearLocalPhotos();setMeta({owner:null});saveLocal();render();
}

function accountBanner(){
    if(session||!config||page==='instellingen')return '';
    if(Date.now()<Number(localStorage.getItem(BANNER)||0))return '';
    return `<div class="notice"><span><b>Je voortgang staat alleen in deze browser.</b> Maak een account aan om je vogels en foto's veilig op te slaan en op al je apparaten te gebruiken.</span> <button class="button" data-page="instellingen">Account aanmaken</button> <button class="link" id="bannerdismiss" aria-label="Sluit melding">×</button></div>`;
}
function showStorage(){
    const el=$('#storageinfo');if(!el||!navigator.storage?.estimate)return;
    const fmt=b=>b>=1e9?(b/1e9).toFixed(1)+' GB':(b/1e6).toFixed(1)+' MB';
    navigator.storage.estimate().then(x=>{if(x&&x.quota)el.textContent='Opslag op dit apparaat: '+fmt(x.usage||0)+' gebruikt van circa '+fmt(x.quota)+' beschikbaar.'}).catch(()=>{});
}

function birdSticker(s, size=52, cls=''){
    const matches=stickerCandidates(s.scientific,s.name);
    if(!matches.length)return groupIcon(s.group,size);
    const urls=matches.map(x=>x.url);
    // Elke afbeelding probeert achtereenvolgens het exacte indexpad via
    // jsDelivr en via GitHub. Bij ondersoorten wordt eerst het vormbestand
    // geprobeerd. Geen onjuiste lookalike-stickers.
    const alt=`AI-sticker van ${s.name}`;
    return `<img class="bird-sticker ${cls}" src="${esc(urls[0])}" data-sticker-urls="${esc(JSON.stringify(urls))}" data-sticker-index="0" data-sticker-name="${esc(s.name)}" alt="${esc(alt)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">`+
      `<span class="sticker-fallback" style="display:none;align-items:center;justify-content:center">${groupIcon(s.group,size)}</span>`;
}

function stickerBadge(s, size=54, extra=''){
    return `<div class="sticker-badge ${extra}">${birdSticker(s,size,'badge-img')}</div>`;
}
function cardStickerOverlay(s, size=68){
    return `<div class="card-sticker-overlay">${birdSticker(s,size,'card-sticker-img')}</div>`;
}

function countSeen(){return Object.keys(entries).filter(k=>entries[k]?.seen).length}
function countPhoto(){return Object.values(entries).filter(x=>x.seen&&hasMedia(x)).length}

const iconHome = `<span class="nav-image-icon nav-home-icon" aria-hidden="true"></span>`;
const iconBird = `<span class="nav-image-icon nav-bird-icon" aria-hidden="true"></span>`;
const iconCam = `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M8.35 3.75h7.3l1.45 2.1H20a2.75 2.75 0 0 1 2.75 2.75v9.1A2.75 2.75 0 0 1 20 20.45H4A2.75 2.75 0 0 1 1.25 17.7V8.6A2.75 2.75 0 0 1 4 5.85h2.9l1.45-2.1ZM12 8.1a5.15 5.15 0 1 0 0 10.3 5.15 5.15 0 0 0 0-10.3Zm0 2.15a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z" clip-rule="evenodd"/></svg>`;
const iconSearch = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.4"/><path d="m15.3 15.3 5.1 5.1"/></svg>`;
const iconChart = `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="10" width="4" height="11" rx="1"/><rect x="10" y="3" width="4" height="18" rx="1"/><rect x="17" y="14" width="4" height="7" rx="1"/></svg>`;
const iconGear = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`;

const tabs=[
  ['dashboard',iconHome,'Overzicht'],
  ['vogels',iconBird,'Alle vogels'],
  ['fotos',iconCam,"Mijn foto's"],
  ['ontdekken',iconSearch,'Ontdekken'],
  ['statistieken',iconChart,'Statistieken']
];

function nav(){return tabs.map(([k,icon,title])=>`<button data-page="${k}" class="${k===page?'active':''}" style="display:flex;align-items:center;gap:12px"><span style="display:inline-flex;width:20px;justify-content:center;align-items:center">${icon}</span><span>${title}</span></button>`).join('')}
function header(title,sub){return `<div class="top"><div><div class="eyebrow">Mijn vogelboek</div><h1>${title}</h1>${sub?`<div class="muted">${sub}</div>`:''}</div></div>`}
function stat(label,value){return `<div class="stat"><span>${label}</span><b>${value}</b></div>`}

function dashboard(){
    const seen=countSeen(),photos=countPhoto();
    const recent=species.filter(s=>entries[s.id]?.seen).slice(-5);
    const seeWishes=activeWishlist('see'),photoWishes=activeWishlist('photo');
    // Zijn beide zoeklijsten leeg? Dan blijft alleen de vertrouwde roze knop over.
    const previews=(seeWishes.length?wishPreview('Nog graag zien',seeWishes):'')+
                   (photoWishes.length?wishPreview('Mooi fotograferen',photoWishes):'');

    return `<div class="top"><div><div class="eyebrow">Mijn vogelboek</div><h1>Welkom in je vogelboek</h1><div class="muted">Overzicht van al je waarnemingen en foto's.</div></div></div>
${collagePanelHtml(species,entries)}
<div class="stats">${stat('Soorten gezien',seen)}${stat("Met eigen foto",photos)}${stat('Nog zonder foto',seen-photos)}</div>
<div class="layout"><section class="panel"><div class="panel-header"><h2>Jouw waarnemingen</h2><button class="link" data-page="vogels">Alle vogels →</button></div>${recent.length?recent.map(s=>rowitem(s)).join(''):'<div class="empty">Nog geen waarnemingen.</div>'}</section><section class="panel"><h2>Op zoek naar...</h2>${previews}<button class="button wishlist-dashboard-link" data-page="ontdekken">Ga naar ontdekken</button></section></div>`;
}

function wishPreview(label, birds){
    return `<div class="wish-preview"><div class="wish-preview-head"><strong>${esc(label)}</strong><span class="pill">${birds.length}</span></div><ul class="wish-preview-list">${birds.slice(0,4).map(s=>`<li><button class="wish-preview-link" data-edit="${esc(s.id)}">${esc(s.name)}</button></li>`).join('')}</ul>${birds.length>4?`<small class="muted">en nog ${birds.length-4} andere</small>`:''}</div>`;
}
function rowitem(s, blur=false){
    let e=entries[s.id],src=vsrc(s.id);
    let hwText = e?.date || e?.location ? `<br><span class="handwritten">${esc(e.date||'')} ${e.date&&e.location?',':''} ${esc(e.location||'')}</span>` : '';
    let thumb = src
        ? `<img class="thumb ${blur?'wazig':''}" src="${esc(src)}" alt="${esc(s.name)}">`
        : `<div class="thumb ${blur?'wazig':''}" style="display:flex;align-items:center;justify-content:center;overflow:hidden">${birdSticker(s,28)}</div>`;
    return `<div class="rowitem">${thumb}<div><b>${esc(s.name)}</b><br><span style="font-size:11px">${esc(s.group)} · ${esc(s.rarity)}</span>${hwText}</div><button class="link" data-edit="${esc(s.id)}">${canEdit?'Bewerk →':'Bekijk →'}</button></div>`;
}

function card(s){
    const e=entries[s.id],src=vsrc(s.id),isVid=!!(src&&e?.videoUrl&&!hasPh(e));
    const bottomBtns = canEdit
        ? `<div class="bird-bottom"><button data-toggle="${esc(s.id)}">${e?.seen?'✓ Gezien':'＋ Gezien'}</button><button data-edit="${esc(s.id)}">Details →</button></div>`
        : `<div class="bird-bottom"><button data-edit="${esc(s.id)}" style="width:100%">Bekijk details →</button></div>`;

    let topVisual = src
        ? `<img src="${esc(src)}" alt="Eigen foto van ${esc(s.name)}" loading="lazy">`
        : `<div class="sticker-stage">${birdSticker(s,82,'hero-sticker')}</div>`;

    return `<div data-species-card="${esc(s.id)}" class="bird-card ${src?'with-photo-sticker':''}"><div class="bird-top ${src?'has-own-photo':'has-sticker'}">${topVisual}${isVid?vidBadge():''}<div class="flag">${e?.seen?'✓ Gezien':'○ Niet gezien'}</div></div><div class="bird-info ${src?'bird-info-with-card-sticker':''}"><b>${esc(s.name)}</b><small>${esc(s.scientific)}</small><div class="counter" style="margin-top:8px">${esc(s.group)} · ${esc(s.rarity)} </div></div>${src?cardStickerOverlay(s,68):''}${bottomBtns}</div>`;
}

function stampCard(s){const e=entries[s.id],src=vsrc(s.id),vid=!!(e&&e.videoUrl&&!hasPh(e));
    const media=src?`<img src="${esc(src)}" alt="${esc(s.name)}">`:(vid?`<video src="${esc(e.videoUrl)}#t=0.1" preload="metadata" muted playsinline></video>`:`<img src="" alt="${esc(s.name)}">`);
    return `<div class="stamp-wrapper" data-edit="${esc(s.id)}"><div class="stamp-card">${media}${vid?vidBadge():''}${stickerBadge(s,44,'stamp-badge')}<div class="stamp-name">${esc(s.name)}</div></div></div>`}

function vogels(){
    let groups=[...new Set(species.map(s=>s.group))].sort();
    let arr=species.filter(s=>
        (s.name+' '+s.scientific).toLowerCase().includes(term.toLowerCase()) &&
        (group==='Alle groepen'||s.group===group) &&
        (rarity==='Alle zeldzaamheden'||s.rarity===rarity) &&
        (filter==='alle'||(filter==='gezien'&&entries[s.id]?.seen)||(filter==='ongezien'&&!entries[s.id]?.seen)||(filter==='zonderfoto'&&entries[s.id]?.seen&&!hasMedia(entries[s.id])))
    );

    arr = [...arr].sort((a,b)=>{
        const seenA = entries[a.id]?.seen ? 1 : 0;
        const seenB = entries[b.id]?.seen ? 1 : 0;
        if(sortBy==='gezien-eerst' && seenA!==seenB) return seenB - seenA;
        if(sortBy==='ongezien-eerst' && seenA!==seenB) return seenA - seenB;
        if(sortBy==='naam-az') return a.name.localeCompare(b.name,'nl');
        return a.idx - b.idx;
    });

    return `${header('Alle vogels','Zoek, sorteer en bouw je persoonlijke levenslijst op.')}<div class="toolbar" style="margin-bottom:18px"><div class="filterbar"><input class="input search" id="search" placeholder="🔎 Zoek Nederlandse of Latijnse naam" value="${esc(term)}"><select class="select" id="group"><option>Alle groepen</option>${groups.map(g=>`<option ${group===g?'selected':''}>${esc(g)}</option>`).join('')}</select><select class="select" id="rarity"><option>Alle zeldzaamheden</option>${rarityOrder.map(r=>`<option ${rarity===r?'selected':''}>${esc(r)}</option>`).join('')}</select><select class="select" id="filter"><option value="alle" ${filter==='alle'?'selected':''}>Filter: Alle soorten</option><option value="gezien" ${filter==='gezien'?'selected':''}>Alleen gezien</option><option value="ongezien" ${filter==='ongezien'?'selected':''}>Alleen niet gezien</option><option value="zonderfoto" ${filter==='zonderfoto'?'selected':''}>Foto ontbreekt</option></select><select class="select" id="sort"><option value="standaard" ${sortBy==='standaard'?'selected':''}>Sorteer: Taxonomisch</option><option value="gezien-eerst" ${sortBy==='gezien-eerst'?'selected':''}>Sorteer: Gezien eerst</option><option value="ongezien-eerst" ${sortBy==='ongezien-eerst'?'selected':''}>Sorteer: Niet gezien eerst</option><option value="naam-az" ${sortBy==='naam-az'?'selected':''}>Sorteer: Naam (A–Z)</option></select></div><span class="counter">${arr.length} van ${species.length} soorten <small class="muted" style="display:block;font-size:11px;text-align:right">Bron: Dutch Avifauna (CSNA)</small></span></div><div class="birds">${arr.map(card).join('')}</div><div class="sticker-credit">Stickers: <a href="https://github.com/alchaincyf/huashu-bird-sticker" target="_blank" rel="noopener noreferrer">huashu-bird-sticker</a> / <a href="https://birdalbum.com/" target="_blank" rel="noopener noreferrer">Bird Album</a> · CC BY 4.0 · AI-illustraties, geen foto's.</div>${arr.length?'':'<div class="empty">Geen soorten gevonden voor deze filters.</div>'}`;
}

function featuredPhoto(s){
    const e=entries[s.id]||{}, src=vsrc(s.id);
    const meta=[s.group,e.date,e.location].filter(Boolean).map(esc).join(' <span aria-hidden="true">·</span> ');
    return `<button type="button" class="photo-feature" data-edit="${esc(s.id)}" aria-label="Bekijk ${esc(s.name)}"><img src="${esc(src)}" alt="Eigen foto van ${esc(s.name)}" loading="lazy"><span class="photo-feature-shade"></span><span class="photo-feature-label"><span class="photo-feature-kicker">UIT MIJN FOTOALBUM</span><strong>${esc(s.name)}</strong><span>${meta}</span></span>${stickerBadge(s,55,'photo-feature-sticker')}</button>`;
}

function fotos(){
    const hasPhoto=s=>entries[s.id]?.seen&&hasMedia(entries[s.id]);
    const vids=species.filter(s=>entries[s.id]?.seen&&entries[s.id]?.videoUrl);
    const videoTile=s=>{const e=entries[s.id];const meta=[e.date,e.location].filter(Boolean).map(esc).join(' · ');return `<div class="video-tile"><video controls preload="metadata" playsinline src="${esc(e.videoUrl)}#t=0.1"${posterCache[s.id]?` poster="${esc(posterCache[s.id])}"`:''}></video><div class="vt-info"><div><b>${esc(s.name)}</b><small>${esc(s.scientific)}${meta?' · '+meta:''}</small></div><button class="link" data-edit="${esc(s.id)}">Bewerk →</button></div></div>`};
    const allPhotos=species.filter(hasPhoto);
    const mooi=allPhotos.filter(s=>!entries[s.id]?.proofPhoto);
    const bewijs=allPhotos.filter(s=>entries[s.id]?.proofPhoto);
    const missing=species.filter(s=>entries[s.id]?.seen&&!hasPhoto(s));
    
    return `<div class="photo-page">${header("Mijn foto's","Jouw zelfgemaakt foto's")}
      ${mooi.length?`<section class="photo-album" aria-label="Mijn mooiste vogelfoto's">
        <div class="photo-gallery">${mooi.map(stampCard).join('')}</div>
      </section>`:'<div class="empty">Nog geen foto’s toegevoegd.</div>'}
      ${bewijs.length?`<section class="proof-photo-section"><div class="photo-section-title"><div><div class="photo-overline">VASTGELEGD IN HET VELD</div><h2>Bewijsfoto's <span class="proof-photo-count">${bewijs.length}</span></h2></div></div><p class="muted photo-section-intro">Waarnemingen met een foto als bewijs, los van je fotoalbum.</p><div class="proof-photo-grid">${bewijs.map(stampCard).join('')}</div></section>`:''}
      ${vids.length?`<section class="video-section"><div class="photo-section-title"><div><div class="photo-overline">IN BEWEGING</div><h2>Mijn filmpjes <span class="proof-photo-count">${vids.length}</span></h2></div></div><p class="muted photo-section-intro">Filmpjes die je via je eigen GitHub hebt toegevoegd.</p><div class="video-grid">${vids.map(videoTile).join('')}</div></section>`:''}
      <section class="photo-missing-section"><div class="photo-section-title"><div><div class="photo-overline">NOG OP DE FOTO TE ZETTEN</div><h2>Gezien, maar nog geen foto</h2></div><span class="photo-section-number">${missing.length}</span></div>${missing.length?`<div class="photo-missing-list">${missing.map(s=>rowitem(s)).join('')}</div>`:'<p class="muted">Je hebt van alle geziene soorten al een foto.</p>'}</section>
    </div>`;
}

// Suggesties worden pas zichtbaar wanneer je iets typt: geen honderden extra knoppen.
function searchWishCandidates(type){
    const q=wishSearch[type].trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('nl');
    if(!q)return [];
    const added=new Set(wishes[type]||[]);
    return species.filter(s=>{
        if(added.has(String(s.id)))return false;
        if(type==='see'&&entries[s.id]?.seen)return false;
        if(type==='photo'&&!needsGoodPhoto(s))return false;
        return (s.name+' '+s.scientific).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('nl').includes(q);
    }).sort((a,b)=>a.name.localeCompare(b.name,'nl'));
}
function wishSearchResults(type){
    const q=wishSearch[type].trim();
    if(!q)return '';
    const matches=searchWishCandidates(type);
    if(!matches.length)return `<p class="wish-search-empty">Geen passende vogels gevonden.</p>`;
    return `<div class="wish-search-suggestions" role="group" aria-label="Zoekresultaten">
      ${matches.slice(0,8).map(s=>`<button type="button" class="wish-search-option" data-wish-type="${type}" data-wish-id="${esc(s.id)}" aria-label="${esc(s.name)} toevoegen aan zoeklijst"><span><b>${esc(s.name)}</b><small>${esc(s.scientific)}</small></span><span class="wish-search-add" aria-hidden="true">＋</span></button>`).join('')}
    </div>${matches.length>8?`<p class="wish-search-hint">${matches.length} resultaten. Typ meer letters om gerichter te zoeken.</p>`:''}`;
}
function wishPanel(type,title,birds){
    return `<section class="panel wish-panel" aria-label="${esc(title)}">
      <div class="panel-header"><h2>${esc(title)}</h2>${birds.length?`<span class="pill">${birds.length}</span>`:''}</div>
      ${birds.length?`<div class="wish-selected-list">${birds.map(s=>`<div class="wish-selected-row"><button type="button" class="wish-selected-name" data-edit="${esc(s.id)}" title="Bekijk details">${esc(s.name)}</button><button type="button" class="wish-remove" data-wish-type="${type}" data-wish-id="${esc(s.id)}" aria-label="${esc(s.name)} van zoeklijst verwijderen" title="Verwijderen">×</button></div>`).join('')}</div>`:''}
      <label class="wish-search-label" for="wish-search-${type}">Zoek een vogel om toe te voegen</label>
      <input id="wish-search-${type}" class="input wish-search-input" type="search" data-wish-search="${type}" placeholder="Zoek op naam..." autocomplete="off" value="${esc(wishSearch[type])}">
      <div class="wish-search-results" data-wish-results="${type}" aria-live="polite">${wishSearchResults(type)}</div>
    </section>`;
}
function ontdekken(){
    // Alle soorten blijven zichtbaar in de twee gewone kolommen (geen slice(0,15)).
    const missing=species.filter(needsGoodPhoto);
    const unseen=species.filter(s=>!entries[s.id]?.seen);
    return `${header('Ontdekken','Stel je eigen zoeklijsten samen.')}
      ${wishesSyncError?`<p class="notice error">Je zoeklijsten konden niet online worden gesynchroniseerd. De lokale kopie blijft op dit apparaat bewaard. Controleer of de aanvullende SQL is uitgevoerd.</p>`:''}
      <div class="grid2 wishlists" style="align-items:start">
        ${wishPanel('see','Wil ik nog zien',activeWishlist('see'))}
        ${wishPanel('photo','Mooi op de foto zetten',activeWishlist('photo'))}
      </div>
      <div class="grid2 discovery-candidates" style="align-items:start">
        <section class="panel"><div class="panel-header"><h2>Wel gezien, nog geen foto</h2><span class="pill">${missing.length}</span></div>
        ${missing.length?missing.map(s=>rowitem(s)).join(''):'<p class="muted">Je hebt van alle geziene vogels al een foto of filmpje.</p>'}</section>
        <section class="panel"><div class="panel-header"><h2>Nog te ontdekken</h2><span class="pill">${unseen.length}</span></div>
        ${unseen.length?unseen.map(s=>rowitem(s)).join(''):'<p class="muted">Je hebt alle soorten al gezien!</p>'}</section>
      </div>`;
}

function progressBar(n,total){
    const pct=total?Math.max(0,Math.min(100,100*n/total)):0;
    return `<div class="track" role="progressbar" aria-valuenow="${n}" aria-valuemin="0" aria-valuemax="${total}" aria-label="${n} van ${total} soorten"><div class="chart-fill" style="--target-width:${pct.toFixed(3)}%"></div></div>`;
}
function stats(){
    const seen=species.filter(s=>entries[s.id]?.seen),total=species.length;
    const rarities=rarityOrder.map(r=>({r,n:seen.filter(s=>s.rarity===r).length,total:species.filter(s=>s.rarity===r).length,birds:species.filter(s=>s.rarity===r)}));
    const groups=[...new Set(species.map(s=>s.group))].map(g=>({g,n:seen.filter(s=>s.group===g).length,total:species.filter(s=>s.group===g).length,birds:species.filter(s=>s.group===g)})).sort((a,b)=>b.n-a.n);
    return `${header('Statistieken','Jouw vogels in cijfers')}
<div class="stats">${stat('Levenslijst',seen.length)}${stat('Voortgang catalogus',total?Math.round(100*seen.length/total)+'%':'0%')}${stat('Foto’s',countPhoto())}</div>
<section class="panel stats-panel"><h2>Zeldzaamheid</h2>
${rarities.map(x=>`<details class="group-details"><summary class="group-summary"><span class="group-chevron" aria-hidden="true">⌄</span><span class="group-label">${esc(x.r)}</span>${progressBar(x.n,x.total)}<span class="group-count">${x.n}/${x.total}</span></summary><div class="group-species">${x.birds.map(s=>`<button type="button" class="group-species-row" data-edit="${esc(s.id)}"><span class="group-species-status ${entries[s.id]?.seen?'is-seen':''}" aria-label="${entries[s.id]?.seen?'Gezien':'Niet gezien'}">${entries[s.id]?.seen?'✓':'○'}</span><span class="group-species-names"><strong>${esc(s.name)}</strong><small>${esc(s.scientific)}</small></span><span class="group-species-arrow" aria-hidden="true">›</span></button>`).join('')}</div></details>`).join('')}</section>
<section class="panel stats-panel"><div class="stats-group-heading"><h2>Vogelgroepen</h2></div>
${groups.map(x=>`<details class="group-details"><summary class="group-summary"><span class="group-chevron" aria-hidden="true">⌄</span><span class="group-label">${esc(x.g)}</span>${progressBar(x.n,x.total)}<span class="group-count">${x.n}/${x.total}</span></summary><div class="group-species">${x.birds.map(s=>`<button type="button" class="group-species-row" data-edit="${esc(s.id)}"><span class="group-species-status ${entries[s.id]?.seen?'is-seen':''}" aria-label="${entries[s.id]?.seen?'Gezien':'Niet gezien'}">${entries[s.id]?.seen?'✓':'○'}</span><span class="group-species-names"><strong>${esc(s.name)}</strong><small>${esc(s.scientific)}</small></span><span class="group-species-arrow" aria-hidden="true">›</span></button>`).join('')}</div></details>`).join('')}</section>`;
}

function activateStatBars(){
    const bars=[...document.querySelectorAll('.chart-fill')];
    if(!bars.length)return;
    if(!('IntersectionObserver' in window)||window.matchMedia('(prefers-reduced-motion: reduce)').matches){bars.forEach(el=>el.classList.add('is-visible'));return;}
    const observer=new IntersectionObserver(items=>{for(const item of items){if(item.isIntersecting){item.target.classList.add('is-visible');observer.unobserve(item.target);}}},{threshold:.12,rootMargin:'0px 0px -25px 0px'});
    bars.forEach(el=>observer.observe(el));
}

function settings(){
    const unsynced=Object.values(entries).filter(e=>e.sync!==true).length;
    let acct;
    if(session&&recovery){
        acct=`<p class="sectionlead">Kies een nieuw wachtwoord voor <b>${esc(session.user.email)}</b>.</p><form id="newpassform"><label class="formfield">Nieuw wachtwoord <small>minimaal 8 tekens</small><input type="password" class="input" name="password" minlength="8" required autocomplete="new-password"></label><label class="formfield">Herhaal nieuw wachtwoord<input type="password" class="input" name="password2" minlength="8" required autocomplete="new-password"></label><button class="button" type="submit">Wachtwoord opslaan</button></form>`;
    }else if(session){
        acct=`<p>Ingelogd als <b>${esc(session.user.email)}</b>. Je waarnemingen en foto's worden op dit apparaat én in je account bewaard.</p>${unsynced?`<p class="sectionlead">${unsynced} waarneming(en) wachten nog op online opslag.</p><button class="button" id="syncnow">Nu synchroniseren</button> `:'<p class="sectionlead">Alles is online opgeslagen.</p>'}<button class="button alt" id="logout">Uitloggen</button>`;
    }else if(!config){
        acct=`<p class="sectionlead">Online accounts zijn niet beschikbaar. Je voortgang staat alleen in deze browser.</p>`;
    }else if(showForgot){
        acct=`<p class="sectionlead">Vul je e-mailadres in. Je krijgt een e-mail met een link om een nieuw wachtwoord te kiezen.</p><form id="forgotform"><label class="formfield">E-mailadres<input type="email" class="input" name="email" required></label><button class="button" type="submit">Stuur herstelmail</button> <button class="button alt" type="button" id="forgotcancel">Annuleren</button></form>`;
    }else{
        acct=`<p class="sectionlead">Je voortgang staat nu alleen in deze browser. Maak een gratis account aan om hem veilig online op te slaan en op meerdere apparaten te gebruiken. Wat je al hebt afgevinkt, wordt meegenomen.</p>
<form id="signupform"><label class="formfield">E-mailadres<input type="email" class="input" name="email" required></label><label class="formfield">Wachtwoord <small>minimaal 8 tekens</small><input type="password" class="input" name="password" minlength="8" required autocomplete="new-password"></label><button class="button" type="submit">Account aanmaken</button></form>
<h3 style="margin:24px 0 6px">Al een account?</h3>
<form id="loginform"><label class="formfield">E-mailadres<input type="email" class="input" name="email" required></label><label class="formfield">Wachtwoord<input type="password" class="input" name="password" minlength="6" required autocomplete="current-password"></label><button class="button alt" value="login" name="action">Inloggen</button> <button class="link" type="button" id="forgot">Wachtwoord vergeten?</button></form>`;
    }
    return `${header('Instellingen','Account en back-up van je vogelboek.')}
<div class="layout"><section class="panel"><h2>${session?'Mijn account':'Account'}</h2>${acct}</section>
<section class="panel"><h2>Back-up van je gegevens</h2><p class="sectionlead">Download de waarnemingen als JSON-bestand.</p><button class="button alt" id="export">Download JSON-back-up</button><p class="muted" id="storageinfo" style="margin-top:14px;font-size:13px"></p></section></div>`}

function modalHtml(){
    if(!modal)return '';
    const s=species.find(x=>x.id===modal);
    if(!s)return '';
    const e=entries[s.id]||{}, src=e.photo||photoCache[s.id];
    const stickerPanel = `<div class="modal-sticker">${birdSticker(s,110)}<span>Illustratie (AI) · Huashu Bird Sticker </span></div>`;
    const hwText = e.date || e.location ? `<span class="handwritten" style="font-size:22px; margin-top:5px; padding-left:4px">${esc(e.date||'')} ${e.date&&e.location?',':''} ${esc(e.location||'')}</span>` : '';
    
    if(!canEdit){
        return `<div class="overlay" id="overlay"><div class="modal"><div class="modalhead"><div><div class="eyebrow">${esc(s.group)} · ${esc(s.rarity)}</div><h2 style="margin:5px 0">${esc(s.name)}</h2><i class="muted">${esc(s.scientific)}</i></div><button class="x" id="close">×</button></div>${stickerPanel}<div style="margin-top:20px">${src?`<img class="photo" style="height:auto;max-height:380px;margin-bottom:16px;border-radius:12px" src="${esc(src)}" alt="Eigen foto">`:''}<div class="grid2"><div class="stat" style="padding:14px"><span>Status</span><b style="font-size:18px">${e.seen?'✓ Gezien':'○ Nog niet gezien'}</b></div><div class="stat" style="padding:14px"><span>Notitie</span><br>${hwText||'<span class="muted" style="font-size:13px">—</span>'}</div></div></div></div></div>`;
    }
    return `<div class="overlay" id="overlay"><div class="modal"><div class="modalhead"><div><div class="eyebrow">${esc(s.group)} · ${esc(s.rarity)}</div><h2 style="margin:5px 0">${esc(s.name)}</h2><i class="muted">${esc(s.scientific)}</i></div><button class="x" id="close">×</button></div>${stickerPanel}<form id="obsform" style="margin-top:22px"><label class="formfield" style="display:flex;align-items:center;gap:10px;flex-direction:row;font-size:16px"><input type="checkbox" id="seen" name="seen" ${e.seen?'checked':''} style="width:19px;height:19px"> Deze soort heb ik gezien</label><div id="obsfields"><div class="grid2"><label class="formfield">Datum <small>optioneel</small><input class="input" type="date" name="date" value="${esc(e.date||'')}"></label><label class="formfield">Locatie <small>optioneel</small><input class="input" name="location" maxlength="240" placeholder="Bijv. Lauwersmeer" value="${esc(e.location||'')}"></label></div><label class="formfield">Mijn eigen foto <small>optioneel; wordt automatisch verkleind</small><input class="input" type="file" name="photo" accept="image/*"></label><label class="proof-photo-option"><input type="checkbox" name="proofPhoto" ${e.proofPhoto?'checked':''}><span><b>Dit is een bewijsfoto</b><small>Deze foto komt onderaan bij Mijn foto's, niet tussen mijn mooiste foto's.</small></span></label>${src?`<img class="photo" src="${esc(src)}" alt="Eigen foto">`:''}<label class="formfield">Filmpje <small>optioneel; link naar een video in je eigen GitHub</small><input class="input" type="url" name="videoUrl" placeholder="https://jouwnaam.github.io/vogelfilmpjes/filmpje.mp4" value="${esc(e.videoUrl||'')}"></label>${videoHelp()}${videoHtml(e)}</div><div style="display:flex;justify-content:space-between;gap:10px;margin-top:25px"><button type="button" class="button danger" id="delete" ${!e.seen?'disabled':''}>Verwijder waarneming</button><button type="submit" class="button" id="save">Opslaan</button></div></form></div></div>`;
}

function render(){const views={dashboard,vogels,fotos,ontdekken,statistieken:stats,instellingen:settings};$('#app').innerHTML=`<div class="shell"><aside class="sidebar"><a class="logo" href="./" aria-label="Terug naar de startpagina van Mijn Vogelboek">Mijn Vogelboek<small>Vogels verzamelen</small></a><div class="nav">${nav()}</div><div class="foot"><div class="account"><button class="button alt" data-page="instellingen" style="display:flex;align-items:center;justify-content:center;gap:9px;font-size:15px">${iconGear}<span>Instellingen</span></button></div><p>Een online dagboek voor vogels.</p></div></aside><main class="main">${message?`<div class="notice ${msgType}">${esc(message)} <button class="link" id="dismiss">×</button></div>`:''}${accountBanner()}${(views[page]||dashboard)()}</main><nav class="mobile-nav">${tabs.map(([k,ic,t])=>`<button data-page="${k}" class="${k===page?'active':''}"><span style="font-size:19px;display:flex;align-items:center;height:22px">${ic}</span>${t}</button>`).join('')}<button data-page="instellingen" class="${page==='instellingen'?'active':''}"><span style="font-size:19px;display:flex;align-items:center;height:22px">${iconGear}</span><span>Instellingen</span></button></nav></div>${modalHtml()}`;const f=$('#obsfields');if(f&&$('#seen'))f.style.opacity=$('#seen').checked?'1':'.45';if(supabase&&Object.values(entries).some(e=>e.photoPath)&&Object.entries(entries).some(([id,e])=>e.photoPath&&!Object.prototype.hasOwnProperty.call(photoCache,id)))loadPhotos();if(page==='dashboard')mountCollage({species,entries,stickerCandidates,onSelect:id=>{modal=id;render();}});if(page==='statistieken')activateStatBars();if(page==='instellingen')showStorage();queuePosters()}

window.addEventListener('hashchange',()=>{
    const newPage=getHashPage();
    if(newPage!==page || modal!==null){
        page=newPage;
        modal=null;
        render();
        window.scrollTo(0,0);
    }
});

document.addEventListener('click',async ev=>{let t=ev.target.closest('[data-page],[data-edit],[data-toggle],#close,#delete,#logout,#export,#dismiss');if(!t)return;if(t.dataset.page){const target=t.dataset.page;if(location.hash==='#'+target){page=target;modal=null;render();window.scrollTo(0,0)}else{location.hash=target}}else if(t.dataset.edit){modal=t.dataset.edit;render()}else if(t.dataset.toggle){const id=t.dataset.toggle;try{let wasSeen = entries[id]?.seen; if(wasSeen){await removeEntry(id)}else{await persist(id,{seen:true,date:'',location:''});}render();if(!wasSeen)celebrateSeen(id)}catch(e){notify(e.message,'error')}}else if(t.id==='close'){modal=null;render()}else if(t.id==='dismiss'){message='';render()}else if(t.id==='delete'){if(!confirm('Wil je deze waarneming verwijderen?'))return;try{await removeEntry(modal);modal=null;render()}catch(e){notify(e.message,'error')}}else if(t.id==='logout'){await doLogout()}else if(t.id==='export'){const payload=JSON.stringify({version:1,species,entries},null,2);const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([payload],{type:'application/json'}));a.download='mijn-vogelboek-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}});
document.addEventListener('click',ev=>{
    const target=ev.target.closest('button[data-wish-type][data-wish-id]');
    if(!target)return;
    ev.preventDefault();
    const type=target.dataset.wishType,id=target.dataset.wishId;
    // Na kiezen een leeg zoekveld, zodat een volgende soort eenvoudig is toe te voegen.
    if(WISH_TYPES.includes(type)&&!wishes[type].includes(String(id)))wishSearch[type]='';
    toggleWish(type,id);
});
document.addEventListener('input',e=>{
    if(e.target.id==='search'){
        let pos=e.target.selectionStart;term=e.target.value;render();const el=$('#search');el.focus();el.setSelectionRange(pos,pos);
    }else if(e.target.matches('input[data-wish-search]')){
        // Alleen de suggesties vervangen: inputfocus en cursorpositie blijven staan.
        const type=e.target.dataset.wishSearch;
        if(!WISH_TYPES.includes(type))return;
        wishSearch[type]=e.target.value;
        const results=document.querySelector(`[data-wish-results="${type}"]`);
        if(results)results.innerHTML=wishSearchResults(type);
    }
});
document.addEventListener('change',async e=>{if(e.target.id==='group'){group=e.target.value;render()}else if(e.target.id==='rarity'){rarity=e.target.value;render()}else if(e.target.id==='filter'){filter=e.target.value;render()}else if(e.target.id==='sort'){sortBy=e.target.value;render()}else if(e.target.id==='seen'){$('#obsfields').style.opacity=e.target.checked?'1':'.45'}});
document.addEventListener('submit',async ev=>{if(ev.target.id==='obsform'){ev.preventDefault();const f=ev.target;if(busy)return;busy=true;try{let justSeen = false; if(!f.elements.seen.checked){await removeEntry(modal)}else{const old=entries[modal]||{}; if(!old.seen) justSeen=true; await persist(modal,{...old,seen:true,date:f.elements.date.value,location:f.elements.location.value,proofPhoto:f.elements.proofPhoto.checked,videoUrl:f.elements.videoUrl.value},f.elements.photo.files[0]);await refreshPhoto(modal)}const savedSpeciesId=modal;modal=null;notify(lastSyncError?('Opgeslagen op dit apparaat. Online opslaan lukte niet: '+lastSyncError):(session?'Waarneming opgeslagen en gesynchroniseerd.':'Waarneming opgeslagen op dit apparaat.'),lastSyncError?'error':'success'); if(justSeen) celebrateSeen(savedSpeciesId);}catch(e){notify('Opslaan mislukt: '+e.message,'error')}finally{busy=false}}else if(ev.target.id==='loginform'){ev.preventDefault();const f=ev.target;const email=f.elements.email.value,password=f.elements.password.value;try{const result=await supabase.auth.signInWithPassword({email,password});if(result.error)throw result.error;notify('Je bent ingelogd.','success')}catch(e){notify(e.message,'error')}}});
initCloud();
// Stickers zijn decoratief: een netwerkfout mag het vogelboek nooit blokkeren.
loadStickerIndex().then(()=>{const r=stickerDiagnostics(species);console.info('Stickerkandidaten:',r.candidates,'/',r.total,'; zonder match:',r.unresolved.length);render();}).catch(err=>console.warn('Stickerindex niet beschikbaar:',err));

window.addEventListener('vogelboek-stickers-updated', () => render());

// Vervang een mislukte sticker-URL door de volgende geldige kandidaat.
// Voorkomt dat een CDN-storing eerder werkende vogels laat verdwijnen.
document.addEventListener('error', event => {
  const img=event.target;
  if(!(img instanceof HTMLImageElement)||!img.dataset.stickerUrls)return;
  let urls;
  try{urls=JSON.parse(img.dataset.stickerUrls)}catch{return;}
  const next=Number(img.dataset.stickerIndex||0)+1;
  if(next<urls.length){img.dataset.stickerIndex=String(next);img.src=urls[next];return;}
  console.warn('Geen bereikbaar exact stickerbestand voor:',img.dataset.stickerName);
  img.style.display='none';
  if(img.nextElementSibling)img.nextElementSibling.style.display='flex';
},true);

// Diagnostiek kan zonder eigen waarnemingen/foto's worden gedownload.
window.vogelboekStickerRapport=()=>{
  const report=stickerDiagnostics(species);
  const body=JSON.stringify(report,null,2);
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([body],{type:'application/json'}));
  a.download='vogelboek-stickercontrole.json';a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),3000);
  return report;
};

document.addEventListener('click',async ev=>{
    const t=ev.target.closest('#bannerdismiss,#syncnow');if(!t)return;
    if(t.id==='bannerdismiss'){try{localStorage.setItem(BANNER,String(Date.now()+7*864e5))}catch{}render()}
    else{await syncPending();notify(lastSyncError?'Synchroniseren mislukt: '+lastSyncError:'Alles is online opgeslagen.',lastSyncError?'error':'success')}
});
document.addEventListener('submit',async ev=>{
    if(ev.target.id!=='signupform')return;
    ev.preventDefault();
    if(!supabase){notify('Online verbinding is nu niet beschikbaar.','error');return}
    const f=ev.target;
    try{
        const r=await supabase.auth.signUp({email:f.elements.email.value,password:f.elements.password.value,options:{emailRedirectTo:location.origin+location.pathname}});
        if(r.error)throw r.error;
        notify(r.data.session?'Account aangemaakt. Je voortgang wordt nu ook online opgeslagen.':'Account aangemaakt. Bevestig je e-mailadres via de mail die je krijgt en log daarna in.','success');
    }catch(e){notify(e.message,'error')}
});

document.addEventListener('click',ev=>{
    const t=ev.target.closest('#forgot,#forgotcancel');if(!t)return;
    showForgot=t.id==='forgot';render();
});
document.addEventListener('submit',async ev=>{
    const id=ev.target.id;
    if(id!=='forgotform'&&id!=='newpassform')return;
    ev.preventDefault();
    if(!supabase){notify('Online verbinding is nu niet beschikbaar.','error');return}
    const f=ev.target;
    try{
        if(id==='forgotform'){
            const r=await supabase.auth.resetPasswordForEmail(f.elements.email.value.trim(),{redirectTo:location.origin+location.pathname});
            if(r.error)throw r.error;
            showForgot=false;
            notify('Als dit e-mailadres bij een account hoort, is er een e-mail met een herstellink verstuurd. Kijk ook in je spam.','success');
        }else{
            const p=f.elements.password.value;
            if(p!==f.elements.password2.value)throw Error('De twee wachtwoorden zijn niet hetzelfde.');
            const r=await supabase.auth.updateUser({password:p});
            if(r.error)throw r.error;
            recovery=false;
            notify('Je wachtwoord is gewijzigd. Je bent ingelogd.','success');
        }
    }catch(e){notify(e.message,'error')}
});
