import {HEALTH_ALERTS, HEALTH_SOURCES} from './health.mjs';
import {BASE_EXTRAS, INDIA_FEEDS} from './india-feeds.mjs';

export const DATA_VERSION = '1.3.0';

export const SOURCES = {
  ...HEALTH_SOURCES,
  icar: ['ICAR (2013), Nutrient Requirements of Cattle and Buffalo, tables 9–13 and 21, 24–25', 'https://www.scribd.com/document/971490172/ICAR-2013-Buk-Final-Copy-Cattle-Buffaloes'],
  manage: ['MANAGE, Practical Dairy Animal Nutrition (ICAR ration tables)', 'https://www.manage.gov.in/publications/eBooks/Practical%20Dairy%20Animal%20Nutrition.pdf#page=48'],
  dry: ['Agriculture Skill Council of India, Dairy Farmer Entrepreneur, table 4.5.1', 'https://scpwd.in/pdf/PH_English_Dairy%20Farmer%20Entrepreneur.pdf#page=119'],
  nddb: ['NDDB, Nutritive Value of Commonly Available Feeds and Fodders in India', 'https://www.nddb.coop/sites/default/files/pdfs/Animal-Nutrition-booklet.pdf'],
  ndf: ['Merck Veterinary Manual, Nutrition and Disease in Dairy Cattle', 'https://www.merckvetmanual.com/management-and-nutrition/nutrition-dairy-cattle/nutrition-and-disease-in-dairy-cattle'],
  gossypol: ['Merck Veterinary Manual, Gossypol Poisoning', 'https://www.merckvetmanual.com/toxicology/gossypol-poisoning/gossypol-poisoning-in-animals'],
  cyanide: ['Merck Veterinary Manual, Cyanide Poisoning', 'https://www.merckvetmanual.com/toxicology/cyanide-poisoning/cyanide-poisoning-in-animals'],
  nitrate: ['MSD Veterinary Manual, Nitrate and Nitrite Poisoning', 'https://www.msdvetmanual.com/toxicology/nitrate-and-nitrite-poisoning/nitrate-and-nitrite-poisoning-in-animals'],
  aflatoxin: ['Merck Veterinary Manual, Aflatoxicosis', 'https://www.merckvetmanual.com/toxicology/mycotoxicoses/aflatoxicosis-in-animals'],
  bloat: ['Merck Veterinary Manual, Bloat in Ruminants', 'https://www.merckvetmanual.com/digestive-system/diseases-of-the-ruminant-forestomach/bloat-in-ruminants'],
  glucosinolate: ['Cornell Animal Science, Glucosinolates', 'https://www.poisonousplants.ansci.cornell.edu/toxicagents/glucosin.html'],
  oxalate: ['Feedipedia, Elephant grass', 'https://www.feedipedia.org/node/395'],
  trypsin: ['Feedipedia, Soybean seeds', 'https://www.feedipedia.org/node/42'],
  sheepIcar: ['Applied Nutrition Ruminants, 4th edition, table 7.2, reproducing ICAR (2024) sheep standards', 'https://www.scribd.com/document/1039853358/Applied-Nutrition-Ruminants-4th-Edition-Booksvets-com'],
  kearl: ['Kearl (1982), Nutrient Requirements of Ruminants in Developing Countries, tables 11 and 12', 'https://digitalcommons.usu.edu/etd/4183/'],
  smallTables: ['Yami and Merkel, Formulation of Rations for Sheep and Goats, appendices 1 and 2', 'https://paperzz.com/doc/8296917/formulation-of-rations-for-sheep-and-goats'],
  copper: ['Merck Veterinary Manual, Copper Toxicosis', 'https://www.merckvetmanual.com/toxicology/copper-toxicosis/copper-toxicosis-in-animals'],
};

