import type { LanguageCode } from '../types/smriticare';

export interface Translations {
  brand: string;
  navHome: string;
  navSaathi: string;
  navGames: string;
  navCalm: string;
  emergencyHelpBtn: string;
  caregiverModeBtn: string;
  patientModeBtn: string;
  greetingMorning: string;
  greetingAfternoon: string;
  greetingEvening: string;
  moodTitle: string;
  moodSubtitle: string;
  moodHappy: string;
  moodTired: string;
  moodAnxious: string;
  moodRecorded: string;
  nowNextTitle: string;
  nowLabel: string;
  nextLabel: string;
  markDone: string;
  allDoneTitle: string;
  allDoneDesc: string;
  quickActionsTitle: string;
  actionTalkSaathi: string;
  actionTalkSaathiSub: string;
  actionPlayGames: string;
  actionPlayGamesSub: string;
  actionCalmMode: string;
  actionCalmModeSub: string;
  calmTitle: string;
  calmSubtitle: string;
  breatheIn: string;
  breatheHold: string;
  breatheOut: string;
  familyMemoriesHeading: string;
  returnHomeBtn: string;
  saathiTitle: string;
  saathiModeQa: string;
  saathiModeMemory: string;
  saathiPlaceholder: string;
  saathiSend: string;
  saathiTapSpeak: string;
  saathiListening: string;
  saathiVoiceOn: string;
  saathiVoiceOff: string;
  saathiStartMemory: string;
  saathiQuickDay: string;
  saathiQuickGlasses: string;
  saathiQuickMedicine: string;
  saathiQuickFamily: string;
  gamesTitle: string;
  gamesSubtitle: string;
  gameFamilyTitle: string;
  gameFamilyDesc: string;
  gameTriviaTitle: string;
  gameTriviaDesc: string;
  gameRecallTitle: string;
  gameRecallDesc: string;
  gameWhereKeptTitle: string;
  gameWhereKeptDesc: string;
  gameMedicineTitle: string;
  gameMedicineDesc: string;
  medicineSafetyBanner: string;
  medicineMorning: string;
  medicineAfternoon: string;
  medicineNight: string;
  backToGames: string;
  emergencyTitle: string;
  emergencySubtitle: string;
  emergencyBtnHelp: string;
  emergencyBtnUnwell: string;
  emergencyBtnCallFamily: string;
  emergencyBtnLost: string;
  emergencyClose: string;
  emergencySending: string;
  emergencyDelivered: string;
  emergencyEscalated: string;
  emergencyReassurance: string;
  emergencySimulateNoResponse: string;
  emergencyIAmSafe: string;
}

