import { Language } from './types';

export type WhoNeedsHelp = 'myself' | 'someone_else' | 'multiple';
export type BreathingStatus = 'conscious_breathing' | 'unconscious_breathing' | 'not_breathing' | 'unsafe_unknown';
export type TriageEmergencyType = 'medical' | 'accident' | 'fire' | 'women' | 'crime' | 'disaster';

export interface StepOption<T extends string> {
  id: T;
  label: Record<Language, string>;
  description: Record<Language, string>;
  badge?: Record<Language, string>;
  iconName: string;
  themeColor: string;
}

export interface TriageResult {
  primaryHelpline: string;
  primaryLabel: Record<Language, string>;
  secondaryHelpline?: string;
  secondaryLabel?: Record<Language, string>;
  severity: 'critical' | 'urgent' | 'warning';
  title: Record<Language, string>;
  subtitle: Record<Language, string>;
  badge: Record<Language, string>;
  firstAidSteps: Record<Language, string[]>;
  criticalWarning: Record<Language, string>;
  safetyTip: Record<Language, string>;
  emergencySmsTemplate: Record<Language, string>;
}

export const whoNeedsHelpOptions: StepOption<WhoNeedsHelp>[] = [
  {
    id: 'myself',
    label: {
      en: 'Myself',
      hi: 'मैं खुद (स्वयं)',
      hinglish: 'Mujhe Khud Ko Help Chahiye'
    },
    description: {
      en: 'I am experiencing symptoms, injury, or feeling in danger.',
      hi: 'मैं खुद घायल हूं, अस्वस्थ महसूस कर रहा हूं या खतरे में हूं।',
      hinglish: 'Main injured hoon, tabiyat theek nahi hai ya danger mein hoon.'
    },
    badge: {
      en: 'Personal Safety',
      hi: 'व्यक्तिगत सहायता',
      hinglish: 'Personal'
    },
    iconName: 'User',
    themeColor: 'red'
  },
  {
    id: 'someone_else',
    label: {
      en: 'Someone Else (Single Person)',
      hi: 'कोई अन्य व्यक्ति (एक व्यक्ति)',
      hinglish: 'Kisi Aur Ke Liye (1 Person)'
    },
    description: {
      en: 'A family member, passenger, or bystander in need of immediate help.',
      hi: 'कोई परिजन, राहगीर या सहयात्री जिसे तुरंत मदद की आवश्यकता है।',
      hinglish: 'Family member, passenger ya passerby jisko madad chahiye.'
    },
    badge: {
      en: 'Bystander / Good Samaritan',
      hi: 'मददगार नागरिक',
      hinglish: 'Helper Assist'
    },
    iconName: 'UserCheck',
    themeColor: 'blue'
  },
  {
    id: 'multiple',
    label: {
      en: 'Multiple People / Crowd',
      hi: 'कई लोग / भीड़ (सामूहिक)',
      hinglish: 'Kayi Log / Crowd / Mass Emergency'
    },
    description: {
      en: 'Mass casualty, bus/train collision, fire outbreak, or building collapse.',
      hi: 'बड़ा हादसा, आगजनी, बस टक्कर या इमारत ढहने जैसी सामूहिक आपात स्थिति।',
      hinglish: 'Bada road accident, aag, building girna ya multiple log trap hain.'
    },
    badge: {
      en: 'High Priority Mass Dispatch',
      hi: 'सामूहिक बचाव प्राथमिकता',
      hinglish: 'Mass Dispatch'
    },
    iconName: 'Users',
    themeColor: 'amber'
  }
];

export const breathingStatusOptions: StepOption<BreathingStatus>[] = [
  {
    id: 'conscious_breathing',
    label: {
      en: 'Conscious & Breathing Normally',
      hi: 'होश में है और सांस सामान्य चल रही है',
      hinglish: 'Conscious Hai Aur Saans Chal Rahi Hai'
    },
    description: {
      en: 'Person can speak, eyes open, responds clearly to voice and touch.',
      hi: 'व्यक्ति बोल पा रहा है, आंखें खुली हैं और आवाज पर प्रतिक्रिया दे रहा है।',
      hinglish: 'Bol pa raha hai, aankhein khuli hain, response de raha hai.'
    },
    badge: {
      en: 'Stable Airway',
      hi: 'स्थिर स्थिति',
      hinglish: 'Stable'
    },
    iconName: 'HeartPulse',
    themeColor: 'emerald'
  },
  {
    id: 'unconscious_breathing',
    label: {
      en: 'Unconscious but Breathing',
      hi: 'बेहोश है परंतु सांस चल रही है',
      hinglish: 'Behosh Hai Par Saans Aa Rahi Hai'
    },
    description: {
      en: 'Unresponsive to voice or shaking, but chest visibly rises and falls.',
      hi: 'आवाज या हिलाने पर प्रतिक्रिया नहीं है, लेकिन सीना नियमित ऊपर-नीचे हो रहा है।',
      hinglish: 'Awaaz nahi sun raha, behosh hai par chest up-down ho rahi hai.'
    },
    badge: {
      en: 'Recovery Position Needed',
      hi: 'रिकवरी पोजीशन दें',
      hinglish: 'Turn to Side'
    },
    iconName: 'Activity',
    themeColor: 'amber'
  },
  {
    id: 'not_breathing',
    label: {
      en: 'NOT Breathing / Gasping / Cardiac Arrest',
      hi: 'सांस नहीं चल रही / तड़प रहा है (गंभीर)',
      hinglish: 'Saans Nahi Chal Rahi / Gasping (Cardiac Arrest)'
    },
    description: {
      en: 'No chest movement, blue lips, gasping agonal breaths, or sudden collapse.',
      hi: 'सांस पूरी तरह बंद है, होंठ नीले हैं या सीने में हलचल नहीं है। तुरंत सीपीआर चाहिए।',
      hinglish: 'Chest movement nahi hai, saans ruki hui hai. Instant CPR zaroori hai.'
    },
    badge: {
      en: '🚨 CRITICAL: START CPR NOW',
      hi: '🚨 तुरंत सीपीआर शुरू करें',
      hinglish: '🚨 CRITICAL: CPR Start Karein'
    },
    iconName: 'AlertOctagon',
    themeColor: 'red'
  },
  {
    id: 'unsafe_unknown',
    label: {
      en: 'Unsure / Unsafe to Approach',
      hi: 'अनिश्चित / पास जाना सुरक्षित नहीं',
      hinglish: 'Pata Nahi / Paas Jaana Khatarnak Hai'
    },
    description: {
      en: 'Active fire, electric shock danger, violent crowd, or inaccessible site.',
      hi: 'करंट, आग, हिंसक स्थिति या मलबे के कारण पास जाना जानलेवा हो सकता है।',
      hinglish: 'Current, live wire, aag ya violent situation ki wajah se door hain.'
    },
    badge: {
      en: 'Keep Safe Distance',
      hi: 'सुरक्षित दूरी रखें',
      hinglish: 'Stay Back'
    },
    iconName: 'ShieldAlert',
    themeColor: 'orange'
  }
];