export const GROUPS = {
  fresh: ['Green fodder', 'हरा चारा'],
  dry: ['Dry fodder', 'सूखा चारा'],
  energy: ['Grain and bran', 'अनाज और चोकर'],
  protein: ['Oilcakes and meals', 'खली और मील'],
  browse: ['Tree leaves and pods', 'पेड़ के पत्ते और फलियाँ'],
  roots: ['Roots and fruit', 'कंद और फल'],
  byproduct: ['Crop and mill by-products', 'फसल और मिल के उप-उत्पाद'],
  supplement: ['Packaged feed and supplements', 'पैक आहार और पूरक'],
  other: ['Other feeds', 'अन्य आहार'],
};

export const NUTRIENTS = {
  dm: ['Dry matter', 'सूखा पदार्थ', 'kg', 'किलो'],
  me: ['Energy (ME)', 'ऊर्जा (ME)', 'Mcal', 'मेगा कैलोरी'],
  cp: ['Crude protein', 'कच्चा प्रोटीन', 'g', 'ग्राम'],
  ca: ['Calcium', 'कैल्शियम', 'g', 'ग्राम'],
  p: ['Phosphorus', 'फॉस्फोरस', 'g', 'ग्राम'],
  ndf: ['Total fibre (NDF)', 'कुल रेशा (NDF)', '% DM', '% सूखा पदार्थ'],
  forageNdf: ['Fibre from fodder (NDF)', 'चारे से रेशा (NDF)', '% DM', '% सूखा पदार्थ'],
  roughage: ['Fodder share', 'चारे का हिस्सा', '% DM', '% सूखा पदार्थ'],
};