export const TRANSLATIONS: Record<LanguageCode, Translations> = {
  en: {
    brand: 'SmritiCare',
    navHome: 'Home',
    navSaathi: 'Ask Saathi',
    navGames: 'Games',
    navCalm: 'Calm Space',
    emergencyHelpBtn: 'Emergency Help',
    caregiverModeBtn: 'Caregiver Portal',
    patientModeBtn: 'Patient Mode',
    greetingMorning: 'Good Morning',
    greetingAfternoon: 'Good Afternoon',
    greetingEvening: 'Good Evening',
    moodTitle: 'How are you feeling right now?',
    moodSubtitle: 'Tap one face to let us know',
    moodHappy: 'Happy / Calm',
    moodTired: 'Tired',
    moodAnxious: 'Anxious',
    moodRecorded: 'Thank you for sharing. We are right here with you.',
    nowNextTitle: 'Today’s Gentle Routine',
    nowLabel: 'Right Now',
    nextLabel: 'Up Next',
    markDone: 'Done',
    allDoneTitle: 'Everything for now is complete',
    allDoneDesc: 'Take a peaceful rest or listen to your favourite melodies.',
    quickActionsTitle: 'What would you like to do?',
    actionTalkSaathi: 'Talk to Saathi',
    actionTalkSaathiSub: 'Ask about today, lost items, or share a memory',
    actionPlayGames: 'Play Memory Games',
    actionPlayGamesSub: 'Relaxed family cards, old cinema trivia & word recall',
    actionCalmMode: 'Open Calm Space',
    actionCalmModeSub: 'Slow breathing & warm family photographs',
    calmTitle: 'Calm Space',
    calmSubtitle: 'There is no rush. Breathe gently and look through family moments.',
    breatheIn: 'Breathe In Slowly...',
    breatheHold: 'Hold Gently...',
    breatheOut: 'Breathe Out Softly...',
    familyMemoriesHeading: 'Your Loving Family',
    returnHomeBtn: 'I Feel Calm — Return Home',
    saathiTitle: 'Ask Saathi',
    saathiModeQa: 'Daily Help & Item Finder',
    saathiModeMemory: 'Memory Conversations',
    saathiPlaceholder: 'Type or tap the mic to speak...',
    saathiSend: 'Send',
    saathiTapSpeak: 'Tap to Speak',
    saathiListening: 'Listening... speak naturally',
    saathiVoiceOn: 'Voice On',
    saathiVoiceOff: 'Voice Off',
    saathiStartMemory: 'Start a Memory Story',
    saathiQuickDay: 'What day is it today?',
    saathiQuickGlasses: 'Where are my reading glasses?',
    saathiQuickMedicine: 'What is my next medicine?',
    saathiQuickFamily: 'Tell me about my family',
    gamesTitle: 'Gentle Memory Games',
    gamesSubtitle: 'No timers and no pressure — enjoy at your own pace',
    gameFamilyTitle: 'Family & Memory Match',
    gameFamilyDesc: 'Recognize loved ones and match warm family portraits',
    gameTriviaTitle: 'Indian Reminiscence Trivia',
    gameTriviaDesc: 'Nostalgic questions on classic movies, songs, festivals & food',
    gameRecallTitle: 'Adaptive Word Recall',
    gameRecallDesc: 'Gentle 5-minute recall puzzle that adapts comfortably to you',
    gameWhereKeptTitle: 'Where Did I Keep It?',
    gameWhereKeptDesc: 'Practice finding your glasses, keys, lighter & daily items using caregiver notes',
    gameMedicineTitle: 'Medicine Routine Match',
    gameMedicineDesc: 'Practice recognizing your medicine strips and routine times calmly',
    medicineSafetyBanner: 'Memory Practice Only — Not a Medicine Reminder',
    medicineMorning: 'Morning / After Breakfast',
    medicineAfternoon: 'Afternoon / After Lunch',
    medicineNight: 'Night / After Dinner',
    backToGames: 'Back to Games',
    emergencyTitle: 'How can we help you right now?',
    emergencySubtitle: 'Tap any large button below to alert your family immediately',
    emergencyBtnHelp: 'I need help.',
    emergencyBtnUnwell: 'I am not feeling well.',
    emergencyBtnCallFamily: 'Please call my family.',
    emergencyBtnLost: 'I am lost.',
    emergencyClose: 'Close & Go Back',
    emergencySending: 'Sending alert...',
    emergencyDelivered: 'Delivered to Primary Caregiver',
    emergencyEscalated: 'Escalated to Fallback Contact #1',
    emergencyReassurance: 'Stay calm. Help is on the way and your family has been notified.',
    emergencySimulateNoResponse: 'Simulate No Response (Escalate Now)',
    emergencyIAmSafe: 'I Feel Better / Cancel Alert',
  },
  hi: {
    brand: 'स्मृति केयर',
    navHome: 'होम',
    navSaathi: 'साथी से पूछें',
    navGames: 'खेल',
    navCalm: 'शांति स्थान',
    emergencyHelpBtn: 'आपातकालीन मदद',
    caregiverModeBtn: 'केयरगिवर पोर्टल',
    patientModeBtn: 'रोगी मोड',
    greetingMorning: 'सुप्रभात',
    greetingAfternoon: 'नमस्कार',
    greetingEvening: 'शुभ संध्या',
    moodTitle: 'अभी आप कैसा महसूस कर रहे हैं?',
    moodSubtitle: 'कृपया एक विकल्प चुनें',
    moodHappy: 'खुश / शांत',
    moodTired: 'थका हुआ',
    moodAnxious: 'चिंतित / घबराहट',
    moodRecorded: 'बताने के लिए धन्यवाद। हम हमेशा आपके साथ हैं।',
    nowNextTitle: 'आज की सरल दिनचर्या',
    nowLabel: 'अभी का काम',
    nextLabel: 'इसके बाद',
    markDone: 'हो गया',
    allDoneTitle: 'अभी के सभी काम पूरे हो गए हैं',
    allDoneDesc: 'आराम करें या अपने पसंदीदा पुराने गीत सुनें।',
    quickActionsTitle: 'आप क्या करना चाहेंगे?',
    actionTalkSaathi: 'साथी से बात करें',
    actionTalkSaathiSub: 'दिन, सामान की जगह पूछें या पुरानी यादें साझा करें',
    actionPlayGames: 'याददाश्त के खेल',
    actionPlayGamesSub: 'परिवार की तस्वीरें, पुरानी फिल्में और सरल पहेली',
    actionCalmMode: 'शांति स्थान खोलें',
    actionCalmModeSub: 'धीमी सांस और परिवार की प्यारी तस्वीरें',
    calmTitle: 'शांति स्थान',
    calmSubtitle: 'कोई जल्दी नहीं है। गहरी सांस लें और परिवार की तस्वीरें देखें।',
    breatheIn: 'धीरे-धीरे सांस अंदर लें...',
    breatheHold: 'आराम से रोकें...',
    breatheOut: 'धीरे से सांस बाहर छोड़ें...',
    familyMemoriesHeading: 'आपका प्यारा परिवार',
    returnHomeBtn: 'अब मैं शांत हूँ — वापस चलें',
    saathiTitle: 'साथी से बात करें',
    saathiModeQa: 'दैनिक मदद और सामान खोजें',
    saathiModeMemory: 'यादों की बातचीत',
    saathiPlaceholder: 'लिखें या बोलने के लिए माइक दबाएं...',
    saathiSend: 'भेजें',
    saathiTapSpeak: 'बोलने के लिए दबाएं',
    saathiListening: 'सुन रहे हैं... आराम से बोलें',
    saathiVoiceOn: 'आवाज़ चालू',
    saathiVoiceOff: 'आवाज़ बंद',
    saathiStartMemory: 'एक प्यारी याद शुरू करें',
    saathiQuickDay: 'आज कौन सा दिन है?',
    saathiQuickGlasses: 'मेरा चश्मा कहाँ रखा है?',
    saathiQuickMedicine: 'मेरी अगली दवाई कौन सी है?',
    saathiQuickFamily: 'मेरे परिवार के बारे में बताओ',
    gamesTitle: 'सरल याददाश्त के खेल',
    gamesSubtitle: 'कोई टाइमर नहीं, कोई दबाव नहीं — अपनी गति से खेलें',
    gameFamilyTitle: 'परिवार पहचान खेल',
    gameFamilyDesc: 'परिवार के सदस्यों को पहचानें और तस्वीरें मिलाएं',
    gameTriviaTitle: 'भारतीय यादें और सिनेमा',
    gameTriviaDesc: 'पुरानी फिल्में, गीत, त्योहार और पसंदीदा व्यंजन के सवाल',
    gameRecallTitle: 'सरल शब्द याद खेल',
    gameRecallDesc: 'आपकी सुविधा के अनुसार बदलने वाली आसान पहेली',
    gameWhereKeptTitle: 'मैंने कहाँ रखा?',
    gameWhereKeptDesc: 'चश्मा, चाबी, लाइटर और रोज़मर्रा की चीज़ों की जगह याद करें',
    gameMedicineTitle: 'दवाई पहचान अभ्यास',
    gameMedicineDesc: 'दवाई के पत्ते, डिब्बे और खाने के समय को आराम से पहचानें',
    medicineSafetyBanner: 'केवल याददाश्त का अभ्यास — यह दवाई लेने की सूचना नहीं है',
    medicineMorning: 'सुबह / नाश्ते के बाद',
    medicineAfternoon: 'दोपहर / खाने के बाद',
    medicineNight: 'रात / डिनर के बाद',
    backToGames: 'खेल सूची पर लौटें',
    emergencyTitle: 'अभी हम आपकी कैसे मदद कर सकते हैं?',
    emergencySubtitle: 'परिवार को तुरंत संदेश भेजने के लिए कोई भी बड़ा बटन दबाएं',
    emergencyBtnHelp: 'मुझे मदद चाहिए।',
    emergencyBtnUnwell: 'मेरी तबीयत ठीक नहीं है।',
    emergencyBtnCallFamily: 'कृपया मेरे परिवार को बुलाएं।',
    emergencyBtnLost: 'मैं रास्ता भटक गया हूँ।',
    emergencyClose: 'बंद करें और वापस जाएं',
    emergencySending: 'संदेश भेजा जा रहा है...',
    emergencyDelivered: 'मुख्य केयरगिवर को संदेश मिल गया',
    emergencyEscalated: 'दूसरे संपर्क (Fallback #1) को सूचना भेजी गई',
    emergencyReassurance: 'शांत रहें। मदद आ रही है और आपके परिवार को बता दिया गया है।',
    emergencySimulateNoResponse: 'जवाब न मिलने का डेमो (तुरंत आगे भेजें)',
    emergencyIAmSafe: 'अब मैं ठीक हूँ / अलर्ट बंद करें',
  },
  te: {
    brand: 'స్మృతికేర్',
    navHome: 'హోమ్',
    navSaathi: 'సాథీతో మాట్లాడండి',
    navGames: 'ఆటలు',
    navCalm: 'ప్రశాంత గది',
    emergencyHelpBtn: 'అత్యవసర సహాయం',
    caregiverModeBtn: 'కేర్‌గివర్ పోర్టల్',
    patientModeBtn: 'పేషెంట్ మోడ్',
    greetingMorning: 'శుభోదయం',
    greetingAfternoon: 'నమస్కారం',
    greetingEvening: 'శుభ సాయంత్రం',
    moodTitle: 'మీరు ఇప్పుడు ఎలా భావిస్తున్నారు?',
    moodSubtitle: 'దయచేసి ఒకదాన్ని తాకండి',
    moodHappy: 'సంతోషంగా / ప్రశాంతంగా',
    moodTired: 'అలసటగా ఉంది',
    moodAnxious: 'ఆందోళనగా ఉంది',
    moodRecorded: 'చెప్పినందుకు ధన్యవాదాలు. మేము మీతోనే ఉన్నాము.',
    nowNextTitle: 'నేటి సులభమైన దినచర్య',
    nowLabel: 'ఇప్పుడు',
    nextLabel: 'తర్వాత',
    markDone: 'పూర్తయింది',
    allDoneTitle: 'ఇప్పటి పనులన్నీ పూర్తయ్యాయి',
    allDoneDesc: 'హాయిగా విశ్రాంతి తీసుకోండి లేదా పాత పాటలు వినండి.',
    quickActionsTitle: 'మీరు ఏమి చేయాలనుకుంటున్నారు?',
    actionTalkSaathi: 'సాథీతో మాట్లాడండి',
    actionTalkSaathiSub: 'ఈరోజు వివరాలు, వస్తువుల జాడ అడగండి లేదా కబుర్లు చెప్పండి',
    actionPlayGames: 'జ్ఞాపకశక్తి ఆటలు',
    actionPlayGamesSub: 'కుటుంబ ఫోటోలు, పాత సినిమాల ప్రశ్నలు & పదాల ఆట',
    actionCalmMode: 'ప్రశాంత గది తెరవండి',
    actionCalmModeSub: 'నెమ్మదిగా శ్వాస వ్యాయామం & కుటుంబ ఫోటోలు',
    calmTitle: 'ప్రశాంత గది',
    calmSubtitle: 'తొందర ఏమీ లేదు. నెమ్మదిగా శ్వాస తీసుకుంటూ కుటుంబ చిత్రాలు చూడండి.',
    breatheIn: 'నెమ్మదిగా గాలి లోపలికి తీసుకోండి...',
    breatheHold: 'ప్రశాంతంగా ఉండండి...',
    breatheOut: 'నెమ్మదిగా గాలి బయటకు వదలండి...',
    familyMemoriesHeading: 'మీ ప్రేమగల కుటుంబం',
    returnHomeBtn: 'నేను ప్రశాంతంగా ఉన్నాను — వెనక్కి వెళ్ళండి',
    saathiTitle: 'సాథీతో మాట్లాడండి',
    saathiModeQa: 'రోజువారీ సహాయం & వస్తువుల జాడ',
    saathiModeMemory: 'మధుర జ్ఞాపకాల కబుర్లు',
    saathiPlaceholder: 'ఇక్కడ టైప్ చేయండి లేదా మైక్ నొక్కండి...',
    saathiSend: 'పంపండి',
    saathiTapSpeak: 'మాట్లాడటానికి నొక్కండి',
    saathiListening: 'వింటున్నాను... నిదానంగా మాట్లాడండి',
    saathiVoiceOn: 'మాట ఆన్',
    saathiVoiceOff: 'మాట ఆఫ్',
    saathiStartMemory: 'ఒక మధుర జ్ఞాపకాన్ని మొదలుపెట్టండి',
    saathiQuickDay: 'ఈరోజు ఏ వారం?',
    saathiQuickGlasses: 'నా కళ్ళద్దాలు ఎక్కడ పెట్టాను?',
    saathiQuickMedicine: 'నా తర్వాతి మందు ఏమిటి?',
    saathiQuickFamily: 'నా కుటుంబం గురించి చెప్పు',
    gamesTitle: 'సులభమైన జ్ఞాపకశక్తి ఆటలు',
    gamesSubtitle: 'టైమర్ లేదు, ఒత్తిడి లేదు — మీ ఇష్ట ప్రకారం ఆడండి',
    gameFamilyTitle: 'కుటుంబ ఫోటోల ఆట',
    gameFamilyDesc: 'కుటుంబ సభ్యులను గుర్తించి ఫోటోలను జతచేయండి',
    gameTriviaTitle: 'భారతీయ పాత జ్ఞాపకాల క్విజ్',
    gameTriviaDesc: 'పాత సినిమాలు, పాటలు, పండుగలు & ఇష్టమైన వంటకాల ప్రశ్నలు',
    gameRecallTitle: 'సులభ పదాల జ్ఞాపక ఆట',
    gameRecallDesc: 'మీ సౌకర్యానికి తగ్గట్టుగా మారే సులభమైన ఆట',
    gameWhereKeptTitle: 'నేను ఎక్కడ పెట్టాను?',
    gameWhereKeptDesc: 'కళ్ళద్దాలు, తాళాలు, లైటర్ & రోజువారీ వస్తువుల జాడ గుర్తుంచుకోండి',
    gameMedicineTitle: 'మందుల గుర్తింపు ఆట',
    gameMedicineDesc: 'మందుల ప్యాకెట్లు మరియు వేసుకునే సమయాన్ని ప్రశాంతంగా గుర్తుంచుకోండి',
    medicineSafetyBanner: 'జ్ఞాపకశక్తి అభ్యాసం మాత్రమే — ఇది మందులు వేసుకునే అలర్ట్ కాదు',
    medicineMorning: 'ఉదయం / అల్పాహారం తర్వాత',
    medicineAfternoon: 'మధ్యాహ్నం / భోజనం తర్వాత',
    medicineNight: 'రాత్రి / రాత్రి భోజనం తర్వాత',
    backToGames: 'ఆటల జాబితాకు వెళ్ళండి',
    emergencyTitle: 'ఇప్పుడు మేము మీకు ఎలా సహాయం చేయగలము?',
    emergencySubtitle: 'మీ కుటుంబానికి వెంటనే సమాచారం పంపడానికి క్రింది బటన్ నొక్కండి',
    emergencyBtnHelp: 'నాకు సహాయం కావాలి.',
    emergencyBtnUnwell: 'నాకు ఆరోగ్యం బాగాలేదు.',
    emergencyBtnCallFamily: 'దయచేసి నా కుటుంబానికి ఫోన్ చేయండి.',
    emergencyBtnLost: 'నేను దారి తప్పిపోయాను.',
    emergencyClose: 'మూసివేసి వెనక్కి వెళ్ళండి',
    emergencySending: 'సమాచారం పంపుతున్నాము...',
    emergencyDelivered: 'ప్రధాన సంరక్షకులకు సమాచారం చేరింది',
    emergencyEscalated: 'తదుపరి కుటుంబ సభ్యునికి (Fallback #1) పంపబడింది',
    emergencyReassurance: 'ప్రశాంతంగా ఉండండి. సహాయం వస్తోంది, మీ కుటుంబానికి తెలియజేశాము.',
    emergencySimulateNoResponse: 'స్పందన లేని డెమో (వెంటనే తదుపరి వారికి పంపండి)',
    emergencyIAmSafe: 'నేను బాగానే ఉన్నాను / అలర్ట్ ఆపండి',
  },
};