export const emergencyTypeOptions: StepOption<TriageEmergencyType>[] = [
  {
    id: 'medical',
    label: {
      en: 'Medical / Cardiac / Stroke',
      hi: 'चिकित्सा / दिल का दौरा / बेहोशी',
      hinglish: 'Medical / Heart Attack / Health Emergency'
    },
    description: {
      en: 'Severe chest pain, breathlessness, seizure, bleeding, or sudden paralysis.',
      hi: 'सीने में तेज दर्द, सांस लेने में तकलीफ, दौरा या अचानक लकवा के लक्षण।',
      hinglish: 'Chest pain, saans phoolna, fits aana ya sudden severe bimari.'
    },
    badge: {
      en: 'Dial 108 / 112',
      hi: '108 / 112 डायल करें',
      hinglish: '108 / 112'
    },
    iconName: 'Ambulance',
    themeColor: 'red'
  },
  {
    id: 'accident',
    label: {
      en: 'Road Accident / Trauma',
      hi: 'सड़क दुर्घटना / गंभीर चोट',
      hinglish: 'Road Accident / Takkar / Fracture'
    },
    description: {
      en: 'Vehicle crash, pedestrian collision, severe bleeding, or trapped passenger.',
      hi: 'गाड़ी की टक्कर, बाइक हादसा, खून बहना या वाहन के अंदर फंसे घायल।',
      hinglish: 'Gadi ya bike accident, heavy bleeding ya passenger trap hona.'
    },
    badge: {
      en: 'Dial 112 Police & Ambulance',
      hi: '112 पुलिस व एम्बुलेंस',
      hinglish: '112 Direct'
    },
    iconName: 'Car',
    themeColor: 'amber'
  },
  {
    id: 'fire',
    label: {
      en: 'Fire Outbreak / Gas Leak',
      hi: 'आग / गैस सिलेंडर रिसाव',
      hinglish: 'Fire Outbreak / LPG Gas Leak'
    },
    description: {
      en: 'Flames in building/vehicle, smoke inhalation, LPG leak, or chemical fire.',
      hi: 'मकान, दुकान या वाहन में आग, धुएं से घुटन या रसोई गैस का रिसाव।',
      hinglish: 'Aag lagna, dhuan bharna ya cylinder gas leak hona.'
    },
    badge: {
      en: 'Dial 101 Fire Brigade',
      hi: '101 अग्निशमन सेवा',
      hinglish: '101 Fire'
    },
    iconName: 'Flame',
    themeColor: 'orange'
  },
  {
    id: 'women',
    label: {
      en: 'Women Safety / Distress',
      hi: 'महिला सुरक्षा / छेड़छाड़ / संकट',
      hinglish: 'Women Safety / Molestation / Threat'
    },
    description: {
      en: 'Harassment, stalking, domestic violence, threat in transit, or assault.',
      hi: 'छेड़छाड़, पीछा करना, घरेलू हिंसा, सुनसान रास्ते पर खतरा या हमला।',
      hinglish: 'Stalking, cab/auto mein safety threat ya violent situation.'
    },
    badge: {
      en: 'Dial 1091 Women Helpline',
      hi: '1091 महिला हेल्पलाइन',
      hinglish: '1091 / 112 PCR'
    },
    iconName: 'HeartHandshake',
    themeColor: 'pink'
  },
  {
    id: 'crime',
    label: {
      en: 'Crime / Robbery / Assault',
      hi: 'अपराध / लूटपाट / मारपीट / खतरा',
      hinglish: 'Crime / Loot / Physical Fight / Attack'
    },
    description: {
      en: 'Armed theft, physical brawl, trespass, kidnapping threat, or vandalism.',
      hi: 'हथियारबंद लूट, हमला, घर में घुसपैठ या जान से मारने की धमकी।',
      hinglish: 'Loot, hathiyar dikhana, physical assault ya dangerous attack.'
    },
    badge: {
      en: 'Dial 112 Police PCR',
      hi: '112 पुलिस नियंत्रण कक्ष',
      hinglish: '112 Police'
    },
    iconName: 'Shield',
    themeColor: 'indigo'
  },
  {
    id: 'disaster',
    label: {
      en: 'Disaster / Flood / Collapse',
      hi: 'आपदा / बाढ़ / इमारत ढहना',
      hinglish: 'Disaster / Flood / Building Collapse'
    },
    description: {
      en: 'Flash floods, structural collapse, earthquake damage, or electrocution risk.',
      hi: 'बाढ़ में घिरे लोग, छत गिरना, भूस्खलन या बिजली के खंभे टूटना।',
      hinglish: 'Pani bharna, deewar/chhat girna ya NDRF rescue zaroorat.'
    },
    badge: {
      en: 'Dial 1078 NDRF / 112',
      hi: '1078 एनडीआरएफ / 112',
      hinglish: '1078 / 112'
    },
    iconName: 'AlertTriangle',
    themeColor: 'cyan'
  }
];