export const ALERTS = {
  ...HEALTH_ALERTS,
  gossypol: {
    name: ['Free gossypol', 'मुक्त गॉसिपॉल'],
    text: ['Cottonseed cake varies by processing. Ask for a free gossypol result and have the amount checked before increasing it.', 'बिनौले की खली में गॉसिपॉल की मात्रा बनाने के तरीके पर निर्भर करती है। मात्रा बढ़ाने से पहले जाँच रिपोर्ट और विशेषज्ञ की सलाह लें।'],
    level: 'hold', sources: ['gossypol'],
  },
  glucosinolate: {
    name: ['Glucosinolates', 'ग्लूकोसिनोलेट'],
    text: ['Mustard cake varies by variety and processing. Confirm the product and have its use checked before increasing it.', 'सरसों की खली किस्म और बनाने के तरीके के अनुसार बदलती है। खिलाने की मात्रा बढ़ाने से पहले उत्पाद की पहचान और सलाह लें।'],
    level: 'hold', sources: ['glucosinolate'],
  },
  cyanide: {
    name: ['Cyanogenic compounds and nitrate', 'सायनाइड बनाने वाले तत्व और नाइट्रेट'],
    text: ['Young, regrowing or stressed jowar can be risky. Get the crop and batch checked before feeding suspect fodder.', 'कम उम्र, दोबारा उगी या सूखे से प्रभावित ज्वार में खतरा हो सकता है। संदिग्ध चारा खिलाने से पहले फसल और खेप की जाँच कराएँ।'],
    level: 'hold', sources: ['cyanide', 'nitrate'],
  },
  oxalate: {
    name: ['Oxalates and nitrate', 'ऑक्सालेट और नाइट्रेट'],
    text: ['Napier varies by variety and growing conditions. Have suspected high-risk or stressed fodder checked before increasing it.', 'नेपियर की किस्म और उगने की दशा से जोखिम बदलता है। संदिग्ध या सूखे से प्रभावित चारा बढ़ाने से पहले जाँच कराएँ।'],
    level: 'hold', sources: ['oxalate', 'nitrate'],
  },
  trypsin: {
    name: ['Trypsin inhibitors and processing', 'ट्रिप्सिन अवरोधक और प्रसंस्करण'],
    text: ['Whole soybeans and processed soybean meal are different feeds. Confirm the processing and ask an adviser before using an unknown batch.', 'साबुत सोयाबीन और तैयार सोया मील अलग आहार हैं। अनजान खेप इस्तेमाल करने से पहले उसे बनाने का तरीका और विशेषज्ञ की सलाह लें।'],
    level: 'hold', sources: ['trypsin'],
  },
  aflatoxin: {
    name: ['Aflatoxin risk', 'अफ्लाटॉक्सिन का खतरा'],
    text: ['Groundnut cake can carry aflatoxin into the dairy supply through milk. Use a batch with a verified result and seek advice on suspect feed.', 'मूँगफली की खली का अफ्लाटॉक्सिन दूध तक पहुँच सकता है। जाँच वाली खेप का उपयोग करें और संदिग्ध आहार पर सलाह लें।'],
    level: 'hold', sources: ['aflatoxin'],
  },
  mimosine: {
    name: ['Mimosine and its breakdown products', 'माइमोसिन और उससे बनने वाले तत्व'],
    text: ['Subabul can contain mimosine. Ask a feed adviser to check how the leaves will be used, especially with an unfamiliar batch or animals new to this fodder.', 'सुबबूल में माइमोसिन हो सकता है। नई खेप या पहली बार सुबबूल खाने वाले पशु के लिए इसके इस्तेमाल पर विशेषज्ञ से सलाह लें।'],
    level: 'hold', sources: [282],
  },
  bloat: {
    name: ['Bloat risk', 'अफारा का खतरा'],
    text: ['Lush legume forage can cause bloat, especially when animals are newly exposed. Introduce it gradually as part of a mixed ration. If an animal has a swollen left side or trouble breathing, call a veterinarian immediately.', 'रसीली दलहनी घास से अफारा हो सकता है, खासकर पहली बार खाने पर। इसे मिले-जुले आहार में धीरे-धीरे शुरू करें। पशु का बायाँ पेट फूले या साँस लेने में दिक्कत हो तो तुरंत पशु चिकित्सक को फ़ोन करें।'],
    level: 'watch', sources: ['bloat', 'nddb'],
  },
  starch: {
    name: ['Fast-fermenting starch', 'जल्दी खमीर बनने वाला स्टार्च'],
    text: ['Large or sudden grain increases can upset the rumen. Keep enough long fodder and change the ration gradually.', 'अनाज अचानक या बहुत ज़्यादा बढ़ाने से रूमेन बिगड़ सकता है। पर्याप्त लंबा चारा रखें और बदलाव धीरे करें।'],
    level: 'watch', sources: ['ndf'],
  },
  sugar: {
    name: ['High sugar', 'चीनी अधिक'],
    text: ['Molasses is high in rapidly fermented sugar. Have the amount checked with the whole ration.', 'शीरे में जल्दी खमीर बनने वाली चीनी ज़्यादा है। पूरे आहार के साथ इसकी मात्रा की जाँच कराएँ।'],
    level: 'hold', sources: ['ndf', 561],
  },
  unknown: {
    name: ['Feed identity or composition needs review', 'आहार की पहचान या पोषण की जाँच'],
    text: ['Confirm the exact product and check the label, lab report or advice for its use.', 'उत्पाद की सही पहचान करें और लेबल, लैब रिपोर्ट या विशेषज्ञ की सलाह देखें।'],
    level: 'hold', sources: [],
  },
  suspect: {
    name: ['Suspect batch', 'संदिग्ध खेप'],
    text: ['Set this batch aside. Contact a veterinarian for advice on testing. If animals are ill or may have eaten a poisonous batch, call immediately.', 'इस खेप को अलग रखें। जाँच के लिए पशु चिकित्सक से सलाह लें। पशु बीमार हैं या ज़हरीली खेप खा सकते हैं तो तुरंत फ़ोन करें।'],
    level: 'hold', sources: ['aflatoxin', 'nitrate'],
  },
};

// Column order is DM % as fed, CP %, ME MJ/kg, NDF %, calcium g/kg and phosphorus g/kg (all other columns per DM).
const feed = (id, en, hi, group, values, source, form, alerts = [], aliases = '') => {
  const [dm, cp, me, ndf, ca, p] = values;
  return {id, name:[en,hi], group, dm, cp, me, ndf, ca, p, source, form, alerts, aliases};
};

