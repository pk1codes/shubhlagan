import type { LanguageCode } from './languages';

export const enNotifications = {
  notifToastTitle: 'New connection request',
  notifToastBody: '{name} sent you an interest request',
  notifViewBtn: 'View',
  notifOsTitle: '{brand} · Connection Request',
  notifOsBody: '{name} sent a connection request. Tap to view.',
  notifCardTitle: 'Connection Alerts',
  notifCardDescDefault:
    'Get instant browser & device alerts when a verified match sends a connection request.',
  notifEnableBtn: 'Turn On Alerts',
  notifEnablingBtn: 'Enabling...',
  notifActiveBadge: 'Alerts active',
  notifActiveDesc: 'Live device alerts and unread badges are active for incoming requests.',
  notifPausedBadge: 'Alerts paused',
  notifPausedDesc: 'Device alerts are paused here. Your Connections badge will still update.',
  notifPauseBtn: 'Pause',
  notifResumeBtn: 'Resume',
  notifBlockedTitle: 'Alerts blocked in browser',
  notifBlockedDesc:
    'Allow notifications in your browser site settings for {brand} to receive instant alerts.',
  notifIosTitle: 'Add to Home Screen for Alerts',
  notifIosDesc:
    'On iPhone & iPad, tap Share then Add to Home Screen so {brand} can show Home Screen badges and system alerts.',
  notifUnsupportedDesc:
    'System notifications are unavailable in this browser; live banners and tab badges still appear while open.',
  notifLaterBtn: 'Not now',
} as const;

export type NotificationTranslationKey = keyof typeof enNotifications;
type NotificationDict = Record<NotificationTranslationKey, string>;

