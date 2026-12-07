export const HEALTH_SOURCES = {
  grainOverload:['Merck Veterinary Manual, Grain Overload in Ruminants','https://www.merckvetmanual.com/digestive-system/diseases-of-the-ruminant-forestomach/grain-overload-in-ruminants'],
  buckEnergy:['Illinois State Veterinary Medical Association, Backyard Goat Nutrition, table 2 (NRC 2007)','https://www.isvma.org/wp-content/uploads/2021/09/BackyardGoatNutrition.pdf#page=8'],
  urinaryStones:['Merck Veterinary Manual, Urolithiasis in Ruminants','https://www.merckvetmanual.com/urinary-system/noninfectious-diseases-of-the-urinary-system-in-large-animals/urolithiasis-in-ruminants'],
  workBuffalo:['ICAR–CIRB, Buffalopedia, Feeding of Working Buffalo Bullocks','https://buffalopedianew.cirb.res.in/balanced-ration/'],
  growingRam:['ICARDA, Sheep Fattening training manual, table 2b (Kearl 1982)','https://mel.cgiar.org/reporting/download/hash/0769e93281f27c0550d9e713b50a2b84#page=16'],
  matureRam:['New Mexico State University Extension, Sheep Nutrition, table 3 (NRC 2007)','https://pubs.nmsu.edu/_circulars/CR685.pdf#page=6'],
  feedChange:['Merck Veterinary Manual, Simple Indigestion in Ruminants','https://www.merckvetmanual.com/digestive-system/diseases-of-the-ruminant-forestomach/simple-indigestion-in-ruminants'],
  dairyStarch:['Merck Veterinary Manual, NASEM feeding guidelines for large-breed dairy cattle','https://www.merckvetmanual.com/multimedia/table/feeding-guidelines-for-large-breed-dairy-cattle'],
  ureaRisk:['Merck Veterinary Manual, Nonprotein Nitrogen Toxicosis','https://www.merckvetmanual.com/toxicology/nonprotein-nitrogen-toxicosis/nonprotein-nitrogen-toxicosis-in-animals'],
  sulphurRisk:['Merck Veterinary Manual, Polioencephalomalacia in Ruminants','https://www.merckvetmanual.com/nervous-system/polioencephalomalacia/polioencephalomalacia-in-ruminants'],
  don:['Merck Veterinary Manual, Trichothecene Toxicosis','https://www.merckvetmanual.com/toxicology/mycotoxicoses/trichothecene-toxicosis-in-animals'],
  asf:['ICAR–IVRI, African Swine Fever prevention','https://ivri.nic.in/Extension/Download/IVRI-FFL-7-2023.pdf'],
  bisChicken:['BIS IS 1374:2024, Chicken Feeds, tables 1, 2 and Annex J','https://www.services.bis.gov.in/tmp/FAD27621770_25012024_1.pdf#page=7'],
  nianpPoultry:['ICAR–NIANP, Broiler and Layer Chicken Diets','https://nianp.res.in/feed-formulations'],
  managePig:['MANAGE, Better Livelihoods through Scientific Pig Husbandry','https://www.manage.gov.in/publications/eBooks/Better%20Livelihoods%20through%20Scientific%20Pig%20Husbandry.pdf#page=28'],
  pigNrcGrowth:['Merck Veterinary Manual, NRC growing pig diet reference (90% dry matter)','https://www.merckvetmanual.com/multimedia/table/dietary-nutrient-requirements-of-growing-pigs-allowed-ad-lib-feed-90-dry-matter'],
  pigNrcSow:['Merck Veterinary Manual, NRC gestating and lactating sow reference','https://www.merckvetmanual.com/management-and-nutrition/nutrition-pigs/nutritional-requirements-of-pigs'],
  nianpIndia:['ICAR–NIANP National Livestock Feed Resources Referral System','https://nianp.res.in/feed-resource/detail.php'],
};

const alert = (en,hi,text,translation,level,sources,category = 'factor') =>
  ({name:[en,hi],text:[text,translation],level,sources,category});