const BASE_FEEDS = [
  feed('maizeGreen','Green maize','हरा मक्का','fresh',[23.3,7.9,9.6,63.2,3.6,2.1],358,'Maize, aerial part, fresh',[],'makka makai'),
  feed('berseem','Fresh berseem','हरी बरसीम','fresh',[12.5,19.9,9.6,44.8,19.3,2.7],248,'Berseem, aerial part, fresh',['bloat'],'barseem Egyptian clover'),
  feed('napier','Fresh Napier grass','हरा नेपियर घास','fresh',[17.9,9.7,8.2,71.5,3.6,2.9],395,'Elephant grass, aerial part, fresh',['oxalate'],'elephant grass'),
  feed('sorghum','Green jowar','हरी ज्वार','fresh',[28.1,8.2,8.8,57.9,4.1,2],379,'Sorghum, aerial part, fresh',['cyanide'],'sorghum chara'),
  feed('subabul','Fresh subabul','हरा सुबबूल','fresh',[29.9,23.3,11,40.9,10.7,2.1],11650,'Leucaena leucocephala, aerial part, fresh',['mimosine'],'leucaena lopping tree leaves'),
  feed('silage','Maize silage (30–35% DM)','मक्का साइलेज (30–35% सूखा पदार्थ)','fresh',[32.5,6.9,10.8,44.3,1.9,1.7],12871,'Maize silage, 30–35% dry matter',[],'silaj makka'),
  feed('wheatStraw','Wheat straw','गेहूँ का भूसा','dry',[91,4.2,6.8,77.5,4.8,0.7],12758,'Wheat straw, untreated',[],'gehun bhusa bhoosa गेहूं'),
  feed('riceStraw','Rice straw','धान की पराली','dry',[92.8,4.2,5.8,69.1,2.9,0.9],557,'Rice straw, untreated',[],'parali paddy'),
  feed('berseemHay','Berseem hay','सूखी बरसीम','dry',[88.6,15.7,8.3,49.3,21.9,2.6],248,'Berseem hay',[],'dry clover'),
  feed('alfalfaHay','Lucerne hay','सूखा रिजका','dry',[89.4,18.2,8.4,44.8,16.8,2.6],11743,'Alfalfa hay',[],'lucerne alfalfa rijka'),
  feed('cowpeaHay','Cowpea hay','सूखी लोबिया का चारा','dry',[91.2,14.8,7.8,49,13.1,3.9],12026,'Cowpea, hay',[],'lobia cowpea'),
  feed('bran','Wheat bran','गेहूँ का चोकर','energy',[87,17.3,11,45.2,1.4,11.1],726,'Wheat bran',[],'chokar गेहूं'),
  feed('corn','Yellow maize grain','पीला मक्का दाना','energy',[85.8,10.5,13.6,12.7,0.2,3.2],11668,'Maize grain, yellow',['starch'],'makka corn'),
  feed('soyMeal','Soybean meal (type 48)','सोयाबीन मील (टाइप 48)','protein',[88,52.6,13.3,14.2,3.8,7.1],26068,'Soybean meal, type 48',[],'soy soya meal'),
  feed('mustard','Mustard cake (pressed)','सरसों की खली','protein',[89.4,34.9,null,null,0.5,11.1],53,'Mustard meal, mechanical extraction',['glucosinolate'],'sarson khal'),
  feed('cotton','Cottonseed cake (high fibre)','बिनौले की खली (अधिक रेशा)','protein',[92.9,37.4,11.9,33.5,2.2,11.9],12023,'Cottonseed meal, high fibre, high oil',['gossypol'],'binola khal'),
  feed('peanut','Groundnut cake (expeller)','मूँगफली की खली','protein',[92.3,49.1,14,18.1,1.2,6.3],699,'Peanut meal, oil above 5%',['aflatoxin'],'peanut moongfali मूंगफली'),
  feed('soyRaw','Whole soybean (processing unknown)','साबुत सोयाबीन (प्रसंस्करण अज्ञात)','protein',[88.7,39.6,15.3,13.2,3.2,6.1],42,'Soybeans (all), proxy for an unidentified whole batch',['trypsin']),
  feed('molasses','Cane molasses','गन्ने का शीरा','other',[73,5.5,9.6,0.8,9.2,0.7],561,'Sugarcane molasses',['sugar'],'sheera'),
  feed('unknown','Feed without a label or identity','बिना लेबल या पहचान वाला आहार','other',[null,null,null,null,null,null],null,'Unidentified feed, nutrients unknown',['unknown'],'खली दाना pellet concentrate'),
];