export function getTriageResult(
  who: WhoNeedsHelp,
  breathing: BreathingStatus,
  emergencyType: TriageEmergencyType
): TriageResult {
  // If cardiac arrest / not breathing
  if (breathing === 'not_breathing') {
    return {
      primaryHelpline: '108',
      primaryLabel: {
        en: 'Call 108 (Ambulance & Cardiac Dispatch)',
        hi: '108 एम्बुलेंस व कार्डियक डिस्पैच को कॉल करें',
        hinglish: '108 Ambulance Call Karein (Cardiac Emergency)'
      },
      secondaryHelpline: '112',
      secondaryLabel: {
        en: 'Call 112 (National Emergency)',
        hi: '112 राष्ट्रीय आपातकाल',
        hinglish: '112 Unified Emergency'
      },
      severity: 'critical',
      badge: {
        en: '🚨 CODE RED: IMMEDIATE CPR REQUIRED',
        hi: '🚨 कोड रेड: तुरंत सीपीआर शुरू करें',
        hinglish: '🚨 CODE RED: Abhi CPR Start Karein'
      },
      title: {
        en: 'Unresponsive & Not Breathing - Start CPR Now',
        hi: 'व्यक्ति बेहोश है और सांस बंद है - तुरंत सीपीआर शुरू करें',
        hinglish: 'Person Behosh Hai & Saans Band Hai - CPR Shuru Karein'
      },
      subtitle: {
        en: 'Every single second without oxygen reduces brain survival by 10%. Dispatch ambulance immediately.',
        hi: 'बिना ऑक्सीजन हर एक मिनट में बचने की संभावना 10% घट जाती है। तुरंत एम्बुलेंस बुलाएं।',
        hinglish: 'Har second critical hai. Ambulance call karein aur chest compressions start karein.'
      },
      firstAidSteps: {
        en: [
          'Call 108 or 112 immediately and put phone on SPEAKER so you can hear the dispatcher.',
          'Place person flat on their back on a hard surface (floor, not soft bed).',
          'Place the heel of one hand in the CENTER OF THE CHEST between the nipples. Interlock your other hand on top.',
          'PUSH HARD AND FAST: Compress at least 2 inches (5 cm) deep at a rate of 100-120 beats/min (to the beat of song "Stayin Alive").',
          'Allow full chest recoil between compressions. Do not stop until paramedics arrive or person starts breathing.'
        ],
        hi: [
          'तुरंत 108 या 112 डायल करें और फोन को लाउडस्पीकर पर रखें ताकि ऑपरेटर के निर्देश सुन सकें।',
          'मरीज को सख्त फर्श पर सीधा पीठ के बल लिटाएं (गद्दे पर नहीं)।',
          'सीने के बीचों-बीच (दोनों निप्पल के बीच) अपनी एक हथेली रखें और दूसरी हथेली को उसके ऊपर फंसाएं।',
          'तेज और गहरा दबाएं: सीने को 2 इंच (5 सेमी) तक 100-120 बार प्रति मिनट की गति से दबाएं।',
          'दबाने के बाद सीने को पूरा ऊपर आने दें। जब तक एम्बुलेंस न आ जाए या सांस न लौटे, रुकें नहीं।'
        ],
        hinglish: [
          '108 ya 112 turant dial karein aur phone speaker pe daal dein.',
          'Patient ko hard floor par peeth ke bal seedha litayein (bed par nahi).',
          'Chest ke center mein dono nipples ke beech ek hath rakhein aur doosra hath upar lock karein.',
          'Push hard and fast: 100-120 beats per minute ki speed se 2 inch deep dabayein.',
          'Jab tak ambulance na aaye ya person hosh mein na aaye, chest compressions jaari rakhein.'
        ]
      },
      criticalWarning: {
        en: 'Do NOT give water, food, or milk to an unresponsive person. It can choke their windpipe and cause instant suffocation.',
        hi: 'बेहोश व्यक्ति को पानी, दूध या दवा बिल्कुल न पिलाएं। यह सांस की नली में फंसकर जानलेवा हो सकता है।',
        hinglish: 'Behosh vyakti ko paani ya koi cheez pilane ki galti na karein, saans ki nali block ho sakti hai.'
      },
      safetyTip: {
        en: 'Indian Good Samaritan Law (Motor Vehicles Act): You are legally protected from police enquiry or hospital liabilities when performing CPR to save a life.',
        hi: 'गुड सेमेरिटन कानून: किसी की जान बचाने के लिए प्राथमिक उपचार देने पर पुलिस या अस्पताल आपसे कोई पूछताछ या चार्ज नहीं कर सकते।',
        hinglish: 'Good Samaritan Law: CPR ya first-aid dene par police enquiry ya legal trouble ka koi khatra nahi hai.'
      },
      emergencySmsTemplate: {
        en: 'URGENT MEDICAL EMERGENCY: Unresponsive person NOT breathing! Need immediate 108 ALS Ambulance with defibrillator. Location: ',
        hi: 'अति-आपातकालीन स्थिति: व्यक्ति अचेत है और सांस नहीं ले रहा! तुरंत 108 एम्बुलेंस भेजें। स्थान: ',
        hinglish: 'URGENT: Patient unconscious hai aur saans nahi le raha! 108 Ambulance turant bhejo. Location: '
      }
    };
  }

  // If Fire Outbreak
  if (emergencyType === 'fire') {
    return {
      primaryHelpline: '101',
      primaryLabel: {
        en: 'Call 101 (Fire Brigade & Rescue)',
        hi: '101 फायर ब्रिगेड व अग्निशमन सेवा',
        hinglish: '101 Fire Brigade Call Karein'
      },
      secondaryHelpline: '112',
      secondaryLabel: {
        en: 'Call 112 (Disaster & Police)',
        hi: '112 एकीकृत आपातकाल',
        hinglish: '112 Emergency'
      },
      severity: 'critical',
      badge: {
        en: '🔥 FIRE RESCUE: EVACUATE FIRST',
        hi: '🔥 अग्निशमन: पहले सुरक्षित बाहर निकलें',
        hinglish: '🔥 FIRE: Pehle Bahar Niklein'
      },
      title: {
        en: 'Active Fire & Smoke Threat - Evacuate & Dial 101',
        hi: 'आग व धुएं का खतरा - तुरंत सुरक्षित बाहर निकलें और 101 मिलाएं',
        hinglish: 'Fire & Gas Leak Alert - Building Khali Karein aur 101 Milayein'
      },
      subtitle: {
        en: 'Smoke inhalation kills faster than flames. Never use elevators during a fire.',
        hi: 'आग की लपटों से ज्यादा धुआं जानलेवा होता है। लिफ्ट का उपयोग कभी न करें।',
        hinglish: 'Lift ka use bilkul na karein. Sidhiyon se neeche jayein aur jhuk kar niklein.'
      },
      firstAidSteps: {
        en: [
          'Evacuate immediately via fire exit stairs. NEVER use elevators.',
          'Crawl low under smoke: Cleanest and coolest air is within 30 cm of the floor.',
          'If clothes catch fire: STOP, DROP, and ROLL on the ground to smother flames. Cover face with hands.',
          'For burns: Flush with cool running tap water for 15-20 minutes. Do NOT apply ice, butter, or toothpaste.',
          'For LPG gas leakage: DO NOT operate electrical switches (even fans/lights). Open all windows.'
        ],
        hi: [
          'तुरंत सीढ़ियों से इमारत से बाहर निकलें। लिफ्ट का इस्तेमाल भूलकर भी न करें।',
          'धुएं में झुककर फर्श के करीब रेंगते हुए निकलें, फर्श के पास साफ हवा होती है।',
          'यदि कपड़ों में आग लगे: रुकें, जमीन पर लेटें और रोल करें (STOP, DROP, ROLL)।',
          'जली हुई त्वचा पर 15-20 मिनट तक नल का सामान्य ठंडा पानी डालें। बर्फ, टूथपेस्ट या तेल न लगाएं।',
          'एलपीजी गैस लीक में कोई भी बिजली का स्विच ऑन या ऑफ न करें। सभी खिड़कियां खोल दें।'
        ],
        hinglish: [
          'Building se turant stairs se bahar niklein. Lift kabhi use na karein.',
          'Dhuen ke waqt jhuk kar crawl karein, fresh air floor ke paas hoti hai.',
          'Agar kapdon mein aag lage: Ruko, Zameen par leto, aur Roll karo.',
          'Burn injury par 15-20 minute tak normal running water daalein. Ice ya toothpaste na lagayein.',
          'LPG leakage mein bijli ka koi bhi switch on/off na karein. Doors aur windows khol dein.'
        ]
      },
      criticalWarning: {
        en: 'Never re-enter a burning building to retrieve mobile phones, jewelry, or documents.',
        hi: 'पर्स, मोबाइल या दस्तावेज उठाने के लिए जलती हुई इमारत में वापस कभी न जाएं।',
        hinglish: 'Samaan ya documents lene ke liye aag lagi hui building mein wapas na jayein.'
      },
      safetyTip: {
        en: 'Before opening any door during a fire, touch the doorknob with the back of your hand. If hot, do not open it.',
        hi: 'दरवाजा खोलने से पहले हैंडल को हाथ के पीछे से छुएं। यदि वह गर्म है, तो दरवाजा न खोलें।',
        hinglish: 'Door kholne se pehle handle ko touch karein. Agar warm hai toh doosra rasta dhoondein.'
      },
      emergencySmsTemplate: {
        en: 'FIRE EMERGENCY! Building fire outbreak at this location. Trapped people need Fire Brigade 101. Location: ',
        hi: 'आग का आपातकाल! यहां इमारत में आग लगी है, 101 दमकल तुरंत भेजें। स्थान: ',
        hinglish: 'FIRE ALERT: Yahan aag lagi hai, log trapped hain. 101 Fire Brigade turant bhejein. Location: '
      }
    };
  }

  // If Road Accident
  if (emergencyType === 'accident') {
    return {
      primaryHelpline: '112',
      primaryLabel: {
        en: 'Call 112 (Police & Trauma Ambulance)',
        hi: '112 पुलिस व ट्रॉमा एम्बुलेंस को कॉल करें',
        hinglish: '112 Police & Trauma Call Karein'
      },
      secondaryHelpline: '108',
      secondaryLabel: {
        en: 'Call 108 (Highway Medical Dispatch)',
        hi: '108 हाइवे एम्बुलेंस',
        hinglish: '108 Ambulance Dispatch'
      },
      severity: 'critical',
      badge: {
        en: '🚗 TRAUMA: DO NOT MOVE SPINE',
        hi: '🚗 सड़क दुर्घटना: गर्दन व रीढ़ न मोड़ें',
        hinglish: '🚗 ACCIDENT: Spine Na Hilayein'
      },
      title: {
        en: 'Road Accident & Collision - Protect Victim & Dial 112',
        hi: 'सड़क दुर्घटना व चोट - घायल की सुरक्षा करें और 112 मिलाएं',
        hinglish: 'Road Accident Emergency - Direct 112 Dial Karein'
      },
      subtitle: {
        en: 'The "Golden Hour" first 60 minutes decide survival. Call 112 immediately and stop active bleeding.',
        hi: 'हादसे के शुरुआती 60 मिनट (गोल्डन ऑवर) जीवन बचाने के लिए सबसे महत्वपूर्ण हैं।',
        hinglish: 'Pehle 60 minutes Golden Hour hain. Turant 112 call karein aur bleeding rokein.'
      },
      firstAidSteps: {
        en: [
          'Ensure scene safety: Switch on hazard lights, set up warning triangles 50m behind to prevent pile-up.',
          'Call 112 immediately and report exact highway/kilometer milestone or landmark.',
          'DO NOT move injured victims unless there is immediate fire/fuel spill danger (protect spine & neck).',
          'Control severe bleeding: Apply firm, uninterrupted direct pressure over the wound using a clean cloth for 10 full minutes.',
          'If helmeted biker is unconscious: Do NOT abruptly pull off the helmet, as it can snap cervical vertebrae.'
        ],
        hi: [
          'दुर्घटना स्थल सुरक्षित करें: अपनी गाड़ी के पार्किंग इंडिकेटर ऑन करें ताकि पीछे से और टक्कर न हो।',
          'तुरंत 112 पर कॉल करें और सटीक सड़क का नाम, कट या लैंडमार्क बताएं।',
          'घायल को बेवजह न हिलाएं (गर्दन या रीढ़ की हड्डी में फ्रैक्चर हो सकता है), जब तक गाड़ी में आग का खतरा न हो।',
          'खून बहना रोकें: साफ कपड़े से घाव पर 10 मिनट तक लगातार सीधा दबाव बनाकर रखें।',
          'बेहोश बाइक सवार का हेलमेट झटके से न उतारें, इससे गर्दन की नसें कट सकती हैं।'
        ],
        hinglish: [
          'Accident spot safe karein: hazard lights jalayein taaki aur gaadiyan na takrayein.',
          '112 par call karke landmark ya highway milestone number clearly batao.',
          'Victim ko zabardasti na uthayein (spine fracture ho sakta hai), aag lagne ka risk ho tabhi shift karein.',
          'Heavy bleeding par clean kapde se 10 minute tak lagatar tight dabav banaye rakhein.',
          'Biker ka helmet ekdum se na kheenchein, cervical spine hurt ho sakti hai.'
        ]
      },
      criticalWarning: {
        en: 'Supreme Court Directive: Hospitals CANNOT refuse emergency trauma care or demand advance payment during emergency admission.',
        hi: 'सुप्रीम कोर्ट का आदेश: कोई भी सरकारी या निजी अस्पताल घायल के प्राथमिक उपचार से इनकार नहीं कर सकता।',
        hinglish: 'Hospital guidelines ke mutabiq koi bhi hospital emergency mein advance paise maang kar treatment nahi rok sakta.'
      },
      safetyTip: {
        en: 'Good Samaritan Protection: Under Section 134A of the Motor Vehicles Act, citizens helping accident victims cannot be forced to disclose identity or face police harassment.',
        hi: 'गुड सेमेरिटन कानून: दुर्घटना में घायल की मदद करने वाले नागरिक पर कोई पुलिस केस या कोर्ट में गवाही का दबाव नहीं बनाया जा सकता।',
        hinglish: 'Good Samaritan rule: Accident victim ki help karne par police aapko pareshan nahi kar sakti.'
      },
      emergencySmsTemplate: {
        en: 'ACCIDENT ALERT! Serious road collision, urgent ambulance & police needed. Location: ',
        hi: 'सड़क दुर्घटना अलर्ट! गंभीर हादसा हुआ है, तुरंत एम्बुलेंस व 112 पुलिस भेजें। स्थान: ',
        hinglish: 'ACCIDENT ALERT: Bada road accident hua hai, ambulance aur 112 bhejo. Location: '
      }
    };
  }

  // If Women Safety / Distress
  if (emergencyType === 'women') {
    return {
      primaryHelpline: '1091',
      primaryLabel: {
        en: 'Call 1091 (Women Emergency Helpline)',
        hi: '1091 महिला आपातकालीन हेल्पलाइन',
        hinglish: '1091 Women Helpline Call Karein'
      },
      secondaryHelpline: '112',
      secondaryLabel: {
        en: 'Call 112 (PCR Van Rapid Dispatch)',
        hi: '112 पीसीआर वैन त्वरित सहायता',
        hinglish: '112 PCR Van Immediate'
      },
      severity: 'critical',
      badge: {
        en: '🛡️ WOMEN SAFETY: 24/7 DEDICATED',
        hi: '🛡️ महिला सुरक्षा: 24 घंटे समर्पित',
        hinglish: '🛡️ WOMEN RESCUE: 24/7 Priority'
      },
      title: {
        en: 'Immediate Women Distress Response',
        hi: 'महिला सुरक्षा व संकट सहायता',
        hinglish: 'Women Safety Immediate Response'
      },
      subtitle: {
        en: 'Police PCR vans are deployed with priority tracking. Share your live coordinates.',
        hi: 'पुलिस पीसीआर वैन प्राथमिकता के साथ रवाना की जाती है। अपनी लोकेशन तुरंत शेयर करें।',
        hinglish: 'Police PCR vans ko live dispatch milta hai. Live location turant bhejein.'
      },
      firstAidSteps: {
        en: [
          'Dial 1091 or 112 immediately. If unsafe to speak loudly, whisper or keep the line open.',
          'Head towards a Safe Haven: Well-lit fuel stations, 24x7 pharmacies, metro stations, or hotel lobbies.',
          'If inside a taxi/cab feeling unsafe: Demand the driver stop at a crowded spot, or dial 112 directly while on phone.',
          'Tap "Share My Live Location" below to send instant WhatsApp / SMS alerts with GPS coordinates to trusted contacts.',
          'Shout firmly: Making sudden loud noise attracts public attention and deters attackers.'
        ],
        hi: [
          'तुरंत 1091 या 112 मिलाएं। यदि जोर से बोलना असुरक्षित है, तो फुसफुसाएं या कॉल चालू छोड़ दें।',
          'सुरक्षित स्थान की ओर जाएं: पेट्रोल पंप, 24 घंटे खुली दवा की दुकान, मेट्रो स्टेशन या होटल लॉबी।',
          'यदि कैब/ऑटो में असुरक्षित लग रहा हो: ड्राइवर को तुरंत भीड़ वाली जगह गाड़ी रोकने को कहें और 112 मिलाएं।',
          'नीचे "Share Live Location" बटन दबाकर परिजनों को तुरंत व्हाट्सएप या एसएमएस से लोकेशन भेजें।',
          'शोर मचाएं: अचानक जोर से चिल्लाने से आसपास के लोग सतर्क होते हैं और हमलावर पीछे हटता है।'
        ],
        hinglish: [
          '1091 ya 112 seedha call karein. Agar zor se bolna risky hai, toh call on rakhein.',
          'Safe public place par move karein: Petrol pump, metro gate, ya 24x7 medical store.',
          'Cab/auto mein suspect lage toh driver ko immediately bheed wale area mein rokne ko bolein.',
          'Neeche "Share Live Location" se WhatsApp/SMS pe GPS link family ko bhejein.',
          'Shout karein ya emergency alarm bajayein taaki public gather ho sake.'
        ]
      },
      criticalWarning: {
        en: 'Do not isolate yourself in unlit alleys or locked public washrooms where exit routes are cut off.',
        hi: 'अंधेरी गलियों या ऐसे वॉशरूम में अकेले न छिपें जहां से बाहर निकलने का रास्ता बंद हो जाए।',
        hinglish: 'Kisi aise room ya alley mein na jaayein jahan se bahar nikalne ka rasta block ho jaye.'
      },
      safetyTip: {
        en: 'Dialing 112 allows automatic cell-tower triangulated tracking by state police control rooms.',
        hi: '112 मिलाने पर पुलिस नियंत्रण कक्ष मोबाइल टावर से आपकी अनुमानित लोकेशन ट्रैक कर सकता है।',
        hinglish: '112 dial karne se police control room aapki approximate cell tower location trace kar leta hai.'
      },
      emergencySmsTemplate: {
        en: 'EMERGENCY: I am feeling unsafe and in danger right now. Please call Police 112 and reach me immediately. My Live Location: ',
        hi: 'आपातकाल: मैं अभी खतरे में महसूस कर रही हूं। कृपया 112 पुलिस को सूचित करें और मुझसे संपर्क करें। मेरी लोकेशन: ',
        hinglish: 'EMERGENCY ALERT: Main unsafe feel kar rahi hoon. Please 112 police ko batao aur meri location par aao: '
      }
    };
  }

  // If Crime / Violence
  if (emergencyType === 'crime') {
    return {
      primaryHelpline: '112',
      primaryLabel: {
        en: 'Call 112 (National Police Emergency)',
        hi: '112 राष्ट्रीय पुलिस आपातकाल',
        hinglish: '112 Police Emergency'
      },
      secondaryHelpline: '1090',
      secondaryLabel: {
        en: 'Call 1090 (Crime Helpline)',
        hi: '1090 अपराध नियंत्रण',
        hinglish: '1090 Crime Line'
      },
      severity: 'urgent',
      badge: {
        en: '👮 POLICE INTERVENTION REQUIRED',
        hi: '👮 पुलिस सहायता आवश्यक',
        hinglish: '👮 Police Dispatch'
      },
      title: {
        en: 'Active Crime or Violence - Seek Cover & Dial 112',
        hi: 'अपराध अथवा हिंसा - सुरक्षित स्थान लें और 112 डायल करें',
        hinglish: 'Crime / Threat Emergency - Cover Lein aur 112 Milayein'
      },
      subtitle: {
        en: 'Prioritize personal survival over protecting valuables. Keep dispatcher informed.',
        hi: 'समान बचाने से पहले अपनी जान बचाना सर्वोच्च प्राथमिकता है। पुलिस को सूचना दें।',
        hinglish: 'Personal safety first. 112 par exact location report karein.'
      },
      firstAidSteps: {
        en: [
          'Move away from the perpetrator immediately. Lock doors if inside a room or vehicle.',
          'Call 112. Speak in a calm whisper if the suspect is nearby.',
          'Silently note key identifiers: perpetrator height, clothing color, weapon, vehicle number plate, and escape direction.',
          'Do not physically confront armed individuals or attempt vigilante action.',
          'Preserve physical evidence: Do not wash hands or disturb crime scene items.'
        ],
        hi: [
          'हमलावर या संदिग्ध से तुरंत दूर हटें। कमरे या गाड़ी में हैं तो अंदर से लॉक कर लें।',
          '112 पर कॉल करें। यदि संदिग्ध पास है तो धीमी आवाज में बात करें।',
          'चुपचाप मुख्य बातें याद रखें: हमलावर की ऊंचाई, कपड़ों का रंग, हथियार, गाड़ी का नंबर और भागने की दिशा।',
          'हथियारबंद लोगों से बहस या हाथापाई न करें।',
          'सबूत सुरक्षित रखें: घटना स्थल की चीजों को न छुएं।'
        ],
        hinglish: [
          'Attacker se door hato. Room ya car mein lock lagao.',
          '112 call karo aur quiet voice mein baat karo agar aas-paas koi hai.',
          'Suspect ki details notice karo: kapde, height, bike/car number, bhagne ki direction.',
          'Hathiyar wale criminals se ladne ki koshish na karein.',
          'Crime spot par kisi cheez ko touch na karein, evidence bacha kar rakhein.'
        ]
      },
      criticalWarning: {
        en: 'Never run into dead-end lanes or narrow alleys when fleeing attackers.',
        hi: 'हमलावरों से भागते समय बंद गली या संकरे रास्ते में न जाएं।',
        hinglish: 'Dead-end gali mein na bhagein jahan se nikalna band ho sake.'
      },
      safetyTip: {
        en: 'State Emergency Response Centers record all 112 calls with automatic voice and incident logging for court evidence.',
        hi: '112 पर की गई सभी कॉल्स पुलिस रिकॉर्ड में ऑडियो सबूत के तौर पर सुरक्षित रहती हैं।',
        hinglish: '112 calls officially record hoti hain jo court evidence mein valid hoti hain.'
      },
      emergencySmsTemplate: {
        en: 'POLICE EMERGENCY! Active threat / robbery in progress. Need urgent police backup. Location: ',
        hi: 'पुलिस आपातकाल! यहां अपराध/हमला हो रहा है, तुरंत पुलिस बल भेजें। स्थान: ',
        hinglish: 'POLICE ALERT: Yahan attack / crime chal raha hai. Urgent police bhejo. Location: '
      }
    };
  }

  // If Disaster / Structural Collapse
  if (emergencyType === 'disaster') {
    return {
      primaryHelpline: '1078',
      primaryLabel: {
        en: 'Call 1078 (NDRF Operations Control)',
        hi: '1078 एनडीआरएफ आपदा राहत केंद्र',
        hinglish: '1078 NDRF Disaster Control'
      },
      secondaryHelpline: '112',
      secondaryLabel: {
        en: 'Call 112 (Disaster Rescue)',
        hi: '112 आपदा बचाव',
        hinglish: '112 State Rescue'
      },
      severity: 'critical',
      badge: {
        en: '🌊 DISASTER RESCUE: EVACUATE TO HEIGHT',
        hi: '🌊 आपदा राहत: ऊंचे स्थान पर जाएं',
        hinglish: '🌊 DISASTER: High Ground Par Jayein'
      },
      title: {
        en: 'Disaster / Structural Hazard - NDRF Rescue',
        hi: 'आपदा अथवा इमारत संकट - एनडीआरएफ सहायता',
        hinglish: 'Natural Disaster / Collapse Alert'
      },
      subtitle: {
        en: 'Stay clear of damaged power lines, weakened walls, and surging flood waters.',
        hi: 'टूटे बिजली के तारों, दरार वाली दीवारों और बहते बाढ़ के पानी से दूर रहें।',
        hinglish: 'Live electric wire aur weak building structures se door rahein.'
      },
      firstAidSteps: {
        en: [
          'Flood situation: Move immediately to the highest accessible floor or roof. Disconnect main electrical breaker.',
          'Never drive or wade through moving floodwaters. Just 15 cm of moving water can knock down an adult.',
          'Building collapse: Protect head with a mattress or sturdy table. Bang on pipes or walls with stones to signal rescue dogs/teams.',
          'Call 1078 (NDRF National Control Room) or 1070 (State Disaster Management).',
          'Ration phone battery: Lower screen brightness, close background apps, use SMS instead of video calls.'
        ],
        hi: [
          'बाढ़ की स्थिति: तुरंत सबसे ऊपरी मंजिल या छत पर जाएं। घर का मुख्य बिजली स्विच बंद कर दें।',
          'बहते पानी में पैदल या गाड़ी लेकर कभी न उतरें। सिर्फ 6 इंच तेज पानी भी इंसान को बहा सकता है।',
          'इमारत ढहने पर: सिर को मजबूत मेज से ढकें। मलबे में फंसे होने पर पाइप या दीवार पर पत्थर बजाकर आवाज करें।',
          '1078 (एनडीआरएफ) या 1070 (राज्य आपदा सेल) पर संपर्क करें।',
          'मोबाइल बैटरी बचाएं: स्क्रीन ब्राइटनेस कम रखें और कॉल के बजाय एसएमएस का प्रयोग करें।'
        ],
        hinglish: [
          'Flood mein top floor ya roof par jayein. Main electricity switch turant band karein.',
          'Behte pani mein walk ya drive na karein, bahav tez ho sakta hai.',
          'Collapse hone par table ke neeche cover lein. Pipes par stone tap karke signal karein.',
          '1078 (NDRF) ya 112 par inform karein.',
          'Phone battery bachayein taaki rescue team contact kar sake.'
        ]
      },
      criticalWarning: {
        en: 'Do not touch standing water near downed utility wires; water conducts lethal electric currents.',
        hi: 'बिजली के खंभों के पास भरे पानी को न छुएं, उसमें जानलेवा करंट दौड़ सकता है।',
        hinglish: 'Downed electric wires ke paas bhare hue paani mein current ho sakta hai, door rahein.'
      },
      safetyTip: {
        en: 'NDRF operates disaster boats and helicopter winches equipped with thermal sensors.',
        hi: 'एनडीआरएफ के पास थर्मल सेंसर और हेलीकॉप्टर रेस्क्यू की पूरी व्यवस्था उपलब्ध रहती है।',
        hinglish: 'NDRF teams ke paas emergency boats aur thermal detectors hote hain.'
      },
      emergencySmsTemplate: {
        en: 'DISASTER EMERGENCY: People trapped due to flood/collapse. Need immediate NDRF rescue team. Location: ',
        hi: 'आपदा अलर्ट! बाढ़/मलबे में लोग फंसे हैं। तुरंत एनडीआरएफ बचाव दल भेजें। स्थान: ',
        hinglish: 'DISASTER RESCUE: Flood/collapse mein log trapped hain. NDRF rescue team bhejo: '
      }
    };
  }

  // Default Medical (Conscious)
  return {
    primaryHelpline: '108',
    primaryLabel: {
      en: 'Call 108 (Ambulance Service)',
      hi: '108 एम्बुलेंस सेवा को कॉल करें',
      hinglish: '108 Ambulance Call Karein'
    },
    secondaryHelpline: '112',
    secondaryLabel: {
      en: 'Call 112 (National Emergency)',
      hi: '112 राष्ट्रीय हेल्पलाइन',
      hinglish: '112 National Helpline'
    },
    severity: 'urgent',
    badge: {
      en: '🚑 MEDICAL DISPATCH DISPATCHED',
      hi: '🚑 चिकित्सा सहायता',
      hinglish: '🚑 Medical Dispatch'
    },
    title: {
      en: 'Medical Emergency - Call 108 Dispatch',
      hi: 'चिकित्सा आपातकाल - 108 एम्बुलेंस को कॉल करें',
      hinglish: 'Medical Emergency - 108 Ambulance Call Karein'
    },
    subtitle: {
      en: 'Keep the patient comfortable, monitor pulse and breathing while the ambulance is en route.',
      hi: 'मरीज को आरामदायक स्थिति में रखें और एम्बुलेंस आने तक सांस व नब्ज पर नजर रखें।',
      hinglish: 'Patient ko steady rakhein aur 108 ambulance dispatch request karein.'
    },
    firstAidSteps: {
      en: [
        'Call 108 immediately to book the nearest available Basic or Advanced Life Support (BLS/ALS) ambulance.',
        'Loosen tight clothing around the patient’s neck, chest, and waist to assist normal ventilation.',
        'If chest pain is reported: Keep the person sitting slightly reclined with knees bent (W-position). Avoid walking.',
        'If patient feels faint or dizzy: Lay them flat and elevate legs 30 cm to restore blood flow to the brain.',
        'Have medical history ready: List of medications, diabetes/hypertension status, and recent symptoms.'
      ],
      hi: [
        'तुरंत 108 पर कॉल करके नजदीकी सरकारी या निजी एम्बुलेंस बुक करें।',
        'गर्दन, सीने और कमर के आसपास के टाइट कपड़े ढीले कर दें ताकि सांस लेने में आसानी हो।',
        'यदि सीने में दर्द है: मरीज को थोड़ा टेक लगाकर बिठाएं (चलने न दें)।',
        'यदि चक्कर आ रहा हो: मरीज को लिटाकर दोनों पैर 1 फुट ऊंचे कर दें ताकि मस्तिष्क तक रक्त प्रवाह बढ़े।',
        'मरीज की पुरानी दवाओं और बीपी/शुगर की पर्ची तैयार रखें।'
      ],
      hinglish: [
        '108 par call karke nearest ambulance book karein.',
        'Gale aur chest ke tight clothes loose karein taaki breathing aasan ho.',
        'Chest pain mein patient ko chalne na dein, aaram se recline position mein bithayein.',
        'Dizzy feel hone par patient ke legs thode elevate karein.',
        'Patient ki current medicines aur doctor slips ready rakhein.'
      ]
    },
    criticalWarning: {
      en: 'Never give aspirin or medication without doctor confirmation if bleeding, allergy, or stroke is suspected.',
      hi: 'डॉक्टर की सलाह के बिना कोई भी गोली मरीज को न खिलाएं, खासकर लकवा या ब्लीडिंग में।',
      hinglish: 'Bina doctor advice ke koi bhi medicine na dein.'
    },
    safetyTip: {
      en: '108 ambulance service provides free government emergency transport in most Indian states.',
      hi: 'अधिकांश राज्यों में 108 एम्बुलेंस सेवा पूर्णतः निःशुल्क और 24 घंटे उपलब्ध है।',
      hinglish: '108 ambulance service free emergency dispatch provide karti hai.'
    },
    emergencySmsTemplate: {
      en: 'MEDICAL EMERGENCY: Need urgent 108 Ambulance transport. Patient requires immediate hospital care. Location: ',
      hi: 'चिकित्सा आपातकाल: तुरंत 108 एम्बुलेंस की आवश्यकता है। स्थान: ',
      hinglish: 'MEDICAL EMERGENCY: 108 Ambulance bhejo patient critical hai. Location: '
    }
  };
}