export const HEALTH_ALERTS = {
  maleUrinary:alert('Urinary blockage risk','पेशाब रुकने का खतरा',
    'Male and castrated male goats and sheep can develop urinary stones. Provide clean water and ask a veterinarian to review the whole ration’s mineral balance. Straining without passing urine is an emergency.',
    'नर और बधिया बकरों व भेड़ों में पेशाब की पथरी हो सकती है। साफ़ पानी दें और पूरे आहार का खनिज संतुलन पशु चिकित्सक से जँचवाएँ। ज़ोर लगाने पर भी पेशाब न निकले तो तुरंत पशु चिकित्सक को बुलाएँ।',
    'watch',['urinaryStones'],'management'),
  phytate:alert('Phytate','फाइटेट',
    'In chickens and pigs much of the phosphorus bound to phytate is less available. Check the available or digestible phosphorus result for that species.',
    'मुर्गी और सूअर में फाइटेट से बँधा फॉस्फोरस कम उपयोग होता है। उस पशु के लिए उपलब्ध या पाच्य फॉस्फोरस का मान देखें।','watch',[750,'bisChicken']),
  nsp:alert('Non-starch polysaccharides','स्टार्च से अलग कार्बोहाइड्रेट',
    'Some grains and meals contain soluble or poorly digested fibres. In chickens these can impair digestion and wet the litter. Verify the exact feed form.',
    'कुछ दानों और खलियों में घुलनशील या कम पचने वाला रेशा होता है। मुर्गियों में पाचन बिगड़ सकता है और बिछावन गीला हो सकता है। आहार का सही प्रकार जाँचें।','watch',[227,'bisChicken']),
  tannins:alert('Tannins','टैनिन',
    'Tannin levels vary by variety and plant part. They can bind protein and reduce intake or digestion. Confirm the material before increasing it.',
    'टैनिन की मात्रा किस्म और पौधे के भाग के साथ बदलती है। यह प्रोटीन बाँध सकता है और भूख या पाचन घटा सकता है। मात्रा बढ़ाने से पहले आहार की पुष्टि करें।','watch',[224,346]),
  legume:alert('Raw legume and processing risk','कच्ची दलहन और प्रसंस्करण का खतरा',
    'The type of legume and its processing affect inhibitors and digestibility. Ask a feed specialist to check the product before using it in chicken or pig feed.',
    'दलहन की किस्म और प्रसंस्करण से पोषण रोकने वाले तत्व और पाचन बदलते हैं। मुर्गी या सूअर को देने से पहले विशेषज्ञ से उत्पाद की जाँच कराएँ।','watch',[319,232,42]),
  guar:alert('Guar gum and saponins','ग्वार गम और सैपोनिन',
    'Guar by-products vary in residual gum and saponins. Verify the processing and avoid adding an unidentified guar product to a ration.',
    'ग्वार के उत्पादों में गम और सैपोनिन बदल सकते हैं। प्रसंस्करण की पुष्टि करें और अनजान ग्वार उत्पाद आहार में न मिलाएँ।','hold',[311]),
  cassava:alert('Cyanogenic compounds in cassava','कसावा में सायनाइड बनाने वाले तत्व',
    'Set aside raw or unverified cassava products. Use only a feed-grade batch with processing and residual cyanide verified by a feed specialist.',
    'कच्चे या बिना जाँच वाले कसावा को अलग रखें। फीड ग्रेड खेप का इस्तेमाल तभी करें जब विशेषज्ञ प्रसंस्करण और बचे सायनाइड की पुष्टि करे।','hold',[527,528,'cyanide']),
  potatoGlyco:alert('Potato glycoalkaloids','आलू के ग्लाइकोएल्कलॉइड',
    'Set aside green, sprouted, or spoiled potatoes and peels. Appearance alone cannot establish their safety. Ask a veterinarian about a suspected exposure.',
    'हरे, अंकुरित या सड़े आलू और छिलके अलग रखें। सिर्फ़ देखकर सुरक्षा तय नहीं होती। संदिग्ध आहार खाने पर पशु चिकित्सक से सलाह लें।','hold',[547,23075]),
  odap:alert('ODAP in grass pea','खेसारी में ODAP',
    'Grass pea breeds and seed lots differ in their neurotoxin content. Have the product identified and reviewed by a feed specialist before it is used.',
    'खेसारी की किस्म और खेप के साथ तंत्रिका विष की मात्रा बदलती है। इस्तेमाल से पहले विशेषज्ञ से पहचान और जाँच कराएँ।','hold',[285]),
  karanja:alert('Karanja processing and plant compounds','करंज का प्रसंस्करण और हानिकारक तत्व',
    'Unverified karanja cake needs specialist review. Feed composition values do not establish that its anti-nutritional compounds have been removed.',
    'बिना पुष्टि वाली करंज खली की विशेषज्ञ से जाँच कराएँ। पोषक मानों से यह साबित नहीं होता कि हानिकारक तत्व हट चुके हैं।','hold',[636]),
  verifyHeat:alert('Check heat treatment','गर्मी से प्रसंस्करण की जाँच',
    'Confirm the exact heat-treated product and batch quality. Underprocessing can leave enzyme inhibitors and excessive processing can reduce usable amino acids.',
    'गर्मी से प्रसंस्कृत उत्पाद और खेप की पुष्टि करें। कम प्रसंस्करण से अवरोधक बच सकते हैं और ज़्यादा प्रसंस्करण से उपयोगी अमीनो अम्ल घट सकते हैं।','watch',['trypsin','pigNrcGrowth']),
  cerealMold:alert('Mould toxins in stored grain','भंडारित अनाज में फफूँद के विष',
    'Suspect mould or unexplained feed refusal warrants veterinary advice and a representative feed test. A clean-looking bag does not rule out mycotoxins.',
    'फफूँद का शक हो या पशु अचानक खाना कम कर दे, तो पशु चिकित्सक से सलाह और खेप की जाँच कराएँ। साफ़ दिखने वाले दाने में भी विष हो सकते हैं।','watch',['aflatoxin','don'],'contamination'),
  oxidation:alert('Rancidity and vitamin loss','बासापन और विटामिन की कमी',
    'Oil-rich ingredients can become rancid. Set aside a stale or rancid batch and have it checked. Oxidation can harm feed quality and vitamin activity.',
    'तेल वाले आहार बासे हो सकते हैं। बासी या बदबूदार खेप अलग रखें और जाँच कराएँ। इससे आहार और विटामिन की गुणवत्ता घट सकती है।','watch',['bisChicken',750],'contamination'),
  droughtNitrate:alert('Nitrate in stressed crops','तनाव वाली फसल में नाइट्रेट',
    'If the forage was drought-stressed or recently recovered after stress, ask for a nitrate test before feeding the suspect batch.',
    'अगर चारा सूखे से प्रभावित था या तनाव के बाद फिर बढ़ा है, तो संदिग्ध खेप खिलाने से पहले नाइट्रेट की जाँच कराएँ।','watch',['nitrate']),
  silageQuality:alert('Silage quality and moisture','साइलेज की गुणवत्ता और नमी',
    'Use the actual dry matter for this silage. Set aside material with visible spoilage, heating or an abnormal odour and get it assessed.',
    'इस साइलेज का वास्तविक सूखा पदार्थ भरें। गरम, सड़ा या असामान्य गंध वाला साइलेज अलग रखें और जाँच कराएँ।','watch',['nddb','aflatoxin'],'contamination'),
  wetStorage:alert('Wet by-products spoil quickly','गीला उप-उत्पाद जल्दी खराब होता है',
    'Verify batch freshness and weigh a dry-matter sample. Keep a slimy, mouldy or abnormally smelling batch aside for review.',
    'खेप की ताज़गी और सूखा पदार्थ जाँचें। चिपचिपी, फफूँद लगी या असामान्य गंध वाली खेप अलग रखें।','watch',[74,'aflatoxin'],'contamination'),
  distillers:alert('Distillers’ grains vary','डिस्टिलरी अनाज में अंतर',
    'Check the grain source, sulphur and storage quality for ruminants. For chicken and pig diets, review usable amino acids and batch mycotoxin results.',
    'जुगाली करने वाले पशु के लिए अनाज का स्रोत, सल्फर और भंडारण जाँचें। मुर्गी या सूअर के लिए उपयोगी अमीनो अम्ल और फफूँद के विष की रिपोर्ट देखें।','hold',['ndf','don'],'contamination'),
  highFat:alert('High oil needs a ration check','अधिक तेल की जाँच',
    'Residual oil varies by the processing method. High total dietary fat can impair fibre digestion in ruminants. Ask a feed adviser to check the complete mix.',
    'प्रसंस्करण के तरीके से बचा हुआ तेल बदलता है। जुगाली वाले पशु में कुल वसा अधिक होने से रेशा कम पच सकता है। पूरे मिश्रण की जाँच कराएँ।','watch',['ndf']),
  hulls:alert('Husk or residue has limited feed value','भूसी या अवशेष में कम पोषण',
    'Check the actual product and whether it is suitable for this animal. Hulls and mill residues can have much lower digestibility than bran or good fodder.',
    'उत्पाद की पहचान और पशु के लिए उसकी उपयुक्तता जाँचें। भूसी और मिल का अवशेष चोकर या अच्छे चारे से कम पच सकता है।','watch',[749,'nddb']),
  variable:alert('Confirm the batch or grade','खेप या ग्रेड की पुष्टि करें',
    'Composition can vary considerably. Check the identity and condition, then use a label or laboratory result where possible.',
    'पोषक मात्रा काफ़ी बदल सकती है। पहचान और स्थिति जाँचें, और जहाँ हो सके, लेबल या लैब रिपोर्ट का मान लिखें।','watch',['nddb']),
  animalMeal:alert('Check that this meal is labelled for this species','देखें कि मील का लेबल इसी पशु के लिए है',
    'Use only feed-grade material with a clear species and supplier label. Have salt content, freshness and suitability checked before use.',
    'सिर्फ़ साफ़ लेबल और सप्लायर वाला फीड ग्रेड उत्पाद लें। खिलाने से पहले नमक, ताज़गी और उपयुक्तता जाँचें।','hold',[208,'nianpPoultry']),
  labelOnly:alert('Product label and species need review','उत्पाद का लेबल और पशु की जाँच',
    'Use the exact product label or a laboratory report. Have a veterinarian or animal nutritionist check its purpose and use in the complete ration.',
    'सही उत्पाद का लेबल या लैब रिपोर्ट लें। आहार में इसका इस्तेमाल पशु चिकित्सक या पशु पोषण विशेषज्ञ से जाँच कराएँ।','hold',['nddb'],'management'),
  npn:alert('Urea and non-protein nitrogen','यूरिया और गैर-प्रोटीन नाइट्रोजन',
    'Urea can release ammonia rapidly in the rumen and can be fatal. Set aside an unverified product. Ask a veterinarian or nutritionist before any use.',
    'यूरिया से रूमेन में तेज़ी से अमोनिया बन सकता है और जान को खतरा हो सकता है। बिना पुष्टि वाला उत्पाद अलग रखें और इस्तेमाल से पहले सलाह लें।','hold',['ureaRisk']),
  npnSoy:alert('Urea with raw or unverified soybeans','यूरिया के साथ कच्चा या अनजान सोयाबीन',
    'Keep this combination out of the feed until a veterinarian reviews it. Urease in raw soy can speed ammonia release from urea.',
    'इस मिश्रण को खिलाने से पहले पशु चिकित्सक से जाँच कराएँ। कच्चे सोयाबीन का यूरेज़, यूरिया से अमोनिया ज़्यादा तेज़ी से बना सकता है।','hold',['ureaRisk'],'management'),
  kitchenWaste:alert('Kitchen waste and pig biosecurity','रसोई का बचा खाना और सूअर की जैव सुरक्षा',
    'Keep kitchen or hotel scraps away from pigs, especially waste that may contain meat. Ask your veterinarian for suitable feed alternatives.',
    'रसोई या होटल का बचा खाना सूअरों से दूर रखें, खासकर जिसमें मांस हो सकता है। उपयुक्त आहार के लिए पशु चिकित्सक से पूछें।','hold',['asf'],'biosecurity'),
  rumenStarch:alert('Rumen fermentation needs review','रूमेन के पाचन की जाँच',
    'High starch or inadequate forage fibre can disturb rumen microbes and raise acidosis risk. Ask a veterinarian or nutritionist to review forage particle size and any planned grain increase.',
    'ज़्यादा स्टार्च या कम चारे का रेशा रूमेन के सूक्ष्म जीवों को बिगाड़कर अम्लता का खतरा बढ़ा सकता है। चारे की लंबाई और दाना बढ़ाने की योजना की जाँच कराएँ।','watch',['grainOverload','dairyStarch'],'management'),
  rumenChange:alert('Sudden feed change','आहार में अचानक बदलाव',
    'A sudden forage or grain change can upset rumen microbes. If the animal is ill or eating less, call a veterinarian before making more changes.',
    'चारे या दाने में अचानक बदलाव से रूमेन के सूक्ष्म जीव बिगड़ सकते हैं। पशु बीमार है या कम खा रहा है तो और बदलाव करने से पहले पशु चिकित्सक को बुलाएँ।','watch',['feedChange','grainOverload'],'management'),
};