const product = (id, en, hi, alerts, source, aliases, group = 'supplement') =>
  ({...feed(id,en,hi,group,[null,null,null,null,null,null],source,'Product or batch values required',alerts,aliases), solverEligible:false});

export const FEEDS = [
  ...BASE_FEEDS.map(item => {
    const extra = BASE_EXTRAS[item.id];
    return extra ? {...item,...extra,alerts:[...item.alerts,...extra.alerts]} : item;
  }),
  ...INDIA_FEEDS,
  product('dairyPellet','Compound dairy concentrate','पैक किया हुआ डेयरी दाना',['labelOnly'],'nddb','cattle pellet buffalo feed pashu aahar compounded'),
  product('broilerPellet','Complete broiler feed','ब्रॉयलर का पूरा दाना',['labelOnly'],'bisChicken','broiler starter grower finisher pellet mash crumble'),
  product('layerPellet','Complete layer feed','लेयर मुर्गी का पूरा दाना',['labelOnly'],'bisChicken','layer chick grower layer mash pellet'),
  product('pigPellet','Complete pig feed','सूअर का पूरा दाना',['labelOnly'],'managePig','pig starter grower finisher sow pellet mash'),
  product('mineralMix','Mineral-vitamin premix','खनिज-विटामिन मिश्रण',['labelOnly'],'nddb','area specific mineral premix trace mineral copper'),
  product('feedSalt','Feed-grade salt','फीड ग्रेड नमक',['labelOnly'],'nddb','namak sodium chloride common salt'),
  product('feedLimestone','Feed-grade limestone','फीड ग्रेड चूना पत्थर',['labelOnly'],'nianpPoultry','calcium carbonate shell grit calcite'),
  product('dicalciumPhosphate','Feed-grade dicalcium phosphate','फीड ग्रेड डाइकैल्शियम फॉस्फेट',['labelOnly'],'nianpPoultry','DCP calcium phosphate'),
  product('feedUrea','Feed-grade urea','फीड ग्रेड यूरिया',['npn'],'ureaRisk','NPN carbamide'),
  product('ureaBlock','Urea–molasses lick block','यूरिया-शीरा चाट ब्लॉक',['npn','labelOnly'],'ureaRisk','UMMB lick'),
  product('riceDdgs','Rice DDGS','चावल डीडीजीएस',['distillers','variable'],16848,'rice ethanol distillery','byproduct'),
  product('kitchenWaste','Kitchen or catering leftovers','रसोई या कैटरिंग का बचा खाना',['kitchenWaste'],'asf','swill food waste scraps jhootha','byproduct'),
  product('hybridNapier','Hybrid Napier (local cultivar)','हाइब्रिड नेपियर (स्थानीय किस्म)',['oxalate','variable'],395,'CO-3 CO-4 CO-5 CO(BN)5 super napier king grass bajra napier pusa giant','fresh'),
  product('horseGram','Horse gram (whole seed)','कुल्थी का दाना',['legume','variable'],628,'kulthi gahat kollu ulavalu hurali muthera','protein'),
  product('horseGramHaulms','Horse gram haulms','कुल्थी का सूखा चारा',['variable'],628,'kulthi gahat kollu ulavalu horse gram straw','dry'),
];

// Weight kg, maintenance DM kg, ME Mcal, CP g. ICAR table 9, lactating adults.
export const MAINTENANCE = [
  [200,4.32,6.94,259],[250,5.4,8.24,306],[300,6.48,9.47,351],[350,7.56,10.67,394],
  [400,8.64,11.82,436],[450,9.72,12.94,476],[500,10.8,14.04,515],[550,11.88,15.10,553],
  [600,12.96,16.15,591],[650,14.04,17.18,627],[700,15.12,18.19,663],[750,16.2,19.19,698],[800,17.28,20.17,733],
];