export const NOTIFICATION_TRANSLATIONS: Record<LanguageCode, NotificationDict> = {
  en: enNotifications,
  hi: {
    notifToastTitle: 'नया कनेक्शन अनुरोध',
    notifToastBody: '{name} ने आपको रुचि अनुरोध भेजा है',
    notifViewBtn: 'देखें',
    notifOsTitle: '{brand} · कनेक्शन अनुरोध',
    notifOsBody: '{name} ने कनेक्शन अनुरोध भेजा है। देखने के लिए टैप करें।',
    notifCardTitle: 'कनेक्शन अलर्ट',
    notifCardDescDefault:
      'जब कोई सत्यापित मैच कनेक्शन अनुरोध भेजे, तो तुरंत ब्राउज़र और डिवाइस अलर्ट पाएं।',
    notifEnableBtn: 'अलर्ट चालू करें',
    notifEnablingBtn: 'चालू हो रहा है...',
    notifActiveBadge: 'अलर्ट चालू हैं',
    notifActiveDesc: 'नए अनुरोधों के लिए डिवाइस अलर्ट और बैज सक्रिय हैं।',
    notifPausedBadge: 'अलर्ट रुके हुए हैं',
    notifPausedDesc: 'यहाँ डिवाइस अलर्ट रुके हैं। कनेक्शन बैज फिर भी अपडेट होगा।',
    notifPauseBtn: 'रोकें',
    notifResumeBtn: 'फिर शुरू करें',
    notifBlockedTitle: 'ब्राउज़र में अलर्ट बंद हैं',
    notifBlockedDesc:
      'तुरंत अलर्ट पाने के लिए अपने ब्राउज़र की साइट सेटिंग्स में {brand} के लिए सूचनाएं चालू करें।',
    notifIosTitle: 'अलर्ट के लिए होम स्क्रीन पर जोड़ें',
    notifIosDesc:
      'iPhone और iPad पर Share → Add to Home Screen चुनें ताकि {brand} होम स्क्रीन बैज और अलर्ट दिखा सके।',
    notifUnsupportedDesc:
      'इस ब्राउज़र में सिस्टम अलर्ट उपलब्ध नहीं हैं; ऐप खुला रहने पर लाइव बैनर और टैब बैज दिखते रहेंगे।',
    notifLaterBtn: 'अभी नहीं',
  },
  bn: {
    notifToastTitle: 'নতুন কানেকশন অনুরোধ',
    notifToastBody: '{name} আপনাকে আগ্রহের অনুরোধ পাঠিয়েছেন',
    notifViewBtn: 'দেখুন',
    notifOsTitle: '{brand} · কানেকশন অনুরোধ',
    notifOsBody: '{name} একটি কানেকশন অনুরোধ পাঠিয়েছেন। দেখতে ট্যাপ করুন।',
    notifCardTitle: 'কানেকশন অ্যালার্ট',
    notifCardDescDefault:
      'কোনো যাচাইকৃত ম্যাচ কানেকশন অনুরোধ পাঠালে সাথে সাথে ব্রাউজার ও ডিভাইস অ্যালার্ট পান।',
    notifEnableBtn: 'অ্যালার্ট চালু করুন',
    notifEnablingBtn: 'চালু হচ্ছে...',
    notifActiveBadge: 'অ্যালার্ট সক্রিয়',
    notifActiveDesc: 'নতুন অনুরোধের জন্য ডিভাইস অ্যালার্ট ও ব্যাজ সক্রিয় আছে।',
    notifPausedBadge: 'অ্যালার্ট বিরতিতে',
    notifPausedDesc: 'এখানে ডিভাইস অ্যালার্ট বিরতিতে আছে। কানেকশন ব্যাজ তবুও আপডেট হবে।',
    notifPauseBtn: 'থামান',
    notifResumeBtn: 'আবার চালু করুন',
    notifBlockedTitle: 'ব্রাউজারে অ্যালার্ট বন্ধ আছে',
    notifBlockedDesc:
      'তাৎক্ষণিক অ্যালার্ট পেতে ব্রাউজারের সাইট সেটিংসে {brand}-এর জন্য নোটিফিকেশন চালু করুন।',
    notifIosTitle: 'অ্যালার্টের জন্য হোম স্ক্রিনে যোগ করুন',
    notifIosDesc:
      'iPhone ও iPad-এ Share → Add to Home Screen ব্যবহার করুন যাতে {brand} হোম স্ক্রিন ব্যাজ ও অ্যালার্ট দেখাতে পারে।',
    notifUnsupportedDesc:
      'এই ব্রাউজারে সিস্টেম নোটিফিকেশন নেই; খোলা থাকলে লাইভ ব্যানার ও ট্যাব ব্যাজ দেখা যাবে।',
    notifLaterBtn: 'এখন নয়',
  },
  mr: {
    notifToastTitle: 'नवीन कनेक्शन विनंती',
    notifToastBody: '{name} यांनी तुम्हाला स्वारस्य विनंती पाठवली आहे',
    notifViewBtn: 'पहा',
    notifOsTitle: '{brand} · कनेक्शन विनंती',
    notifOsBody: '{name} यांनी कनेक्शन विनंती पाठवली आहे. पाहण्यासाठी टॅप करा.',
    notifCardTitle: 'कनेक्शन अलर्ट',
    notifCardDescDefault:
      'पडताळलेल्या स्थळाकडून कनेक्शन विनंती आल्यास त्वरित ब्राउझर आणि डिव्हाइस अलर्ट मिळवा.',
    notifEnableBtn: 'अलर्ट सुरू करा',
    notifEnablingBtn: 'सुरू होत आहे...',
    notifActiveBadge: 'अलर्ट सुरू आहेत',
    notifActiveDesc: 'नवीन विनंत्यांसाठी डिव्हाइस अलर्ट आणि बॅज सक्रिय आहेत.',
    notifPausedBadge: 'अलर्ट थांबवले आहेत',
    notifPausedDesc: 'येथे डिव्हाइस अलर्ट थांबवले आहेत. कनेक्शन बॅज तरीही अपडेट होईल.',
    notifPauseBtn: 'थांबवा',
    notifResumeBtn: 'पुन्हा सुरू करा',
    notifBlockedTitle: 'ब्राउझरमध्ये अलर्ट बंद आहेत',
    notifBlockedDesc:
      'त्वरित अलर्ट मिळवण्यासाठी ब्राउझरच्या साइट सेटिंग्जमध्ये {brand} साठी सूचना सुरू करा.',
    notifIosTitle: 'अलर्टसाठी होम स्क्रीनवर जोडा',
    notifIosDesc:
      'iPhone आणि iPad वर Share → Add to Home Screen निवडा जेणेकरून {brand} होम स्क्रीन बॅज आणि अलर्ट दाखवू शकेल.',
    notifUnsupportedDesc:
      'या ब्राउझरमध्ये सिस्टम सूचना उपलब्ध नाहीत; उघडे असताना लाइव्ह बॅनर आणि टॅब बॅज दिसतील.',
    notifLaterBtn: 'आता नको',
  },
  te: {
    notifToastTitle: 'కొత్త కనెక్షన్ అభ్యర్థన',
    notifToastBody: '{name} మీకు ఆసక్తి అభ్యర్థన పంపారు',
    notifViewBtn: 'చూడండి',
    notifOsTitle: '{brand} · కనెక్షన్ అభ్యర్థన',
    notifOsBody: '{name} కనెక్షన్ అభ్యర్థన పంపారు. చూడటానికి ట్యాప్ చేయండి.',
    notifCardTitle: 'కనెక్షన్ అలర్ట్‌లు',
    notifCardDescDefault:
      'ధృవీకరించిన మ్యాచ్ కనెక్షన్ అభ్యర్థన పంపినప్పుడు వెంటనే బ్రౌజర్ & డివైస్ అలర్ట్‌లు పొందండి.',
    notifEnableBtn: 'అలర్ట్‌లు ఆన్ చేయండి',
    notifEnablingBtn: 'ఆన్ అవుతోంది...',
    notifActiveBadge: 'అలర్ట్‌లు ఆన్‌లో ఉన్నాయి',
    notifActiveDesc: 'కొత్త అభ్యర్థనల కోసం డివైస్ అలర్ట్‌లు మరియు బ్యాడ్జ్‌లు సక్రియంగా ఉన్నాయి.',
    notifPausedBadge: 'అలర్ట్‌లు ఆపబడ్డాయి',
    notifPausedDesc: 'ఇక్కడ డివైస్ అలర్ట్‌లు ఆపబడ్డాయి. మీ కనెక్షన్ బ్యాడ్జ్ ఇంకా అప్‌డేట్ అవుతుంది.',
    notifPauseBtn: 'ఆపు',
    notifResumeBtn: 'తిరిగి ప్రారంభించు',
    notifBlockedTitle: 'బ్రౌజర్‌లో అలర్ట్‌లు బ్లాక్ అయ్యాయి',
    notifBlockedDesc:
      'వెంటనే అలర్ట్‌లు పొందడానికి మీ బ్రౌజర్ సైట్ సెట్టింగ్స్‌లో {brand} కోసం నోటిఫికేషన్‌లను అనుమతించండి.',
    notifIosTitle: 'అలర్ట్‌ల కోసం హోమ్ స్క్రీన్‌కు జోడించండి',
    notifIosDesc:
      'iPhone & iPad లో Share → Add to Home Screen నొక్కండి, తద్వారా {brand} హోమ్ స్క్రీన్ బ్యాడ్జ్‌లు మరియు అలర్ట్‌లను చూపగలదు.',
    notifUnsupportedDesc:
      'ఈ బ్రౌజర్‌లో సిస్టమ్ అలర్ట్‌లు అందుబాటులో లేవు; తెరిచి ఉన్నప్పుడు లైవ్ బ్యానర్లు మరియు ట్యాబ్ బ్యాడ్జ్‌లు కనిపిస్తాయి.',
    notifLaterBtn: 'ఇప్పుడు కాదు',
  },
  ta: {
    notifToastTitle: 'புதிய இணைப்பு கோரிக்கை',
    notifToastBody: '{name} உங்களுக்கு விருப்ப கோரிக்கை அனுப்பியுள்ளார்',
    notifViewBtn: 'பார்க்க',
    notifOsTitle: '{brand} · இணைப்பு கோரிக்கை',
    notifOsBody: '{name} இணைப்பு கோரிக்கை அனுப்பியுள்ளார். பார்க்க தட்டவும்.',
    notifCardTitle: 'இணைப்பு அறிவிப்புகள்',
    notifCardDescDefault:
      'சரிபார்க்கப்பட்ட பொருத்தம் இணைப்பு கோரிக்கை அனுப்பும்போது உடனடி உலாவி & சாதன அறிவிப்புகளைப் பெறுங்கள்.',
    notifEnableBtn: 'அறிவிப்புகளை இயக்கு',
    notifEnablingBtn: 'இயக்குகிறது...',
    notifActiveBadge: 'அறிவிப்புகள் செயலில் உள்ளன',
    notifActiveDesc: 'புதிய கோரிக்கைகளுக்கான சாதன அறிவிப்புகள் மற்றும் பேட்ஜ்கள் செயலில் உள்ளன.',
    notifPausedBadge: 'அறிவிப்புகள் இடைநிறுத்தப்பட்டன',
    notifPausedDesc: 'இங்கு சாதன அறிவிப்புகள் நிறுத்தப்பட்டுள்ளன. இணைப்புகள் பேட்ஜ் தொடர்ந்து புதுப்பிக்கப்படும்.',
    notifPauseBtn: 'நிறுத்து',
    notifResumeBtn: 'தொடர்',
    notifBlockedTitle: 'உலாவியில் அறிவிப்புகள் தடுக்கப்பட்டுள்ளன',
    notifBlockedDesc:
      'உடனடி அறிவிப்புகளைப் பெற உங்கள் உலாவி தள அமைப்புகளில் {brand}-க்கு அறிவிப்புகளை அனுமதிக்கவும்.',
    notifIosTitle: 'அறிவிப்புகளுக்கு முகப்புத் திரையில் சேர்க்கவும்',
    notifIosDesc:
      'iPhone & iPad-இல் Share → Add to Home Screen தட்டவும்; அப்போது {brand} முகப்புத் திரை பேட்ஜ்கள் மற்றும் அறிவிப்புகளைக் காட்ட முடியும்.',
    notifUnsupportedDesc:
      'இந்த உலாவியில் சிஸ்டம் அறிவிப்புகள் இல்லை; திறந்திருக்கும்போது நேரடி பேனர்கள் மற்றும் டேப் பேட்ஜ்கள் தோன்றும்.',
    notifLaterBtn: 'இப்போது வேண்டாம்',
  },
  gu: {
    notifToastTitle: 'નવી કનેક્શન વિનંતી',
    notifToastBody: '{name} એ તમને રુચિ વિનંતી મોકલી છે',
    notifViewBtn: 'જુઓ',
    notifOsTitle: '{brand} · કનેક્શન વિનંતી',
    notifOsBody: '{name} એ કનેક્શન વિનંતી મોકલી છે. જોવા માટે ટેપ કરો.',
    notifCardTitle: 'કનેક્શન અલર્ટ્સ',
    notifCardDescDefault:
      'જ્યારે ચકાસાયેલ મેચ કનેક્શન વિનંતી મોકલે ત્યારે તરત બ્રાઉઝર અને ડિવાઇસ અલર્ટ મેળવો.',
    notifEnableBtn: 'અલર્ટ ચાલુ કરો',
    notifEnablingBtn: 'ચાલુ થઈ રહ્યું છે...',
    notifActiveBadge: 'અલર્ટ સક્રિય છે',
    notifActiveDesc: 'નવી વિનંતીઓ માટે ડિવાઇસ અલર્ટ અને બેજ સક્રિય છે.',
    notifPausedBadge: 'અલર્ટ થોભાવેલા છે',
    notifPausedDesc: 'અહીં ડિવાઇસ અલર્ટ થોભાવેલા છે. તમારો કનેક્શન બેજ હજુ પણ અપડેટ થશે.',
    notifPauseBtn: 'થોભાવો',
    notifResumeBtn: 'ફરી શરૂ કરો',
    notifBlockedTitle: 'બ્રાઉઝરમાં અલર્ટ બ્લોક છે',
    notifBlockedDesc:
      'ત્વરિત અલર્ટ મેળવવા માટે તમારા બ્રાઉઝરની સાઇટ સેટિંગ્સમાં {brand} માટે સૂચનાઓને મંજૂરી આપો.',
    notifIosTitle: 'અલર્ટ માટે હોમ સ્ક્રીન પર ઉમેરો',
    notifIosDesc:
      'iPhone અને iPad પર Share → Add to Home Screen પસંદ કરો જેથી {brand} હોમ સ્ક્રીન બેજ અને અલર્ટ બતાવી શકે.',
    notifUnsupportedDesc:
      'આ બ્રાઉઝરમાં સિસ્ટમ સૂચનાઓ ઉપલબ્ધ નથી; ખુલ્લું હોય ત્યારે લાઇવ બેનર અને ટેબ બેજ દેખાશે.',
    notifLaterBtn: 'હમણાં નહીં',
  },
  kn: {
    notifToastTitle: 'ಹೊಸ ಸಂಪರ್ಕ ವಿನಂತಿ',
    notifToastBody: '{name} ನಿಮಗೆ ಆಸಕ್ತಿ ವಿನಂತಿ ಕಳುಹಿಸಿದ್ದಾರೆ',
    notifViewBtn: 'ನೋಡಿ',
    notifOsTitle: '{brand} · ಸಂಪರ್ಕ ವಿನಂತಿ',
    notifOsBody: '{name} ಸಂಪರ್ಕ ವಿನಂತಿ ಕಳುಹಿಸಿದ್ದಾರೆ. ನೋಡಲು ಟ್ಯಾಪ್ ಮಾಡಿ.',
    notifCardTitle: 'ಸಂಪರ್ಕ ಎಚ್ಚರಿಕೆಗಳು',
    notifCardDescDefault:
      'ಪರಿಶೀಲಿಸಿದ ಮ್ಯಾಚ್ ಸಂಪರ್ಕ ವಿನಂತಿ ಕಳುಹಿಸಿದಾಗ ತಕ್ಷಣ ಬ್ರೌಸರ್ ಮತ್ತು ಸಾಧನ ಎಚ್ಚರಿಕೆಗಳನ್ನು ಪಡೆಯಿರಿ.',
    notifEnableBtn: 'ಎಚ್ಚರಿಕೆ ಆನ್ ಮಾಡಿ',
    notifEnablingBtn: 'ಆನ್ ಆಗುತ್ತಿದೆ...',
    notifActiveBadge: 'ಎಚ್ಚರಿಕೆಗಳು ಸಕ್ರಿಯವಾಗಿವೆ',
    notifActiveDesc: 'ಹೊಸ ವಿನಂತಿಗಳಿಗೆ ಸಾಧನ ಎಚ್ಚರಿಕೆಗಳು ಮತ್ತು ಬ್ಯಾಡ್ಜ್‌ಗಳು ಸಕ್ರಿಯವಾಗಿವೆ.',
    notifPausedBadge: 'ಎಚ್ಚರಿಕೆಗಳು ವಿರಾಮದಲ್ಲಿವೆ',
    notifPausedDesc: 'ಇಲ್ಲಿ ಸಾಧನ ಎಚ್ಚರಿಕೆಗಳನ್ನು ವಿರಾಮಗೊಳಿಸಲಾಗಿದೆ. ಸಂಪರ್ಕ ಬ್ಯಾಡ್ಜ್ ಇನ್ನೂ ನವೀಕರಿಸುತ್ತದೆ.',
    notifPauseBtn: 'ವಿರಾಮಗೊಳಿಸಿ',
    notifResumeBtn: 'ಮತ್ತೆ ಆರಂಭಿಸಿ',
    notifBlockedTitle: 'ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಎಚ್ಚರಿಕೆಗಳನ್ನು ನಿರ್ಬಂಧಿಸಲಾಗಿದೆ',
    notifBlockedDesc:
      'ತಕ್ಷಣದ ಎಚ್ಚರಿಕೆಗಳನ್ನು ಪಡೆಯಲು ನಿಮ್ಮ ಬ್ರೌಸರ್ ಸೈಟ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳಲ್ಲಿ {brand} ಗಾಗಿ ಸೂಚನೆಗಳನ್ನು ಅನುಮತಿಸಿ.',
    notifIosTitle: 'ಎಚ್ಚರಿಕೆಗಳಿಗಾಗಿ ಹೋಮ್ ಸ್ಕ್ರೀನ್‌ಗೆ ಸೇರಿಸಿ',
    notifIosDesc:
      'iPhone ಮತ್ತು iPad ನಲ್ಲಿ Share → Add to Home Screen ಟ್ಯಾಪ್ ಮಾಡಿ ಇದರಿಂದ {brand} ಹೋಮ್ ಸ್ಕ್ರೀನ್ ಬ್ಯಾಡ್ಜ್‌ಗಳು ಮತ್ತು ಎಚ್ಚರಿಕೆಗಳನ್ನು ತೋರಿಸಬಹುದು.',
    notifUnsupportedDesc:
      'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಸಿಸ್ಟಮ್ ಸೂಚನೆಗಳು ಲಭ್ಯವಿಲ್ಲ; ತೆರೆದಿರುವಾಗ ಲೈವ್ ಬ್ಯಾನರ್‌ಗಳು ಮತ್ತು ಟ್ಯಾಬ್ ಬ್ಯಾಡ್ಜ್‌ಗಳು ಕಾಣಿಸುತ್ತವೆ.',
    notifLaterBtn: 'ಈಗ ಬೇಡ',
  },
  ml: {
    notifToastTitle: 'പുതിയ കണക്ഷൻ അഭ്യർത്ഥന',
    notifToastBody: '{name} നിങ്ങൾക്ക് താല്പര്യ അഭ്യർത്ഥന അയച്ചു',
    notifViewBtn: 'കാണുക',
    notifOsTitle: '{brand} · കണക്ഷൻ അഭ്യർത്ഥന',
    notifOsBody: '{name} കണക്ഷൻ അഭ്യർത്ഥന അയച്ചു. കാണാൻ ടാപ്പ് ചെയ്യുക.',
    notifCardTitle: 'കണക്ഷൻ അലർട്ടുകൾ',
    notifCardDescDefault:
      'പരിശോധിച്ച ഒരു മാച്ച് കണക്ഷൻ അഭ്യർത്ഥന അയക്കുമ്പോൾ ഉടൻ ബ്രൗസർ & ഉപകരണ അലർട്ടുകൾ നേടുക.',
    notifEnableBtn: 'അലർട്ടുകൾ ഓൺ ചെയ്യുക',
    notifEnablingBtn: 'ഓൺ ചെയ്യുന്നു...',
    notifActiveBadge: 'അലർട്ടുകൾ സജീവമാണ്',
    notifActiveDesc: 'പുതിയ അഭ്യർത്ഥനകൾക്കായി ഉപകരണ അലർട്ടുകളും ബാഡ്ജുകളും സജീവമാണ്.',
    notifPausedBadge: 'അലർട്ടുകൾ താൽക്കാലികമായി നിർത്തി',
    notifPausedDesc: 'ഇവിടെ ഉപകരണ അലർട്ടുകൾ നിർത്തിവച്ചിരിക്കുന്നു. കണക്ഷൻ ബാഡ്ജ് ഇപ്പോഴും അപ്‌ഡേറ്റ് ആകും.',
    notifPauseBtn: 'താൽക്കാലികമായി നിർത്തുക',
    notifResumeBtn: 'പുനരാരംഭിക്കുക',
    notifBlockedTitle: 'ബ്രൗസറിൽ അലർട്ടുകൾ തടഞ്ഞിരിക്കുന്നു',
    notifBlockedDesc:
      'ഉടനടി അലർട്ടുകൾ ലഭിക്കാൻ നിങ്ങളുടെ ബ്രൗസർ സൈറ്റ് ക്രമീകരണങ്ങളിൽ {brand}-നായി അറിയിപ്പുകൾ അനുവദിക്കുക.',
    notifIosTitle: 'അലർട്ടുകൾക്കായി ഹോം സ്ക്രീനിലേക്ക് ചേർക്കുക',
    notifIosDesc:
      'iPhone & iPad-ൽ Share → Add to Home Screen തിരഞ്ഞെടുക്കുക, അതിലൂടെ {brand}-ന് ഹോം സ്ക്രീൻ ബാഡ്ജുകളും അലർട്ടുകളും കാണിക്കാനാകും.',
    notifUnsupportedDesc:
      'ഈ ബ്രൗസറിൽ സിസ്റ്റം അറിയിപ്പുകൾ ലഭ്യമല്ല; തുറന്നിരിക്കുമ്പോൾ ലൈവ് ബാനറുകളും ടാബ് ബാഡ്ജുകളും കാണിക്കും.',
    notifLaterBtn: 'ഇപ്പോൾ വേണ്ട',
  },
  pa: {
    notifToastTitle: 'ਨਵੀਂ ਕਨੈਕਸ਼ਨ ਬੇਨਤੀ',
    notifToastBody: '{name} ਨੇ ਤੁਹਾਨੂੰ ਦਿਲਚਸਪੀ ਬੇਨਤੀ ਭੇਜੀ ਹੈ',
    notifViewBtn: 'ਵੇਖੋ',
    notifOsTitle: '{brand} · ਕਨੈਕਸ਼ਨ ਬੇਨਤੀ',
    notifOsBody: '{name} ਨੇ ਕਨੈਕਸ਼ਨ ਬੇਨਤੀ ਭੇਜੀ ਹੈ। ਵੇਖਣ ਲਈ ਟੈਪ ਕਰੋ।',
    notifCardTitle: 'ਕਨੈਕਸ਼ਨ ਅਲਰਟ',
    notifCardDescDefault:
      'ਜਦੋਂ ਕੋਈ ਪ੍ਰਮਾਣਿਤ ਮੈਚ ਕਨੈਕਸ਼ਨ ਬੇਨਤੀ ਭੇਜੇ ਤਾਂ ਤੁਰੰਤ ਬ੍ਰਾਊਜ਼ਰ ਅਤੇ ਡਿਵਾਈਸ ਅਲਰਟ ਪਾਓ।',
    notifEnableBtn: 'ਅਲਰਟ ਚਾਲੂ ਕਰੋ',
    notifEnablingBtn: 'ਚਾਲੂ ਹੋ ਰਿਹਾ ਹੈ...',
    notifActiveBadge: 'ਅਲਰਟ ਸਰਗਰਮ ਹਨ',
    notifActiveDesc: 'ਨਵੀਆਂ ਬੇਨਤੀਆਂ ਲਈ ਡਿਵਾਈਸ ਅਲਰਟ ਅਤੇ ਬੈਜ ਸਰਗਰਮ ਹਨ।',
    notifPausedBadge: 'ਅਲਰਟ ਰੋਕੇ ਗਏ ਹਨ',
    notifPausedDesc: 'ਇੱਥੇ ਡਿਵਾਈਸ ਅਲਰਟ ਰੋਕੇ ਗਏ ਹਨ। ਤੁਹਾਡਾ ਕਨੈਕਸ਼ਨ ਬੈਜ ਫਿਰ ਵੀ ਅਪਡੇਟ ਹੋਵੇਗਾ।',
    notifPauseBtn: 'ਰੋਕੋ',
    notifResumeBtn: 'ਮੁੜ ਸ਼ੁਰੂ ਕਰੋ',
    notifBlockedTitle: 'ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ ਅਲਰਟ ਬਲੌਕ ਹਨ',
    notifBlockedDesc:
      'ਤੁਰੰਤ ਅਲਰਟ ਪਾਉਣ ਲਈ ਆਪਣੇ ਬ੍ਰਾਊਜ਼ਰ ਦੀਆਂ ਸਾਈਟ ਸੈਟਿੰਗਾਂ ਵਿੱਚ {brand} ਲਈ ਸੂਚਨਾਵਾਂ ਦੀ ਇਜਾਜ਼ਤ ਦਿਓ।',
    notifIosTitle: 'ਅਲਰਟ ਲਈ ਹੋਮ ਸਕ੍ਰੀਨ ਵਿੱਚ ਸ਼ਾਮਲ ਕਰੋ',
    notifIosDesc:
      'iPhone ਅਤੇ iPad ਉੱਤੇ Share → Add to Home Screen ਚੁਣੋ ਤਾਂ ਜੋ {brand} ਹੋਮ ਸਕ੍ਰੀਨ ਬੈਜ ਅਤੇ ਅਲਰਟ ਦਿਖਾ ਸਕੇ।',
    notifUnsupportedDesc:
      'ਇਸ ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ ਸਿਸਟਮ ਸੂਚਨਾਵਾਂ ਉਪਲਬਧ ਨਹੀਂ ਹਨ; ਖੁੱਲ੍ਹੇ ਰਹਿਣ ਦੌਰਾਨ ਲਾਈਵ ਬੈਨਰ ਅਤੇ ਟੈਬ ਬੈਜ ਦਿਖਾਈ ਦੇਣਗੇ।',
    notifLaterBtn: 'ਹੁਣ ਨਹੀਂ',
  },
  or: {
    notifToastTitle: 'ନୂଆ କନେକ୍ସନ୍ ଅନୁରୋଧ',
    notifToastBody: '{name} ଆପଣଙ୍କୁ ଆଗ୍ରହ ଅନୁରୋଧ ପଠାଇଛନ୍ତି',
    notifViewBtn: 'ଦେଖନ୍ତୁ',
    notifOsTitle: '{brand} · କନେକ୍ସନ୍ ଅନୁରୋଧ',
    notifOsBody: '{name} କନେକ୍ସନ୍ ଅନୁରୋଧ ପଠାଇଛନ୍ତି। ଦେଖିବାକୁ ଟ୍ୟାପ୍ କରନ୍ତୁ।',
    notifCardTitle: 'କନେକ୍ସନ୍ ଆଲର୍ଟ',
    notifCardDescDefault:
      'କୌଣସି ଯାଞ୍ଚିତ ମ୍ୟାଚ୍ କନେକ୍ସନ୍ ଅନୁରୋଧ ପଠାଇଲେ ତୁରନ୍ତ ବ୍ରାଉଜର୍ ଏବଂ ଡିଭାଇସ୍ ଆଲର୍ଟ ପାଆନ୍ତୁ।',
    notifEnableBtn: 'ଆଲର୍ଟ ଚାଲୁ କରନ୍ତୁ',
    notifEnablingBtn: 'ଚାଲୁ ହେଉଛି...',
    notifActiveBadge: 'ଆଲର୍ଟ ସକ୍ରିୟ ଅଛି',
    notifActiveDesc: 'ନୂଆ ଅନୁରୋଧ ପାଇଁ ଡିଭାଇସ୍ ଆଲର୍ଟ ଏବଂ ବ୍ୟାଜ୍ ସକ୍ରିୟ ଅଛି।',
    notifPausedBadge: 'ଆଲର୍ଟ ବିରତିରେ ଅଛି',
    notifPausedDesc: 'ଏଠାରେ ଡିଭାଇସ୍ ଆଲର୍ଟ ବିରତିରେ ଅଛି। ଆପଣଙ୍କ କନେକ୍ସନ୍ ବ୍ୟାଜ୍ ତଥାପି ଅପଡେଟ୍ ହେବ।',
    notifPauseBtn: 'ରୋକନ୍ତୁ',
    notifResumeBtn: 'ପୁଣି ଆରମ୍ଭ କରନ୍ତୁ',
    notifBlockedTitle: 'ବ୍ରାଉଜରରେ ଆଲର୍ଟ ବ୍ଲକ୍ ଅଛି',
    notifBlockedDesc:
      'ତୁରନ୍ତ ଆଲର୍ଟ ପାଇବା ପାଇଁ ଆପଣଙ୍କ ବ୍ରାଉଜର୍ ସାଇଟ୍ ସେଟିଂସ୍‌ରେ {brand} ପାଇଁ ବିଜ୍ଞପ୍ତି ଅନୁମତି ଦିଅନ୍ତୁ।',
    notifIosTitle: 'ଆଲର୍ଟ ପାଇଁ ହୋମ୍ ସ୍କ୍ରିନରେ ଯୋଡ଼ନ୍ତୁ',
    notifIosDesc:
      'iPhone ଏବଂ iPad ରେ Share → Add to Home Screen ବାଛନ୍ତୁ ଯେପରି {brand} ହୋମ୍ ସ୍କ୍ରିନ୍ ବ୍ୟାଜ୍ ଏବଂ ଆଲର୍ଟ ଦେଖାଇପାରିବ।',
    notifUnsupportedDesc:
      'ଏହି ବ୍ରାଉଜରରେ ସିଷ୍ଟମ୍ ବିଜ୍ଞପ୍ତି ଉପଲବ୍ଧ ନାହିଁ; ଖୋଲା ଥିବାବେଳେ ଲାଇଭ୍ ବ୍ୟାନର୍ ଏବଂ ଟ୍ୟାବ୍ ବ୍ୟାଜ୍ ଦେଖାଯିବ।',
    notifLaterBtn: 'ଏବେ ନୁହେଁ',
  },
  as: {
    notifToastTitle: 'নতুন কানেকশ্যন অনুৰোধ',
    notifToastBody: '{name}-এ আপোনালৈ আগ্ৰহ অনুৰোধ পঠিয়াইছে',
    notifViewBtn: 'চাওক',
    notifOsTitle: '{brand} · কানেকশ্যন অনুৰোধ',
    notifOsBody: '{name}-এ কানেকশ্যন অনুৰোধ পঠিয়াইছে। চাবলৈ টেপ কৰক।',
    notifCardTitle: 'কানেকশ্যন এলাৰ্ট',
    notifCardDescDefault:
      'কোনো সত্যাপিত মিলে কানেকশ্যন অনুৰোধ পঠিয়ালে তৎক্ষণাত ব্ৰাউজাৰ আৰু ডিভাইচ এলাৰ্ট পাওক।',
    notifEnableBtn: 'এলাৰ্ট অন কৰক',
    notifEnablingBtn: 'অন হৈ আছে...',
    notifActiveBadge: 'এলাৰ্ট সক্ৰিয়',
    notifActiveDesc: 'নতুন অনুৰোধৰ বাবে ডিভাইচ এলাৰ্ট আৰু বেজ সক্ৰিয় আছে।',
    notifPausedBadge: 'এলাৰ্ট বিৰতিত আছে',
    notifPausedDesc: 'ইয়াত ডিভাইচ এলাৰ্ট বিৰতিত আছে। আপোনাৰ কানেকশ্যন বেজ তথাপিও আপডেট হ’ব।',
    notifPauseBtn: 'ৰখাওক',
    notifResumeBtn: 'পুনৰ আৰম্ভ কৰক',
    notifBlockedTitle: 'ব্ৰাউজাৰত এলাৰ্ট ব্লক কৰা আছে',
    notifBlockedDesc:
      'তৎক্ষণাত এলাৰ্ট পাবলৈ আপোনাৰ ব্ৰাউজাৰ চাইট ছেটিংছত {brand}-ৰ বাবে জাননী অনুমতি দিয়ক।',
    notifIosTitle: 'এলাৰ্টৰ বাবে হোম স্ক্ৰীনত যোগ কৰক',
    notifIosDesc:
      'iPhone আৰু iPad-ত Share → Add to Home Screen বাছক যাতে {brand}-এ হোম স্ক্ৰীন বেজ আৰু এলাৰ্ট দেখুৱাব পাৰে।',
    notifUnsupportedDesc:
      'এই ব্ৰাউজাৰত ছিষ্টেম জাননী উপলব্ধ নহয়; খোলা থাকোঁতে লাইভ বেনাৰ আৰু টেব বেজ দেখা যাব।',
    notifLaterBtn: 'এতিয়া নহয়',
  },
  ur: {
    notifToastTitle: 'نئی کنکشن درخواست',
    notifToastBody: '{name} نے آپ کو دلچسپی کی درخواست بھیجی ہے',
    notifViewBtn: 'دیکھیں',
    notifOsTitle: '{brand} · کنکشن درخواست',
    notifOsBody: '{name} نے کنکشن درخواست بھیجی ہے۔ دیکھنے کے لیے ٹیپ کریں۔',
    notifCardTitle: 'کنکشن الرٹس',
    notifCardDescDefault:
      'جب کوئی تصدیق شدہ میچ کنکشن درخواست بھیجے تو فوری براؤزر اور ڈیوائس الرٹس حاصل کریں۔',
    notifEnableBtn: 'الرٹس آن کریں',
    notifEnablingBtn: 'آن ہو رہا ہے...',
    notifActiveBadge: 'الرٹس فعال ہیں',
    notifActiveDesc: 'نئی درخواستوں کے لیے ڈیوائس الرٹس اور بیجز فعال ہیں۔',
    notifPausedBadge: 'الرٹس رکے ہوئے ہیں',
    notifPausedDesc: 'یہاں ڈیوائس الرٹس رکے ہوئے ہیں۔ آپ کا کنکشن بیج پھر بھی اپ ڈیٹ ہوگا۔',
    notifPauseBtn: 'روکیں',
    notifResumeBtn: 'دوبارہ شروع کریں',
    notifBlockedTitle: 'براؤزر میں الرٹس بلاک ہیں',
    notifBlockedDesc:
      'فوری الرٹس پانے کے لیے اپنے براؤزر کی سائٹ سیٹنگز میں {brand} کے لیے اطلاعات کی اجازت دیں۔',
    notifIosTitle: 'الرٹس کے لیے ہوم اسکرین پر شامل کریں',
    notifIosDesc:
      'iPhone اور iPad پر Share → Add to Home Screen منتخب کریں تاکہ {brand} ہوم اسکرین بیجز اور الرٹس دکھا سکے۔',
    notifUnsupportedDesc:
      'اس براؤزر میں سسٹم اطلاعات دستیاب نہیں ہیں؛ ایپ کھلی ہونے پر لائیو بینرز اور ٹیب بیجز نظر آئیں گے۔',
    notifLaterBtn: 'ابھی نہیں',
  },
};