const monoAlerts = new Set(['phytate','nsp']);
const rumenAlerts = new Set(['bloat','starch','sugar','rumenStarch','rumenChange','npnSoy']);

const tailored = (definition,en,hi,sources = definition.sources) => ({...definition,text:[en,hi],sources});

export function speciesAlert(id, definition, species) {
  const mono = species === 'chicken' || species === 'pig';
  if (species && !mono && monoAlerts.has(id)) return null;
  if (mono && rumenAlerts.has(id)) return null;
  if (species === 'pig' && id === 'nsp') return tailored(definition,
    'The type and amount of soluble or poorly digested fibre can change energy use and digestion in pigs, especially around weaning. Check the ingredient grade and the whole mix.',
    'घुलनशील या कम पचने वाले रेशे का प्रकार और मात्रा सूअर की ऊर्जा और पाचन पर असर डाल सकते हैं, खासकर दूध छोड़ते समय। आहार का ग्रेड और पूरा मिश्रण जाँचें।',
    [227,'pigNrcGrowth']);
  if (species === 'pig' && id === 'phytate') return tailored(definition,
    'Much of the phosphorus in some grains and brans is bound to phytate. Ask a nutritionist to check digestible phosphorus (STTD) for pigs.',
    'कुछ अनाज और चोकर का काफी फॉस्फोरस फाइटेट से बँधा होता है। सूअर के लिए पाच्य फॉस्फोरस (STTD) की जाँच पोषण विशेषज्ञ से कराएँ।',
    [750,'pigNrcGrowth']);
  if (mono && id === 'glucosinolate') return tailored(definition,
    'Residual glucosinolates can affect feed intake and thyroid function in chickens and pigs. Confirm whether this is tested low-glucosinolate canola meal or another mustard or rapeseed meal.',
    'बचे हुए ग्लूकोसिनोलेट मुर्गी और सूअर की खपत और थायरॉइड पर असर डाल सकते हैं। पुष्टि करें कि यह जाँचा हुआ कम ग्लूकोसिनोलेट वाला कैनोला मील है या दूसरी सरसों की खली।',
    ['glucosinolate',52]);
  if (species && !mono && id === 'cyanide') return tailored(definition,
    'Young, regrowing or stressed jowar needs particular care in ruminants. Rumen microbes can release cyanide from the plant and convert nitrate to nitrite. Keep suspect fodder aside and ask a veterinarian about testing for both risks.',
    'कम उम्र, दोबारा उगी या तनाव वाली ज्वार में जुगाली करने वाले पशुओं का खास ध्यान रखें। रूमेन के जीव सायनाइड छोड़ सकते हैं और नाइट्रेट को नाइट्राइट बना सकते हैं। संदिग्ध चारा अलग रखें और दोनों की जाँच के लिए पशु चिकित्सक से पूछें।');
  if (species && !mono && id === 'droughtNitrate') return tailored(definition,
    'Rumen microbes can convert nitrate to nitrite. Set aside suspect drought-stressed forage and ask about a nitrate test before feeding.',
    'रूमेन के सूक्ष्म जीव नाइट्रेट को नाइट्राइट में बदल सकते हैं। सूखे से प्रभावित संदिग्ध चारा अलग रखें और खिलाने से पहले नाइट्रेट की जाँच कराएँ।');
  if (species === 'pig' && id === 'droughtNitrate') return tailored(definition,
    'Young pigs can be susceptible to nitrate and nitrite. Set aside suspect material and ask a veterinarian about feed or water testing.',
    'छोटे सूअर नाइट्रेट और नाइट्राइट से प्रभावित हो सकते हैं। संदिग्ध आहार अलग रखें और पशु चिकित्सक से आहार या पानी की जाँच के बारे में पूछें।');
  if (species && !mono && id === 'mimosine') return tailored(definition,
    'Rumen microbes can convert mimosine in subabul to DHP. Animals differ in their ability to break down DHP. Have a veterinarian or animal nutritionist review a new batch or herd before using it.',
    'रूमेन के जीव सुबबूल के माइमोसिन को DHP में बदल सकते हैं। पशुओं में DHP तोड़ने की क्षमता अलग होती है। नई खेप या नए झुंड के लिए इस्तेमाल से पहले विशेषज्ञ से जाँच कराएँ।');
  if (species && species !== 'pig' && id === 'kitchenWaste') return tailored({...definition,name:['Unverified kitchen leftovers','बिना जाँच का बचा खाना']},
    'Leftovers can vary in salt, fat and spoilage and may contain foreign material. Keep unverified waste out of the mix and ask a veterinarian for a suitable feed.',
    'बचे खाने में नमक, चिकनाई, खराबी और बाहरी चीजें हो सकती हैं। बिना जाँच वाला बचा खाना आहार में न दें और उपयुक्त आहार के लिए पशु चिकित्सक से पूछें।',
    [70,'nddb']);
  if (mono && id === 'highFat') return tailored(definition,
    'Check the fat level and freshness of oil-rich feed. Energy and usable nutrients in the whole mix depend on the actual grade.',
    'ज़्यादा तेल वाले आहार की चिकनाई और ताज़गी जाँचें। पूरे मिश्रण की ऊर्जा और उपयोगी पोषण आहार के असली ग्रेड पर निर्भर है।',
    ['bisChicken','pigNrcGrowth']);
  if (species && !mono && id === 'distillers') return tailored(definition,
    'Ask a veterinarian or animal nutritionist to check sulphur in both the feed and water before using distillers’ grains. Too much sulphur can cause severe nervous-system disease in ruminants.',
    'डिस्टिलरी अनाज देने से पहले पशु चिकित्सक या पशु पोषण विशेषज्ञ से आहार और पानी दोनों का सल्फर जँचवाएँ। ज़्यादा सल्फर जुगाली करने वाले पशुओं में गंभीर तंत्रिका रोग पैदा कर सकता है।',
    ['sulphurRisk',71]);
  if (mono && id === 'distillers') return tailored(definition,
    'Check the exact DDGS grade, usable amino acids and batch mycotoxin results before adding it to the mix. Rice and maize DDGS differ in composition.',
    'मिश्रण में डालने से पहले डीडीजीएस का सही ग्रेड, उपयोगी अमीनो अम्ल और खेप में फफूँद के विष की जाँच करें। चावल और मक्का के डीडीजीएस का पोषण अलग होता है।',
    [71,16848,'don']);
  if (mono && id === 'gossypol') return {...definition,
    text:['Chickens and pigs are particularly sensitive to free gossypol. Ask for a batch test and a species-specific review before using cottonseed products.',
      'मुर्गी और सूअर मुक्त गॉसिपॉल के प्रति अधिक संवेदनशील हैं। बिनौले का आहार देने से पहले खेप की जाँच और उसी पशु के लिए विशेषज्ञ की सलाह लें।']};
  if (mono && id === 'trypsin') return {...definition,
    text:['Raw soy can impair protein digestion in chickens and pigs. Verify feed-grade heat processing before offering this product.',
      'कच्चा सोयाबीन मुर्गी और सूअर में प्रोटीन का पाचन घटा सकता है। इस्तेमाल से पहले फीड ग्रेड प्रसंस्करण की पुष्टि करें।']};
  if (mono && id === 'aflatoxin') return {...definition,
    text:['Chickens and pigs can be harmed by aflatoxins. Check a representative batch result and get veterinary advice for suspected exposure.',
      'अफ्लाटॉक्सिन मुर्गी और सूअर को नुकसान पहुँचा सकता है। खेप की जाँच कराएँ और संदिग्ध आहार खाने पर पशु चिकित्सक से सलाह लें।']};
  if (species === 'pig' && id === 'cerealMold') return {...definition,
    text:['Pigs are especially sensitive to vomitoxin in contaminated grains. Sudden feed refusal calls for a feed test and advice from a veterinarian.',
      'दूषित अनाज के वोमिटॉक्सिन के प्रति सूअर अधिक संवेदनशील हैं। अचानक खाना छोड़ने पर आहार की जाँच कराएँ और पशु चिकित्सक से सलाह लें।']};
  if (mono && id === 'npn') return {...definition,
    text:['Urea is unsuitable as a dietary protein source for chicken or pig feed. Set aside this ration and get veterinary advice if it was eaten.',
      'मुर्गी या सूअर के लिए यूरिया प्रोटीन का उपयुक्त स्रोत नहीं है। इस मिश्रण को अलग रखें और खा लिया हो तो पशु चिकित्सक से सलाह लें।']};
  if (mono && (id === 'legume' || id === 'tannins')) return {...definition, level:'hold'};
  if (mono && id === 'animalMeal') return {...definition, level:'watch'};
  return definition;
}