// ASCI mature maintenance DM and ME. Extension above 600 kg is outside the supported dry range.
export const DRY_MAINTENANCE = [
  [200,3.5,6],[250,4,7.2],[300,4.5,8.4],[350,5,9.4],[400,5.5,10.8],
  [450,6,12.4],[500,6.5,13.2],[550,7,14.4],[600,7.5,15.5],
];

// Milk fat %, DM kg, ME Mcal, CP g per kg of milk. ICAR tables 10–11.
export const MILK = {
  cow: [[3,0.45,1.05,96],[4,0.51,1.2,96],[5,0.57,1.34,96],[6,0.64,1.50,96],[7,0.7,1.64,96]],
  buffalo: [[4,0.55,1.29,124],[5,0.61,1.43,124],[6,0.67,1.58,124],[7,0.74,1.73,124],[8,0.8,1.88,124],[9,0.86,2.02,124],[10,0.93,2.17,124]],
};

// Completed months of gestation, extra DM kg, ME Mcal, CP g per animal per day. ICAR tables 12–13.
export const PREGNANCY = {
  cow: [[6,0.85,2.30,169],[7,0.99,2.67,216],[8,1.13,3.05,263]],
  buffalo: [[6,1.0,2.76,203],[7,1.2,3.21,259],[8,1.4,3.66,316],[9,1.5,4.11,373]],
};

// Weight kg, DM kg/day, ME Mcal/day, CP g/day, Ca g/day, P g/day.
// Goat: Kearl table 12. Sheep: ICAR 2024 for DM, ME and CP where stage-matched;
// matched Ca and P anchors and later lactation from Kearl / bulletin appendix 1.
export const SMALL_RUMINANTS = {
  goat: {
    dry:[[20,.54,.98,41,1.5,1.1],[25,.64,1.16,49,1.8,1.3],[30,.74,1.33,56,2.1,1.5],
      [40,.91,1.65,70,2.5,1.9],[50,1.08,1.94,82,3,2.3],[60,1.24,2.23,94,3.4,2.6]],
    gestation:[[20,.72,2.17,92,3,2.1],[25,.85,2.57,109,3,2.1],[30,.98,2.71,115,4,2.8],
      [35,1.10,2.76,117,4,2.8],[40,1.21,3.05,129,4,2.8],[50,1.43,3.61,153,5,3.5],[60,1.65,4.13,175,5,3.5]],
    lactating:[[20,1.13,2.74,116,4,2.8],[25,1.34,3.02,128,4,2.8],[30,1.53,3.29,139,5,3.5],
      [35,1.72,3.54,150,5,3.5],[40,1.9,3.79,160,5,3.5],[50,2.25,4.16,176,6,4.2],[60,2.58,4.71,199,6,4.2]],
  },
  sheep: {
    dry:[[20,.563,1.18,63,3.2,2.1],[25,.699,1.4,75,4,2.6],[30,.801,1.6,86,4.4,3],
      [35,.9,1.8,96,5.6,3.1],[40,.984,1.97,106,5.7,3.1],[50,1.194,2.33,125,5.9,3.1]],
    gestation:[[20,.724,1.77,92,3.9,3.7],[30,1.002,2.4,128,3.9,3.7],[40,1.257,2.95,161,4,3.8],[50,1.486,3.49,190,4.1,3.9]],
    lactating:[[20,.828,2.15,105,9.5,6.9],[30,1.146,2.92,147,9.8,7.1],[40,1.44,3.6,183,10.4,7.4],[50,1.738,4.26,222,10.9,7.8]],
    later:[[20,.90,2.31,103,3.9,3.7],[30,1.20,3.42,148,3.9,3.7],[40,1.48,3.90,174,4,3.8],[50,1.70,4.20,191,4.1,3.9]],
  },
};

// NRC (2007) coefficients reproduced by the ISVMA. ME in kcal per kg BW^0.75 per day
// and kcal per gram of daily gain. Wethers share the source's female/wether coefficient.
export const MALE_GOAT_ENERGY = {
  meat:{maintenance:{male:116,castrated:101},growing:{male:126,castrated:108}},
  dairy:{maintenance:{male:138,castrated:120},growing:{male:149,castrated:128}},
  growthPerGram:5.52,
  weightRanges:{maintenance:[15,110],growing:[10,75]},
  maxGain:500,
};

