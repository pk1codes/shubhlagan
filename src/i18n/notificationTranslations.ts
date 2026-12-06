import type { LanguageCode } from './languages';

export const enNotifications = {
  notifToastTitle: 'New connection request',
  notifToastBody: '{name} sent you an interest request',
  notifViewBtn: 'View',
  notifOsTitle: '{brand} · Connection Request',
  notifOsBody: '{name} sent a connection request. Tap to view.',
  notifCardTitle: 'Connection Alerts',
  notifCardDescDefault:
    'Get instant alerts when someone sends you a connection request.',
  notifEnableBtn: 'Turn On Alerts',
  notifEnablingBtn: 'Enabling...',
  notifActiveBadge: 'Alerts active',
  notifActiveDesc: 'You will receive alerts for incoming connection requests.',
  notifPausedBadge: 'Alerts paused',
  notifPausedDesc: 'Instant alerts are paused. New requests will still show inside Connections.',
  notifPauseBtn: 'Pause',
  notifResumeBtn: 'Resume',
  notifBlockedTitle: 'Alerts are turned off',
  notifBlockedDesc:
    'Allow notifications in your phone or browser settings for {brand} to receive instant alerts.',
  notifIosTitle: 'Add to Home Screen for Alerts',
  notifIosDesc:
    'On iPhone & iPad, tap Share then Add to Home Screen so {brand} can show Home Screen badges and alerts.',
  notifUnsupportedDesc:
    'Instant alerts appear inside the app whenever it is open.',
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
      'जब कोई आपको कनेक्शन अनुरोध भेजे, तो तुरंत अलर्ट पाएं।',
    notifEnableBtn: 'अलर्ट चालू करें',
    notifEnablingBtn: 'चालू हो रहा है...',
    notifActiveBadge: 'अलर्ट चालू हैं',
    notifActiveDesc: 'नए कनेक्शन अनुरोधों के लिए तुरंत अलर्ट सक्रिय हैं।',
    notifPausedBadge: 'अलर्ट रुके हुए हैं',
    notifPausedDesc: 'तुरंत अलर्ट रुके हैं। नए अनुरोध फिर भी कनेक्शन में दिखेंगे।',
    notifPauseBtn: 'रोकें',
    notifResumeBtn: 'फिर शुरू करें',
    notifBlockedTitle: 'अलर्ट बंद हैं',
    notifBlockedDesc:
      'तुरंत अलर्ट पाने के लिए अपने फ़ोन या ब्राउज़र की सेटिंग्स में {brand} के लिए सूचनाएं चालू करें।',
    notifIosTitle: 'अलर्ट के लिए होम स्क्रीन पर जोड़ें',
    notifIosDesc:
      'iPhone और iPad पर Share → Add to Home Screen चुनें ताकि {brand} होम स्क्रीन बैज और अलर्ट दिखा सके।',
    notifUnsupportedDesc:
      'ऐप खुला रहने पर नए अनुरोधों के अलर्ट यहीं दिखाई देंगे।',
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
      'কেউ আপনাকে কানেকশন অনুরোধ পাঠালে সাথে সাথে অ্যালার্ট পান।',
    notifEnableBtn: 'অ্যালার্ট চালু করুন',
    notifEnablingBtn: 'চালু হচ্ছে...',
    notifActiveBadge: 'অ্যালার্ট সক্রিয়',
    notifActiveDesc: 'নতুন কানেকশন অনুরোধের জন্য তাৎক্ষণিক অ্যালার্ট সক্রিয় আছে।',
    notifPausedBadge: 'অ্যালার্ট বিরতিতে',
    notifPausedDesc: 'তাৎক্ষণিক অ্যালার্ট বিরতিতে আছে। নতুন অনুরোধ কানেকশনে দেখা যাবে।',
    notifPauseBtn: 'থামান',
    notifResumeBtn: 'আবার চালু করুন',
    notifBlockedTitle: 'অ্যালার্ট বন্ধ আছে',
    notifBlockedDesc:
      'তাৎক্ষণিক অ্যালার্ট পেতে ফোন বা ব্রাউজার সেটিংসে {brand}-এর জন্য নোটিফিকেশন চালু করুন।',
    notifIosTitle: 'অ্যালার্টের জন্য হোম স্ক্রিনে যোগ করুন',
    notifIosDesc:
      'iPhone ও iPad-এ Share → Add to Home Screen ব্যবহার করুন যাতে {brand} হোম স্ক্রিন ব্যাজ ও অ্যালার্ট দেখাতে পারে।',
    notifUnsupportedDesc:
      'অ্যাপ খোলা থাকলে নতুন অনুরোধের অ্যালার্ট ভেতরেই দেখা যাবে।',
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
      'कोणी तुम्हाला कनेक्शन विनंती पाठवल्यास त्वरित अलर्ट मिळवा.',
    notifEnableBtn: 'अलर्ट सुरू करा',
    notifEnablingBtn: 'सुरू होत आहे...',
    notifActiveBadge: 'अलर्ट सुरू आहेत',
    notifActiveDesc: 'नवीन कनेक्शन विनंत्यांसाठी त्वरित अलर्ट सुरू आहेत.',
    notifPausedBadge: 'अलर्ट थांबवले आहेत',
    notifPausedDesc: 'त्वरित अलर्ट थांबवले आहेत. नवीन विनंत्या कनेक्शनमध्ये दिसतील.',
    notifPauseBtn: 'थांबवा',
    notifResumeBtn: 'पुन्हा सुरू करा',
    notifBlockedTitle: 'अलर्ट बंद आहेत',
    notifBlockedDesc:
      'त्वरित अलर्ट मिळवण्यासाठी फोन किंवा ब्राउझर सेटिंग्जमध्ये {brand} साठी सूचना सुरू करा.',
    notifIosTitle: 'अलर्टसाठी होम स्क्रीनवर जोडा',
    notifIosDesc:
      'iPhone आणि iPad वर Share → Add to Home Screen निवडा जेणेकरून {brand} होम स्क्रीन बॅज आणि अलर्ट दाखवू शकेल.',
    notifUnsupportedDesc:
      'अ‍ॅप उघडे असताना नवीन विनंत्यांचे अलर्ट आतमध्ये दिसतील.',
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
      'ఎవరైనా మీకు కనెక్షన్ అభ్యర్థన పంపినప్పుడు వెంటనే అలర్ట్‌లు పొందండి.',
    notifEnableBtn: 'అలర్ట్‌లు ఆన్ చేయండి',
    notifEnablingBtn: 'ఆన్ అవుతోంది...',
    notifActiveBadge: 'అలర్ట్‌లు ఆన్‌లో ఉన్నాయి',
    notifActiveDesc: 'కొత్త కనెక్షన్ అభ్యర్థనల కోసం తక్షణ అలర్ట్‌లు సక్రియంగా ఉన్నాయి.',
    notifPausedBadge: 'అలర్ట్‌లు ఆపబడ్డాయి',
    notifPausedDesc: 'తక్షణ అలర్ట్‌లు ఆపబడ్డాయి. కొత్త అభ్యర్థనలు కనెక్షన్స్‌లో కనిపిస్తాయి.',
    notifPauseBtn: 'ఆపు',
    notifResumeBtn: 'తిరిగి ప్రారంభించు',
    notifBlockedTitle: 'అలర్ట్‌లు ఆఫ్‌లో ఉన్నాయి',
    notifBlockedDesc:
      'వెంటనే అలర్ట్‌లు పొందడానికి మీ ఫోన్ లేదా బ్రౌజర్ సెట్టింగ్స్‌లో {brand} కోసం నోటిఫికేషన్‌లను అనుమతించండి.',
    notifIosTitle: 'అలర్ట్‌ల కోసం హోమ్ స్క్రీన్‌కు జోడించండి',
    notifIosDesc:
      'iPhone & iPad లో Share → Add to Home Screen నొక్కండి, తద్వారా {brand} హోమ్ స్క్రీన్ బ్యాడ్జ్‌లు మరియు అలర్ట్‌లను చూపగలదు.',
    notifUnsupportedDesc:
      'యాప్ తెరిచి ఉన్నప్పుడు కొత్త అభ్యర్థనల అలర్ట్‌లు లోపలే కనిపిస్తాయి.',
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
      'யாரேனும் உங்களுக்கு இணைப்பு கோரிக்கை அனுப்பும்போது உடனடி அறிவிப்புகளைப் பெறுங்கள்.',
    notifEnableBtn: 'அறிவிப்புகளை இயக்கு',
    notifEnablingBtn: 'இயக்குகிறது...',
    notifActiveBadge: 'அறிவிப்புகள் செயலில் உள்ளன',
    notifActiveDesc: 'புதிய இணைப்பு கோரிக்கைகளுக்கான உடனடி அறிவிப்புகள் செயலில் உள்ளன.',
    notifPausedBadge: 'அறிவிப்புகள் இடைநிறுத்தப்பட்டன',
    notifPausedDesc: 'உடனடி அறிவிப்புகள் நிறுத்தப்பட்டுள்ளன. புதிய கோரிக்கைகள் இணைப்புகளில் தெரியும்.',
    notifPauseBtn: 'நிறுத்து',
    notifResumeBtn: 'தொடர்',
    notifBlockedTitle: 'அறிவிப்புகள் முடக்கப்பட்டுள்ளன',
    notifBlockedDesc:
      'உடனடி அறிவிப்புகளைப் பெற உங்கள் தொலைபேசி அல்லது உலாவி அமைப்புகளில் {brand}-க்கு அறிவிப்புகளை அனுமதிக்கவும்.',
    notifIosTitle: 'அறிவிப்புகளுக்கு முகப்புத் திரையில் சேர்க்கவும்',
    notifIosDesc:
      'iPhone & iPad-இல் Share → Add to Home Screen தட்டவும்; அப்போது {brand} முகப்புத் திரை பேட்ஜ்கள் மற்றும் அறிவிப்புகளைக் காட்ட முடியும்.',
    notifUnsupportedDesc:
      'செயலி திறந்திருக்கும்போது புதிய கோரிக்கை அறிவிப்புகள் உள்ளேயே தோன்றும்.',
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
      'જ્યારે કોઈ તમને કનેક્શન વિનંતી મોકલે ત્યારે તરત અલર્ટ મેળવો.',
    notifEnableBtn: 'અલર્ટ ચાલુ કરો',
    notifEnablingBtn: 'ચાલુ થઈ રહ્યું છે...',
    notifActiveBadge: 'અલર્ટ સક્રિય છે',
    notifActiveDesc: 'નવી કનેક્શન વિનંતીઓ માટે તરત અલર્ટ સક્રિય છે.',
    notifPausedBadge: 'અલર્ટ થોભાવેલા છે',
    notifPausedDesc: 'તરત અલર્ટ થોભાવેલા છે. નવી વિનંતીઓ કનેક્શનમાં દેખાશે.',
    notifPauseBtn: 'થોભાવો',
    notifResumeBtn: 'ફરી શરૂ કરો',
    notifBlockedTitle: 'અલર્ટ બંધ છે',
    notifBlockedDesc:
      'ત્વરિત અલર્ટ મેળવવા માટે તમારા ફોન અથવા બ્રાઉઝર સેટિંગ્સમાં {brand} માટે સૂચનાઓને મંજૂરી આપો.',
    notifIosTitle: 'અલર્ટ માટે હોમ સ્ક્રીન પર ઉમેરો',
    notifIosDesc:
      'iPhone અને iPad પર Share → Add to Home Screen પસંદ કરો જેથી {brand} હોમ સ્ક્રીન બેજ અને અલર્ટ બતાવી શકે.',
    notifUnsupportedDesc:
      'એપ ખુલ્લી હોય ત્યારે નવી વિનંતીઓના અલર્ટ અંદર દેખાશે.',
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
      'ಯಾರಾದರೂ ನಿಮಗೆ ಸಂಪರ್ಕ ವಿನಂತಿ ಕಳುಹಿಸಿದಾಗ ತಕ್ಷಣ ಎಚ್ಚರಿಕೆಗಳನ್ನು ಪಡೆಯಿರಿ.',
    notifEnableBtn: 'ಎಚ್ಚರಿಕೆ ಆನ್ ಮಾಡಿ',
    notifEnablingBtn: 'ಆನ್ ಆಗುತ್ತಿದೆ...',
    notifActiveBadge: 'ಎಚ್ಚರಿಕೆಗಳು ಸಕ್ರಿಯವಾಗಿವೆ',
    notifActiveDesc: 'ಹೊಸ ಸಂಪರ್ಕ ವಿನಂತಿಗಳಿಗೆ ತಕ್ಷಣದ ಎಚ್ಚರಿಕೆಗಳು ಸಕ್ರಿಯವಾಗಿವೆ.',
    notifPausedBadge: 'ಎಚ್ಚರಿಕೆಗಳು ವಿರಾಮದಲ್ಲಿವೆ',
    notifPausedDesc: 'ತಕ್ಷಣದ ಎಚ್ಚರಿಕೆಗಳನ್ನು ವಿರಾಮಗೊಳಿಸಲಾಗಿದೆ. ಹೊಸ ವಿನಂತಿಗಳು ಸಂಪರ್ಕಗಳಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ.',
    notifPauseBtn: 'ವಿರಾಮಗೊಳಿಸಿ',
    notifResumeBtn: 'ಮತ್ತೆ ಆರಂಭಿಸಿ',
    notifBlockedTitle: 'ಎಚ್ಚರಿಕೆಗಳು ಆಫ್ ಆಗಿವೆ',
    notifBlockedDesc:
      'ತಕ್ಷಣದ ಎಚ್ಚರಿಕೆಗಳನ್ನು ಪಡೆಯಲು ನಿಮ್ಮ ಫೋನ್ ಅಥವಾ ಬ್ರೌಸರ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳಲ್ಲಿ {brand} ಗಾಗಿ ಸೂಚನೆಗಳನ್ನು ಅನುಮತಿಸಿ.',
    notifIosTitle: 'ಎಚ್ಚರಿಕೆಗಳಿಗಾಗಿ ಹೋಮ್ ಸ್ಕ್ರೀನ್‌ಗೆ ಸೇರಿಸಿ',
    notifIosDesc:
      'iPhone ಮತ್ತು iPad ನಲ್ಲಿ Share → Add to Home Screen ಟ್ಯಾಪ್ ಮಾಡಿ ಇದರಿಂದ {brand} ಹೋಮ್ ಸ್ಕ್ರೀನ್ ಬ್ಯಾಡ್ಜ್‌ಗಳು ಮತ್ತು ಎಚ್ಚರಿಕೆಗಳನ್ನು ತೋರಿಸಬಹುದು.',
    notifUnsupportedDesc:
      'ಆ್ಯಪ್ ತೆರೆದಿರುವಾಗ ಹೊಸ ವಿನಂತಿಗಳ ಎಚ್ಚರಿಕೆಗಳು ಒಳಗೆ ಕಾಣಿಸುತ್ತವೆ.',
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
      'ആരെങ്കിലും നിങ്ങൾക്ക് കണക്ഷൻ അഭ്യർത്ഥന അയക്കുമ്പോൾ ഉടൻ അലർട്ടുകൾ നേടുക.',
    notifEnableBtn: 'അലർട്ടുകൾ ഓൺ ചെയ്യുക',
    notifEnablingBtn: 'ഓൺ ചെയ്യുന്നു...',
    notifActiveBadge: 'അലർട്ടുകൾ സജീവമാണ്',
    notifActiveDesc: 'പുതിയ കണക്ഷൻ അഭ്യർത്ഥനകൾക്കായി ഉടനടി അലർട്ടുകൾ സജീവമാണ്.',
    notifPausedBadge: 'അലർട്ടുകൾ താൽക്കാലികമായി നിർത്തി',
    notifPausedDesc: 'ഉടനടി അലർട്ടുകൾ നിർത്തിവച്ചിരിക്കുന്നു. പുതിയ അഭ്യർത്ഥനകൾ കണക്ഷനുകളിൽ കാണാം.',
    notifPauseBtn: 'താൽക്കാലികമായി നിർത്തുക',
    notifResumeBtn: 'പുനരാരംഭിക്കുക',
    notifBlockedTitle: 'അലർട്ടുകൾ ഓഫാണ്',
    notifBlockedDesc:
      'ഉടനടി അലർട്ടുകൾ ലഭിക്കാൻ നിങ്ങളുടെ ഫോൺ അല്ലെങ്കിൽ ബ്രൗസർ ക്രമീകരണങ്ങളിൽ {brand}-നായി അറിയിപ്പുകൾ അനുവദിക്കുക.',
    notifIosTitle: 'അലർട്ടുകൾക്കായി ഹോം സ്ക്രീനിലേക്ക് ചേർക്കുക',
    notifIosDesc:
      'iPhone & iPad-ൽ Share → Add to Home Screen തിരഞ്ഞെടുക്കുക, അതിലൂടെ {brand}-ന് ഹോം സ്ക്രീൻ ബാഡ്ജുകളും അലർട്ടുകളും കാണിക്കാനാകും.',
    notifUnsupportedDesc:
      'ആപ്പ് തുറന്നിരിക്കുമ്പോൾ പുതിയ അഭ്യർത്ഥനകളുടെ അലർട്ടുകൾ ഉള്ളിൽ കാണിക്കും.',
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
      'ਜਦੋਂ ਕੋਈ ਤੁਹਾਨੂੰ ਕਨੈਕਸ਼ਨ ਬੇਨਤੀ ਭੇਜੇ ਤਾਂ ਤੁਰੰਤ ਅਲਰਟ ਪਾਓ।',
    notifEnableBtn: 'ਅਲਰਟ ਚਾਲੂ ਕਰੋ',
    notifEnablingBtn: 'ਚਾਲੂ ਹੋ ਰਿਹਾ ਹੈ...',
    notifActiveBadge: 'ਅਲਰਟ ਸਰਗਰਮ ਹਨ',
    notifActiveDesc: 'ਨਵੀਆਂ ਕਨੈਕਸ਼ਨ ਬੇਨਤੀਆਂ ਲਈ ਤੁਰੰਤ ਅਲਰਟ ਸਰਗਰਮ ਹਨ।',
    notifPausedBadge: 'ਅਲਰਟ ਰੋਕੇ ਗਏ ਹਨ',
    notifPausedDesc: 'ਤੁਰੰਤ ਅਲਰਟ ਰੋਕੇ ਗਏ ਹਨ। ਨਵੀਆਂ ਬੇਨਤੀਆਂ ਕਨੈਕਸ਼ਨਾਂ ਵਿੱਚ ਦਿਖਣਗੀਆਂ।',
    notifPauseBtn: 'ਰੋਕੋ',
    notifResumeBtn: 'ਮੁੜ ਸ਼ੁਰੂ ਕਰੋ',
    notifBlockedTitle: 'ਅਲਰਟ ਬੰਦ ਹਨ',
    notifBlockedDesc:
      'ਤੁਰੰਤ ਅਲਰਟ ਪਾਉਣ ਲਈ ਆਪਣੇ ਫ਼ੋਨ ਜਾਂ ਬ੍ਰਾਊਜ਼ਰ ਸੈਟਿੰਗਾਂ ਵਿੱਚ {brand} ਲਈ ਸੂਚਨਾਵਾਂ ਦੀ ਇਜਾਜ਼ਤ ਦਿਓ।',
    notifIosTitle: 'ਅਲਰਟ ਲਈ ਹੋਮ ਸਕ੍ਰੀਨ ਵਿੱਚ ਸ਼ਾਮਲ ਕਰੋ',
    notifIosDesc:
      'iPhone ਅਤੇ iPad ਉੱਤੇ Share → Add to Home Screen ਚੁਣੋ ਤਾਂ ਜੋ {brand} ਹੋਮ ਸਕ੍ਰੀਨ ਬੈਜ ਅਤੇ ਅਲਰਟ ਦਿਖਾ ਸਕੇ।',
    notifUnsupportedDesc:
      'ਐਪ ਖੁੱਲ੍ਹੇ ਰਹਿਣ ਦੌਰਾਨ ਨਵੀਆਂ ਬੇਨਤੀਆਂ ਦੇ ਅਲਰਟ ਅੰਦਰ ਹੀ ਦਿਖਾਈ ਦੇਣਗੇ।',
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
      'କେହି ଆପଣଙ୍କୁ କନେକ୍ସନ୍ ଅନୁରୋଧ ପଠାଇଲେ ତୁରନ୍ତ ଆଲର୍ଟ ପାଆନ୍ତୁ।',
    notifEnableBtn: 'ଆଲର୍ଟ ଚାଲୁ କରନ୍ତୁ',
    notifEnablingBtn: 'ଚାଲୁ ହେଉଛି...',
    notifActiveBadge: 'ଆଲର୍ଟ ସକ୍ରିୟ ଅଛି',
    notifActiveDesc: 'ନୂଆ କନେକ୍ସନ୍ ଅନୁରୋଧ ପାଇଁ ତୁରନ୍ତ ଆଲର୍ଟ ସକ୍ରିୟ ଅଛି।',
    notifPausedBadge: 'ଆଲର୍ଟ ବିରତିରେ ଅଛି',
    notifPausedDesc: 'ତୁରନ୍ତ ଆଲର୍ଟ ବିରତିରେ ଅଛି। ନୂଆ ଅନୁରୋଧ କନେକ୍ସନ୍‌ରେ ଦେଖାଯିବ।',
    notifPauseBtn: 'ରୋକନ୍ତୁ',
    notifResumeBtn: 'ପୁଣି ଆରମ୍ଭ କରନ୍ତୁ',
    notifBlockedTitle: 'ଆଲର୍ଟ ବନ୍ଦ ଅଛି',
    notifBlockedDesc:
      'ତୁରନ୍ତ ଆଲର୍ଟ ପାଇବା ପାଇଁ ଆପଣଙ୍କ ଫୋନ୍ କିମ୍ବା ବ୍ରାଉଜର୍ ସେଟିଂସ୍‌ରେ {brand} ପାଇଁ ବିଜ୍ଞପ୍ତି ଅନୁମତି ଦିଅନ୍ତୁ।',
    notifIosTitle: 'ଆଲର୍ଟ ପାଇଁ ହୋମ୍ ସ୍କ୍ରିନରେ ଯୋଡ଼ନ୍ତୁ',
    notifIosDesc:
      'iPhone ଏବଂ iPad ରେ Share → Add to Home Screen ବାଛନ୍ତୁ ଯେପରି {brand} ହୋମ୍ ସ୍କ୍ରିନ୍ ବ୍ୟାଜ୍ ଏବଂ ଆଲର୍ଟ ଦେଖାଇପାରିବ।',
    notifUnsupportedDesc:
      'ଆପ୍ ଖୋଲା ଥିବାବେଳେ ନୂଆ ଅନୁରୋଧର ଆଲର୍ଟ ଭିତରେ ଦେଖାଯିବ।',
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
      'কোনোবাই আপোনালৈ কানেকশ্যন অনুৰোধ পঠিয়ালে তৎক্ষণাত এলাৰ্ট পাওক।',
    notifEnableBtn: 'এলাৰ্ট অন কৰক',
    notifEnablingBtn: 'অন হৈ আছে...',
    notifActiveBadge: 'এলাৰ্ট সক্ৰিয়',
    notifActiveDesc: 'নতুন কানেকশ্যন অনুৰোধৰ বাবে তৎক্ষণাত এলাৰ্ট সক্ৰিয় আছে।',
    notifPausedBadge: 'এলাৰ্ট বিৰতিত আছে',
    notifPausedDesc: 'তৎক্ষণাত এলাৰ্ট বিৰতিত আছে। নতুন অনুৰোধ কানেকশ্যনত দেখা যাব।',
    notifPauseBtn: 'ৰখাওক',
    notifResumeBtn: 'পুনৰ আৰম্ভ কৰক',
    notifBlockedTitle: 'এলাৰ্ট বন্ধ আছে',
    notifBlockedDesc:
      'তৎক্ষণাত এলাৰ্ট পাবলৈ আপোনাৰ ফোন বা ব্ৰাউজাৰ ছেটিংছত {brand}-ৰ বাবে জাননী অনুমতি দিয়ক।',
    notifIosTitle: 'এলাৰ্টৰ বাবে হোম স্ক্ৰীনত যোগ কৰক',
    notifIosDesc:
      'iPhone আৰু iPad-ত Share → Add to Home Screen বাছক যাতে {brand}-এ হোম স্ক্ৰীন বেজ আৰু এলাৰ্ট দেখুৱাব পাৰে।',
    notifUnsupportedDesc:
      'এপ খোলা থাকোঁতে নতুন অনুৰোধৰ এলাৰ্ট ভিতৰতে দেখা যাব।',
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
      'جب کوئی آپ کو کنکشن درخواست بھیجے تو فوری الرٹس حاصل کریں۔',
    notifEnableBtn: 'الرٹس آن کریں',
    notifEnablingBtn: 'آن ہو رہا ہے...',
    notifActiveBadge: 'الرٹس فعال ہیں',
    notifActiveDesc: 'نئی کنکشن درخواستوں کے لیے فوری الرٹس فعال ہیں۔',
    notifPausedBadge: 'الرٹس رکے ہوئے ہیں',
    notifPausedDesc: 'فوری الرٹس رکے ہوئے ہیں۔ نئی درخواستیں کنکشنز میں نظر آئیں گی۔',
    notifPauseBtn: 'روکیں',
    notifResumeBtn: 'دوبارہ شروع کریں',
    notifBlockedTitle: 'الرٹس بند ہیں',
    notifBlockedDesc:
      'فوری الرٹس پانے کے لیے اپنے فون یا براؤزر کی سیٹنگز میں {brand} کے لیے اطلاعات کی اجازت دیں۔',
    notifIosTitle: 'الرٹس کے لیے ہوم اسکرین پر شامل کریں',
    notifIosDesc:
      'iPhone اور iPad پر Share → Add to Home Screen منتخب کریں تاکہ {brand} ہوم اسکرین بیجز اور الرٹس دکھا سکے۔',
    notifUnsupportedDesc:
      'ایپ کھلی ہونے پر نئی درخواستوں کے الرٹس اندر ہی نظر آئیں گے۔',
    notifLaterBtn: 'ابھی نہیں',
  },
};