// ICAR 2013 tables 17–19. Weight kg, DM kg/day, ME Mcal/day and CP g/day.
export const MALE_BOVINE = {
  breeding:[[350,6.5,12.5,394],[400,7.6,13.8,436],[450,8.6,15.1,476],[500,9.7,16.3,515],
    [550,10.8,17.5,553],[600,11.9,18.7,591],[650,13,19.9,627],[700,14,21,663],[750,15.1,22.1,698]],
  light:[[300,6.5,13.3,380],[350,7.6,15,427],[400,8.6,16.6,472],[450,9.7,18.1,515],[500,10.8,19.6,558],
    [550,11.9,21,599],[600,13,22.5,640],[650,14,23.8,679],[700,15.1,25.2,718]],
  heavy:[[300,6.5,17.8,415],[350,7.6,20,466],[400,8.6,22.1,515],[450,9.7,24.1,562],[500,10.8,26.1,609],
    [550,11.9,28,654],[600,13,29.9,698],[650,14,31.8,741],[700,15.1,33.6,783]],
};

// Kearl 1982, reproduced in table 2b of the ICARDA sheep fattening guide.
// Weight kg, gain g/day, DM kg/day, ME Mcal/day, total protein, Ca and P g/day.
export const GROWING_RAM = [
  [30,120,1.15,2.59,113,5.9,3.2],[40,110,1.43,3.07,137,6.3,3.5],[50,100,1.69,3.48,159,6.8,3.8],
  [60,100,1.94,3.99,181,7.2,4],[70,80,2.18,4.08,194,7.5,4.3],[80,80,2.41,4.51,212,7.9,4.4],
  [90,80,2.63,4.92,231,8.3,4.7],
];

// New Mexico State University circular 685, table 3 (NRC 2007).
// Weight lb, DM lb/day, CP lb/day, Ca and P g/day. ME is not reported.
export const MATURE_RAM = {
  maintenance:[[225,3.98,.28,3.3,3.1],[281,4.70,.33,3.8,3.7],[337,5.40,.37,4.3,4.3]],
  breeding:[[225,4.39,.33,3.6,3.4],[281,5.18,.39,4.2,4.1],[337,5.94,.45,4.7,4.7]],
};
export const LB_KG = 0.45359237;

export const SPECIES = {
  buffalo:{weight:[200,800], dryMax:600, exampleWeight:400},
  cow:{weight:[200,800], dryMax:600, exampleWeight:400},
  goat:{weight:[20,60],dryMax:60,exampleWeight:30,earlyWeeks:10},
  sheep:{weight:[20,50],dryMax:50,exampleWeight:35,earlyWeeks:8},
  chicken:{monogastric:true},
  pig:{monogastric:true},
};

export const POLICY = {
  energyUnit: 4.184,
  referenceFat: {cow:4, buffalo:7},
  milkMax: {cow:35, buffalo:25},
  mineral: {dryCa:0.04, milkingCa:0.045, p:0.02, milkCowCa:3.2, milkBuffaloCa:4.8, milkP:1.8, earlyCa:1, earlyP:1.5, lateCa:10, lateP:6},
  minNdf: 28, maxNdf: {lactating:48, dry:65}, minForageNdf: 19, minRoughage: 45,
  smallRuminantFibre: {minNdf:30,minForageNdf:19,minRoughage:55,maxNdf:65},
  dryIntakeRange: [0.90,1.12], energyUpper: 1.18, proteinUpper: 1.35,
  ingredientMaxShare: {corn:0.20, berseem:0.30, soyMeal:0.18, sunflower:0.12, soyHulls:0.12},
  grainMaxShare: 0.20,
  starchReview: {lactating:30,dry:20},
  lactatingStrawMaxShare: 0.25,
  displayTolerance: {dm:0.03, me:0.05, cp:3, ndf:0.1, forageNdf:0.1, ca:0.2, p:0.2, roughage:0.1},
};
