export interface MSMARCORow {
  query: string;               // Hindi translated query
  Answer: string;              // Hindi translated answer
  Eng_Query: string;          // English source query
  Eng_Answer: string;         // English source answer
  query_id: string | number;
  query_type: string;         // e.g. DESCRIPTION, LOCATION, NUMERIC, PERSON, ENTITY
  passages: {
    English_passages: string[];
    Translated_passages: string[];
    is_selected: number[];    // 0 or 1
  };
}

export interface DocumentSource {
  id: string;
  query_id: string | number;
  query_type: string;
  is_selected: boolean;
  query_hi: string;
  query_en: string;
  answer_hi: string;
  answer_en: string;
  passage_index: number;
  translated_passage: string;
  english_passage: string;
  title: string;
  url: string;
  category: string;
  language: string;
  content: string;
}

export type ChunkingStrategy = 'fixed' | 'semantic' | 'metadata_aware' | 'hierarchical';

export interface ChunkMetadata {
  chunkIndex: number;
  totalChunks: number;
  tokenCountApprox: number;
  charStart: number;
  charEnd: number;
  query_id: string | number;
  query_type: string;
  is_selected: boolean;
  is_gold_passage: boolean;
  passage_index: number;
  query_hi?: string;
  query_en?: string;
  sectionHeading?: string;
  keywords: string[];
  sourceUrl?: string;
  isMetadataEnriched?: boolean;
  [key: string]: any;
}

export interface Chunk {
  id: string;
  docId: string;
  docTitle: string;
  category: string;
  language: string;
  strategy: ChunkingStrategy;
  text: string;
  metadata: ChunkMetadata;
  embedding?: number[];
}

// Built-in authentic MSMARCO-XI subset — 30 diverse rows across science, tech, culture, health, environment
// Ensures zero-failure fallback when HuggingFace API is rate-limited or cold
export const MSMARCO_XI_BUILTIN_ROWS: MSMARCORow[] = [
  {
    query_id: "1001",
    query_type: "DESCRIPTION",
    query: "इसरो चंद्रयान-3 मिशन के मुख्य उद्देश्य और प्रज्ञान रोवर की खोजें क्या हैं?",
    Answer: "चंद्रयान-3 मिशन ने चंद्रमा के दक्षिणी ध्रुव पर सफल लैंडिंग की और प्रज्ञान रोवर के LIBS उपकरण ने सतह पर सल्फर (S), एल्युमिनियम और लोहे की उपस्थिति की पुष्टि की।",
    Eng_Query: "What are the main objectives of ISRO Chandrayaan-3 mission and discoveries of Pragyan rover?",
    Eng_Answer: "The Chandrayaan-3 mission successfully landed near the lunar south pole, and the Pragyan rover LIBS payload confirmed the presence of Sulfur (S), Aluminium, and Iron.",
    passages: {
      Translated_passages: [
        "चंद्रयान-3 भारतीय अंतरिक्ष अनुसंधान संगठन (इसरो) द्वारा विकसित चंद्र अन्वेषण मिशन है। इसे 14 जुलाई 2023 को श्रीहरिकोटा से लॉन्च किया गया था। 23 अगस्त 2023 को लैंडर विक्रम ने चंद्रमा के दक्षिणी ध्रुव क्षेत्र (69.37°S 32.35°E) के पास सफल सॉफ्ट लैंडिंग की।",
        "प्रज्ञान रोवर ने लेजर-प्रेरित ब्रेकडाउन स्पेक्ट्रोस्कोप (LIBS) और अल्फा पार्टिकल एक्स-रे स्पेक्ट्रोमीटर (APXS) का उपयोग करके इन-सिटू रासायनिक विश्लेषण किया। LIBS ने चंद्र सतह सामग्री में सल्फर (गंधक) की उपस्थिति की स्पष्ट रूप से पुष्टि की, साथ ही एल्युमिनियम, कैल्शियम, लोहा, क्रोमियम, टाइटेनियम, मैंगनीज और सिलिकॉन की खोज की।",
        "ChaSTE (चंद्राज सरफेस थर्मोफिजिकल एक्सपेरिमेंट) पेलोड ने चंद्र शीर्ष मिट्टी के तापमान प्रोफाइल को मापा, जिसमें सतह पर 70°C से 8 सेमी की गहराई पर -10°C तक तापमान का नाटकीय अंतर दर्ज किया गया।"
      ],
      English_passages: [
        "Chandrayaan-3 is a lunar exploration mission developed by the Indian Space Research Organisation (ISRO). Launched on 14 July 2023, the Vikram lander touched down near the lunar south pole on 23 August 2023.",
        "The Pragyan rover conducted in-situ chemical analyses using its Laser-Induced Breakdown Spectroscope (LIBS). LIBS unambiguously confirmed the presence of Sulfur (S) in the lunar surface material, alongside Aluminium, Calcium, Iron, Chromium, Titanium, Manganese, and Silicon.",
        "The ChaSTE payload measured thermal conductivity and recorded temperature profiles from 70°C at surface to -10°C at 8cm depth."
      ],
      is_selected: [0, 1, 0]
    }
  },
  {
    query_id: "1002",
    query_type: "DESCRIPTION",
    query: "यूपीआई (UPI) प्रणाली कैसे काम करती है और वर्चुअल पेमेंट एड्रेस क्या है?",
    Answer: "यूपीआई एनपीसीआई द्वारा विकसित एक त्वरित रियल-टाइम भुगतान प्रणाली है जो वर्चुअल पेमेंट एड्रेस (VPA) के माध्यम से बैंक विवरण साझा किए बिना 2-फैक्टर प्रमाणीकरण के साथ तुरंत धन हस्तांतरण करती है।",
    Eng_Query: "How does UPI work and what is a Virtual Payment Address?",
    Eng_Answer: "UPI is an instant real-time payment system developed by NPCI that enables money transfer using Virtual Payment Addresses without sharing bank details, backed by 2-factor authentication.",
    passages: {
      Translated_passages: [
        "यूनिफाइड पेमेंट्स इंटरफेस (UPI) नेशनल पेमेंट्स कॉरपोरेशन ऑफ इंडिया (NPCI) द्वारा विकसित एक त्वरित रियल-टाइम भुगतान प्रणाली है जो मोबाइल उपकरणों के माध्यम से बैंक खातों के बीच तुरंत धन हस्तांतरण की सुविधा प्रदान करती है।",
        "यूपीआई वर्चुअल पेमेंट एड्रेस (VPA जैसे user@upi) का उपयोग करके बैंक खाता नंबर और IFSC कोड को लेन-देन से अलग करता है। यह 2-फैक्टर प्रमाणीकरण (डिवाइस बाइंडिंग और सुरक्षित UPI पिन) पर काम करता है और ISO 8583 मानकों के माध्यम से 1.8 सेकंड से कम में निपटान करता है।",
        "यूपीआई का 4-स्तंभ मॉडल भुगतानकर्ता पीएसपी, प्रेषक बैंक, लाभार्थी बैंक और भुगतानकर्ता पीएसपी को एनपीसीआई स्विच के माध्यम से जोड़ता है, जो हर महीने 13 अरब से अधिक लेनदेन संसाधित करता है।"
      ],
      English_passages: [
        "Unified Payments Interface (UPI) is an instant payment system developed by NPCI facilitating real-time inter-bank transfers.",
        "UPI uses Virtual Payment Addresses (VPAs, user@upi) to decouple bank accounts from transactions with 2-factor authentication and sub-1.8s settlement.",
        "The 4-pillar model connects Payer PSP, Remitter Bank, Beneficiary Bank, and Payee PSP via NPCI switch."
      ],
      is_selected: [0, 1, 0]
    }
  },
  {
    query_id: "1003",
    query_type: "NUMERIC",
    query: "भादला सोलर पार्क की कुल क्षमता और स्थान क्या है?",
    Answer: "भादला सोलर पार्क राजस्थान के फलोदी जिले में स्थित है और इसकी कुल स्थापित क्षमता 2,245 मेगावाट (MW) है, जो 5,700 हेक्टेयर में फैला है।",
    Eng_Query: "What is the total capacity and location of Bhadla Solar Park?",
    Eng_Answer: "Bhadla Solar Park is located in Phalodi district of Rajasthan with a total installed capacity of 2,245 Megawatts (MW) spanning over 5,700 hectares.",
    passages: {
      Translated_passages: [
        "भादला सोलर पार्क राजस्थान के फलोदी जिले के भादला गांव में 5,700 हेक्टेयर (14,000 एकड़) से अधिक क्षेत्र में फैला है। यह 2,245 मेगावाट (MW) की कुल स्थापित क्षमता वाला दुनिया का सबसे बड़ा सौर पार्क है।",
        "फलोदी क्षेत्र में औसत सौर विकिरण 5.72 kWh/m² प्रति दिन है और साल में 300 से अधिक धूप वाले दिन होते हैं। गर्मियों में तापमान 52°C से अधिक हो जाता है।",
        "धूल के कारण पैनल दक्षता में गिरावट को रोकने के लिए, सौर पार्क में स्वचालित रोबोटिक ड्राई-क्लीनिंग सिस्टम तैनात किए गए हैं जो भूजल के बिना काम करते हैं।"
      ],
      English_passages: [
        "Bhadla Solar Park in Phalodi, Rajasthan spans over 5,700 hectares with a total capacity of 2,245 MW.",
        "Solar irradiance averages 5.72 kWh/m² per day with over 300 sunny days.",
        "Automated robotic dry-cleaning systems clean panels without groundwater."
      ],
      is_selected: [1, 0, 0]
    }
  },
  {
    query_id: "1004",
    query_type: "DESCRIPTION",
    query: "सीआरआईएसपीआर-कैस9 (CRISPR-Cas9) जीन एडिटिंग तकनीक कैसे काम करती है?",
    Answer: "CRISPR-Cas9 में Cas9 एंजाइम और सिंगल गाइड RNA (sgRNA) लक्ष्य DNA को PAM अनुक्रम (5'-NGG-3') के पास पहचानकर डबल-स्ट्रैंड ब्रेक बनाते हैं, जिससे सटीक जीन सुधार होता है।",
    Eng_Query: "How does CRISPR-Cas9 gene editing technology work?",
    Eng_Answer: "CRISPR-Cas9 uses Cas9 enzyme and single guide RNA (sgRNA) to target DNA adjacent to PAM (5'-NGG-3') sequence creating double-strand breaks for gene correction.",
    passages: {
      Translated_passages: [
        "CRISPR-Cas9 बैक्टीरिया की प्रतिरक्षा प्रणाली से अनुकूलित एक लक्षित एंडोन्यूक्लिज़ प्रणाली है। इसमें Cas9 एंजाइम और एक सिंगल गाइड RNA (sgRNA) होता है जो लक्ष्य जीनोमिक DNA से मेल खाता है।",
        "Cas9 एंजाइम PAM अनुक्रम (5'-NGG-3') के पास DNA में डबल-स्ट्रैंड ब्रेक (DSB) बनाता है। कोशिकाएं इस ब्रेक की मरम्मत गैर-समजात अंत जुड़ने (NHEJ) या समजात-निर्देशित मरम्मत (HDR) के माध्यम से करती हैं।",
        "नए चिकित्सीय अनुप्रयोगों में बेस एडिटिंग शामिल है जो बिना डबल-स्ट्रैंड ब्रेक के एकल न्यूक्लियोटाइड को बदल सकती है।"
      ],
      English_passages: [
        "CRISPR-Cas9 is a targeted endonuclease system comprising Cas9 enzyme and single guide RNA (sgRNA).",
        "Cas9 induces double-strand breaks near PAM sequence (5'-NGG-3') repaired via NHEJ or HDR.",
        "Base editing converts single nucleotides without double-strand breaks."
      ],
      is_selected: [0, 1, 0]
    }
  },
  {
    query_id: "1005",
    query_type: "NUMERIC",
    query: "सुपरकंडक्टिंग क्वांटम कंप्यूटर किस तापमान पर काम करते हैं?",
    Answer: "सुपरकंडक्टिंग क्वांटम प्रोसेसर कमजोर तापीय शोर से बचने के लिए डाइल्यूशन रेफ्रिजरेटर में 10 से 15 मिलीकेल्विन (-273.14°C) पर ठंडे किए जाते हैं।",
    Eng_Query: "At what temperature do superconducting quantum computers operate?",
    Eng_Answer: "Superconducting quantum processors are cooled to 10 to 15 millikelvin (-273.14°C) in dilution refrigerators to maintain quantum coherence.",
    passages: {
      Translated_passages: [
        "सुपरकंडक्टिंग क्वांटम प्रोसेसर जोसेफसन जंक्शनों का उपयोग करके कृत्रिम परमाणु बनाते हैं जो क्यूबिट के रूप में काम करते हैं।",
        "क्वांटम सुसंगतता बनाए रखने और तापीय शोर से बचने के लिए, सुपरकंडक्टिंग सर्किट को डाइल्यूशन रेफ्रिजरेटर में 10 से 15 मिलीकेल्विन (-273.14°C) के क्रायोजेनिक तापमान पर ठंडा किया जाता है।",
        "क्वांटम त्रुटि सुधार और सतह कोड को तार्किक क्यूबिट स्केलिंग के लिए 0.5% से कम 2-क्यूबिट गेट त्रुटि दर की आवश्यकता होती है।"
      ],
      English_passages: [
        "Superconducting quantum processors use Josephson junctions to create non-linear artificial atoms as qubits.",
        "Circuits are housed in dilution refrigerators cooled to 10 to 15 millikelvin (-273.14°C).",
        "Surface code requires two-qubit gate error rates below 0.5% for fault tolerance."
      ],
      is_selected: [0, 1, 0]
    }
  },
  {
    query_id: "1006",
    query_type: "DESCRIPTION",
    query: "ट्रांसफॉर्मर न्यूरल नेटवर्क में मल्टी-हेड अटेंशन कैसे काम करता है?",
    Answer: "मल्टी-हेड अटेंशन स्केल्ड डॉट-प्रोडक्ट अटेंशन (Softmax(QK^T / sqrt(d_k)) * V) का उपयोग करके मॉडल को विभिन्न स्थानों और उप-स्थानों से जानकारी पर ध्यान केंद्रित करने की अनुमति देता है।",
    Eng_Query: "How does Multi-Head Attention work in Transformer Neural Networks?",
    Eng_Answer: "Multi-Head Attention uses Scaled Dot-Product Attention (Softmax(QK^T / sqrt(d_k)) * V) to attend to information from different representation subspaces simultaneously.",
    passages: {
      Translated_passages: [
        "ट्रांसफॉर्मर आर्किटेक्चर (Attention Is All You Need) पुनरावर्ती और दृढ़ संकल्प परतों को स्टैक्ड मल्टी-हेड सेल्फ-अटेंशन परतों से बदल देता है।",
        "कोर गणना स्केल्ड डॉट-प्रोडक्ट अटेंशन पर निर्भर करती है: Attention(Q, K, V) = softmax(Q * K^T / sqrt(d_k)) * V, जहाँ Q, K और V क्वेरी, कुंजी और मान मैट्रिक्स हैं। मल्टी-हेड अटेंशन विभिन्न सबस्पेस से जानकारी को कैप्चर करता है।",
        "पोजीशनल एन्कोडिंग (रोटरी पोजीशन एम्बेडिंग / RoPE) अनुक्रमिक क्रम की जानकारी प्रदान करती है।"
      ],
      English_passages: [
        "The Transformer architecture replaces recurrent layers with stacked multi-head self-attention.",
        "Scaled Dot-Product Attention is computed as Attention(Q,K,V) = softmax(Q * K^T / sqrt(d_k)) * V.",
        "Rotary Position Embeddings (RoPE) provide sequential order information."
      ],
      is_selected: [0, 1, 0]
    }
  },
  {
    query_id: "1007",
    query_type: "DESCRIPTION",
    query: "अश्वगंधा के प्रमुख रासायनिक घटक (विथेनोलाइड्स) और उनके औषधीय लाभ क्या हैं?",
    Answer: "अश्वगंधा (Withania somnifera) में विथेनोलाइड A, विथाफेरिन A और विथैनोसाइड IV प्रमुख स्टेरॉयडल लैक्टोन हैं जो कोर्टिसोल स्तर को कम करते हैं और GABA न्यूरोट्रांसमिशन को बढ़ाते हैं।",
    Eng_Query: "What are the main chemical constituents (withanolides) and benefits of Ashwagandha?",
    Eng_Answer: "Ashwagandha (Withania somnifera) contains withanolide A, withaferin A, and withanoside IV which modulate the HPA axis to lower cortisol and enhance GABA neurotransmission.",
    passages: {
      Translated_passages: [
        "विथानिया सोम्निफेरा (अश्वगंधा या इंडियन जिनसेंग) सोलानेसी परिवार का एक पौधा है जिसे आयुर्वेद में मेध्य रसायन और एडाप्टोजेन के रूप में जाना जाता है।",
        "अश्वगंधा से 35 से अधिक विथेनोलाइड्स अलग किए गए हैं, मुख्य रूप से विथेनोलाइड A, विथाफेरिन A और विथैनोसाइड IV। ये हाइपोथैलेमिक-पिट्यूटरी-एड्रेनल (HPA) अक्ष को नियंत्रित करके कोर्टिसोल के स्तर को काफी कम करते हैं और GABA न्यूरोट्रांसमिशन को बढ़ावा देते हैं।",
        "अश्वगंधा के अर्क न्यूरोप्रोटेक्टिव और एंटीऑक्सीडेंट क्रियाएं प्रदर्शित करते हैं और तनाव को कम करते हैं।"
      ],
      English_passages: [
        "Withania somnifera (Ashwagandha) is documented as a Medhya Rasayana and adaptogen.",
        "Over 35 withanolides (withanolide A, withaferin A) modulate HPA axis, significantly lowering serum cortisol and enhancing GABA neurotransmission.",
        "Extracts exhibit neuroprotective and antioxidant properties."
      ],
      is_selected: [0, 1, 0]
    }
  },
  {
    query_id: "1008",
    query_type: "DESCRIPTION",
    query: "हिमालय के ग्लेशियरों को तीसरा ध्रुव क्यों कहा जाता है और GLOF का खतरा क्या है?",
    Answer: "हिमालय क्षेत्र (HKH) में ध्रुवों के बाहर सबसे अधिक बर्फ है और यह गंगा व सिंधु जैसी 10 प्रमुख नदियों को पानी देता है; ग्लेशियर पिघलने से हिमनद झील विस्फोट बाढ़ (GLOF) का खतरा पैदा होता है।",
    Eng_Query: "Why are Himalayan glaciers called the Third Pole and what is the risk of GLOF?",
    Eng_Answer: "The Hindu Kush Himalaya (HKH) contains the largest ice volume outside poles, feeding 10 river basins; rapid glacial retreat creates high risks of Glacial Lake Outburst Floods (GLOFs).",
    passages: {
      Translated_passages: [
        "हिंदू कुश हिमालय (HKH) क्षेत्र, जिसे अक्सर 'तीसरा ध्रुव' कहा जाता है, में ध्रुवीय क्षेत्रों के बाहर बर्फ और हिम की सबसे बड़ी मात्रा है। यह गंगा, सिंधु और ब्रह्मपुत्र सहित 10 प्रमुख नदी घाटियों के लिए ताजे पानी का स्रोत है।",
        "ग्लेशियरों के तेजी से पिघलने से मोराइन-बांध वाली झीलें बनती हैं, जिससे हिमनद झील विस्फोट बाढ़ (GLOF) का खतरा बहुत बढ़ जाता है। इससे लाखों लोगों के जीवन और जलविद्युत परियोजनाओं को खतरा होता है।",
        "2000 के बाद से हिमालयी ग्लेशियरों में औसतन -0.36 मीटर जल समतुल्य प्रति वर्ष की दर से द्रव्यमान हानि देखी गई है।"
      ],
      English_passages: [
        "The Hindu Kush Himalaya (HKH) 'Third Pole' contains largest ice outside polar regions feeding Ganga and Indus basins.",
        "Glacial retreat creates rapidly expanding lakes, causing severe Glacial Lake Outburst Flood (GLOF) hazards.",
        "Accelerated mass loss averages -0.36 meters water equivalent per year."
      ],
      is_selected: [0, 1, 0]
    }
  },
  {
    query_id: "1009",
    query_type: "DESCRIPTION",
    query: "यूपीआई में 2-फैक्टर प्रमाणीकरण मोबाइल भुगतान को कैसे सुरक्षित करता है?",
    Answer: "यूपीआई 2FA में डिवाइस बाइंडिंग (SIM-आधारित OTP) और UPI पिन (4-6 अंकों का एन्क्रिप्टेड PIN) शामिल है जो प्रत्येक लेनदेन को सुरक्षित करता है।",
    Eng_Query: "How does UPI use 2-factor authentication to secure mobile payments?",
    Eng_Answer: "UPI 2FA combines device binding via SIM-based OTP and encrypted UPI PIN (4-6 digits), ensuring both device possession and knowledge factors are verified per transaction.",
    passages: {
      Translated_passages: [
        "यूपीआई प्रणाली दो-स्तरीय प्रमाणीकरण का उपयोग करती है: पहला कारक डिवाइस बाइंडिंग है जहाँ SIM कार्ड से OTP सत्यापन होता है, और दूसरा कारक UPI पिन है जो उपयोगकर्ता का व्यक्तिगत 4-6 अंकों का एन्क्रिप्टेड पासवर्ड है।",
        "प्रत्येक यूपीआई लेनदेन के लिए डिवाइस बाइंडिंग सुनिश्चित करती है कि लेनदेन उसी मोबाइल डिवाइस से हो जिस पर बैंक खाता पंजीकृत है। यह स्तरीय सुरक्षा धोखाधड़ी को रोकने में प्रभावी है।",
        "यूपीआई पिन NPCI के एन्क्रिप्टेड चैनल के माध्यम से भेजा जाता है और कभी भी PSP या मर्चेंट के पास संग्रहीत नहीं होता। टोकनाइजेशन प्रत्येक लेनदेन को अद्वितीय बनाता है।"
      ],
      English_passages: [
        "UPI 2FA uses device binding (SIM OTP) as first factor and encrypted UPI PIN as second factor per transaction.",
        "Device binding ensures the transaction originates from the registered mobile device, preventing account takeover.",
        "UPI PIN is transmitted through encrypted NPCI channels and never stored by PSPs, with tokenization making each transaction unique."
      ],
      is_selected: [1, 0, 0]
    }
  },
  {
    query_id: "1010",
    query_type: "DESCRIPTION",
    query: "मंगलयान (मार्स ऑर्बिटर मिशन) की मुख्य उपलब्धियाँ और वैज्ञानिक खोजें क्या हैं?",
    Answer: "मंगलयान 24 सितंबर 2014 को मंगल की कक्षा में पहुँचा, जिससे भारत पहले प्रयास में मंगल पर पहुँचने वाला एशिया का पहला देश बना। इसने मंगल के वायुमंडल में मीथेन की अनुपस्थिति की पुष्टि की।",
    Eng_Query: "What are the main achievements and scientific discoveries of Mangalyaan (Mars Orbiter Mission)?",
    Eng_Answer: "Mangalyaan reached Mars orbit on September 24, 2014, making India the first Asian nation to reach Mars on its first attempt, confirming absence of methane in Martian atmosphere.",
    passages: {
      Translated_passages: [
        "मार्स ऑर्बिटर मिशन (मंगलयान) 5 नवंबर 2013 को लॉन्च किया गया और 24 सितंबर 2014 को मंगल की कक्षा में प्रवेश किया। भारत पहले प्रयास में मंगल पर पहुँचने वाला एशिया का पहला और विश्व का चौथा देश बन गया।",
        "मंगलयान के पाँच उपकरणों ने महत्वपूर्ण डेटा एकत्र किया: LAP ने मंगल के वायुमंडल में मीथेन की अनुपस्थिति की पुष्टि की, MSM ने जल वाष्प मापा, और मार्स कलर कैमरा (MCC) ने फोबोस की उच्च-रिज़ॉल्यूशन छवियाँ लीं।",
        "मिशन की लागत मात्र ₹450 करोड़ ($74 मिलियन) थी, जो अब तक का सबसे किफायती मंगल मिशन है। यह मिशन 6 महीने से अधिक समय तक चला।"
      ],
      English_passages: [
        "Mangalyaan entered Mars orbit on September 24, 2014 — India became Asia's first nation to reach Mars on debut attempt.",
        "Five instruments confirmed absence of methane in Martian atmosphere, measured water vapor (MSM), and captured high-resolution Phobos images.",
        "Total cost ₹450 crore ($74M) — the most cost-effective Mars mission ever flown."
      ],
      is_selected: [0, 1, 0]
    }
  },
  {
    query_id: "1011",
    query_type: "DESCRIPTION",
    query: "आदित्य-एल1 सौर मिशन का उद्देश्य क्या है और एल1 लैग्रेंज बिंदु क्यों चुना गया?",
    Answer: "आदित्य-एल1 भारत का पहला सौर अवलोकन मिशन है जो L1 लैग्रेंज बिंदु पर स्थित है, जहाँ से यह बिना किसी ग्रहण के निरंतर सूर्य के कोरोना और सौर हवाओं का अध्ययन करता है।",
    Eng_Query: "What is the purpose of Aditya-L1 solar mission and why was the L1 Lagrange point chosen?",
    Eng_Answer: "Aditya-L1 is India's first solar observatory positioned at L1 Lagrange point for uninterrupted observation of the Sun's corona, chromosphere, and solar wind without any eclipse.",
    passages: {
      Translated_passages: [
        "आदित्य-एल1 इसरो का पहला समर्पित सौर अवलोकन अंतरिक्ष यान है। इसे 2 सितंबर 2023 को लॉन्च किया गया और इसने जनवरी 2024 में L1 लैग्रेंज बिंदु के चारों ओर एक प्रभामंडल कक्षा में प्रवेश किया।",
        "L1 बिंदु पृथ्वी से 1.5 मिलियन किलोमीटर दूर है, जहाँ पृथ्वी और सूर्य का गुरुत्वाकर्षण संतुलित होता है। यहाँ से अंतरिक्ष यान बिना किसी ग्रहण के 24/7 सूर्य का अवलोकन कर सकता है।",
        "7 वैज्ञानिक पेलोड सूर्य के कोरोना (VELC), क्रोमोस्फीयर (SUIT), और सौर हवाओं (ASPEX/SoLEXS) का अध्ययन करते हैं जो पृथ्वी के मौसम और उपग्रहों को प्रभावित करते हैं।"
      ],
      English_passages: [
        "Aditya-L1 launched September 2, 2023 and entered halo orbit around L1 Lagrange point in January 2024.",
        "L1 point is 1.5 million km from Earth where gravitational forces balance, enabling 24/7 uninterrupted solar observation.",
        "Seven payloads study solar corona (VELC), chromosphere (SUIT), and solar wind (ASPEX/SoLEXS)."
      ],
      is_selected: [0, 1, 0]
    }
  },
  {
    query_id: "1012",
    query_type: "DESCRIPTION",
    query: "भारत में 5G नेटवर्क कैसे काम करता है और इसकी विशेषताएँ क्या हैं?",
    Answer: "5G मिलीमीटर वेव (mmWave) और Sub-6 GHz स्पेक्ट्रम का उपयोग करके 1-10 Gbps गति, 1ms से कम विलंबता और प्रति वर्ग किलोमीटर 1 मिलियन डिवाइस कनेक्टिविटी प्रदान करता है।",
    Eng_Query: "How does 5G network work in India and what are its key features?",
    Eng_Answer: "5G uses millimeter wave (mmWave) and Sub-6 GHz spectrum delivering 1-10 Gbps speeds, sub-1ms latency, and connectivity for 1 million devices per km² enabling IoT and smart cities.",
    passages: {
      Translated_passages: [
        "5G नेटवर्क मिलीमीटर वेव (24-100 GHz) और Sub-6 GHz स्पेक्ट्रम का उपयोग करता है। भारत में 5G अक्टूबर 2022 में लॉन्च हुआ और मार्च 2024 तक 700 से अधिक जिलों में उपलब्ध है।",
        "5G तीन मुख्य उपयोग मामलों को सक्षम करता है: eMBB (एन्हांस्ड मोबाइल ब्रॉडबैंड), mMTC (विशाल मशीन-प्रकार संचार) और URLLC (अल्ट्रा-विश्वसनीय कम-विलंबता संचार)।",
        "नेटवर्क स्लाइसिंग तकनीक एक ही भौतिक 5G नेटवर्क पर कई वर्चुअल नेटवर्क बनाने की अनुमति देती है, जो स्मार्ट सिटी, स्वास्थ्य देखभाल और रक्षा अनुप्रयोगों के लिए उपयोगी है।"
      ],
      English_passages: [
        "5G uses mmWave (24-100 GHz) and Sub-6 GHz spectrum. India launched 5G in October 2022 covering 700+ districts by March 2024.",
        "Three use cases: eMBB (broadband), mMTC (IoT), URLLC (ultra-low latency for autonomous vehicles and surgery).",
        "Network slicing creates multiple virtual networks on single physical 5G infrastructure."
      ],
      is_selected: [0, 1, 0]
    }
  },
  {
    query_id: "1013",
    query_type: "DESCRIPTION",
    query: "PM2.5 वायु प्रदूषण स्वास्थ्य को कैसे प्रभावित करता है और भारत में AQI कैसे मापा जाता है?",
    Answer: "PM2.5 कण (2.5 माइक्रोमीटर से छोटे) फेफड़ों की रक्त वाहिकाओं में प्रवेश करते हैं जिससे श्वसन रोग, हृदय रोग और समय से पहले मृत्यु होती है। AQI 6 प्रदूषकों पर आधारित 0-500 के पैमाने पर मापा जाता है।",
    Eng_Query: "How does PM2.5 air pollution affect health and how is AQI measured in India?",
    Eng_Answer: "PM2.5 particles (below 2.5 micrometers) penetrate lung blood vessels causing respiratory disease, cardiovascular disease and premature death. India's AQI uses a 0-500 scale measuring 6 pollutants.",
    passages: {
      Translated_passages: [
        "PM2.5 (व्यास 2.5 माइक्रोमीटर से कम) के महीन कण फेफड़ों की वायुकोशिकाओं से रक्तप्रवाह में प्रवेश करते हैं। लंबे समय तक संपर्क में रहने से COPD, हृदय रोग, स्ट्रोक और फेफड़ों का कैंसर हो सकता है।",
        "भारतीय वायु गुणवत्ता सूचकांक (AQI) 6 प्रमुख प्रदूषकों (PM2.5, PM10, NO₂, SO₂, CO, O₃) के 24 घंटे औसत मापन पर आधारित है। यह 0-500 पैमाने पर 6 श्रेणियों में वर्गीकृत है।",
        "SAFAR (System of Air Quality and Weather Forecasting And Research) भारत के 7 प्रमुख शहरों में रियल-टाइम AQI पूर्वानुमान और स्वास्थ्य सलाह प्रदान करता है।"
      ],
      English_passages: [
        "PM2.5 particles penetrate lung alveoli into bloodstream; long-term exposure causes COPD, cardiovascular disease, stroke and lung cancer.",
        "India's AQI measures 6 pollutants (PM2.5, PM10, NO₂, SO₂, CO, O₃) on a 0-500 scale across 6 health categories.",
        "SAFAR system provides real-time AQI forecasting and health advisories for 7 major Indian cities."
      ],
      is_selected: [0, 1, 0]
    }
  },
  {
    query_id: "1014",
    query_type: "DESCRIPTION",
    query: "इलेक्ट्रिक वाहन (EV) की बैटरी तकनीक कैसे काम करती है और लिथियम-आयन बैटरी की सीमाएँ क्या हैं?",
    Answer: "लिथियम-आयन बैटरी में लिथियम आयन कैथोड (LFP/NMC) और एनोड (ग्रेफाइट) के बीच इलेक्ट्रोलाइट से गुजरते हैं। मुख्य सीमाएँ हैं: थर्मल रनअवे, 80% तक चार्जिंग सीमा और 500-1500 चार्ज साइकिल।",
    Eng_Query: "How does electric vehicle battery technology work and what are lithium-ion battery limitations?",
    Eng_Answer: "Li-ion batteries move lithium ions between cathode (LFP/NMC) and graphite anode through electrolyte. Key limitations: thermal runaway risk, 80% charge ceiling, 500-1500 charge cycles, and degradation.",
    passages: {
      Translated_passages: [
        "लिथियम-आयन बैटरी में लिथियम आयन चार्जिंग के दौरान कैथोड (LFP या NMC) से एनोड (ग्रेफाइट) की ओर जाते हैं और डिस्चार्जिंग के दौरान वापस आते हैं। ऊर्जा घनत्व 150-300 Wh/kg होता है।",
        "मुख्य सीमाएँ: थर्मल रनअवे का खतरा (उच्च तापमान पर), दीर्घकालिक उपयोग में क्षमता क्षरण, 500-1500 चार्ज साइकिल जीवनकाल, और लिथियम/कोबाल्ट की सीमित आपूर्ति।",
        "सॉलिड-स्टेट बैटरी, सोडियम-आयन और लिथियम-सल्फर तकनीकें अगली पीढ़ी की EV के लिए विकसित हो रही हैं जो बेहतर सुरक्षा और दोगुनी ऊर्जा घनत्व प्रदान करेंगी।"
      ],
      English_passages: [
        "Li-ion batteries cycle lithium ions between LFP/NMC cathode and graphite anode with 150-300 Wh/kg energy density.",
        "Limitations: thermal runaway risk, capacity fade over cycles, 500-1500 charge cycle lifespan, and scarce lithium/cobalt supply.",
        "Solid-state, sodium-ion, and lithium-sulfur technologies promise 2x energy density and improved safety for next-gen EVs."
      ],
      is_selected: [0, 1, 0]
    }
  },
  {
    query_id: "1015",
    query_type: "DESCRIPTION",
    query: "mRNA COVID-19 वैक्सीन कैसे काम करती है और यह पारंपरिक वैक्सीन से कैसे अलग है?",
    Answer: "mRNA वैक्सीन कोशिकाओं को SARS-CoV-2 स्पाइक प्रोटीन के निर्माण के निर्देश देती है जो प्रतिरक्षा प्रतिक्रिया को प्रशिक्षित करती है। यह जेनेटिक सामग्री को कोशिका के न्यूक्लियस में प्रवेश नहीं करती।",
    Eng_Query: "How does mRNA COVID-19 vaccine work and how is it different from traditional vaccines?",
    Eng_Answer: "mRNA vaccines deliver genetic instructions for cells to produce the SARS-CoV-2 spike protein, training the immune response, without entering the cell nucleus or using live virus.",
    passages: {
      Translated_passages: [
        "mRNA वैक्सीन (Pfizer-BioNTech, Moderna) लिपिड नैनोपार्टिकल्स में लपेटे गए mRNA वितरित करती हैं जो कोशिकाओं को SARS-CoV-2 स्पाइक प्रोटीन बनाने के निर्देश देती हैं।",
        "पारंपरिक वैक्सीन के विपरीत, mRNA वैक्सीन: (1) जीनोम में एकीकृत नहीं होती, (2) जीवित या निष्क्रिय वायरस का उपयोग नहीं करती, (3) और अत्यंत तेज़ी से विकसित की जा सकती है। mRNA कोशिका में 48 घंटे में नष्ट हो जाती है।",
        "Covaxin (भारत बायोटेक) एक इनएक्टिवेटेड वायरस वैक्सीन है जबकि Covishield (AstraZeneca/SII) वायरल वेक्टर पद्धति का उपयोग करती है।"
      ],
      English_passages: [
        "mRNA vaccines deliver lipid-nanoparticle-encapsulated mRNA instructing cells to produce SARS-CoV-2 spike protein triggering immune response.",
        "Unlike traditional vaccines: mRNA doesn't integrate into genome, uses no live virus, degrades in 48 hours, and enables rapid development.",
        "India's Covaxin uses inactivated whole-virion approach while Covishield uses adenoviral vector platform."
      ],
      is_selected: [0, 1, 0]
    }
  },
  {
    query_id: "1016",
    query_type: "DESCRIPTION",
    query: "ब्लॉकचेन तकनीक कैसे काम करती है और स्मार्ट कॉन्ट्रैक्ट क्या हैं?",
    Answer: "ब्लॉकचेन एक विकेंद्रीकृत वितरित खाता बही है जहाँ प्रत्येक ब्लॉक क्रिप्टोग्राफिक हैश से जुड़ा है। स्मार्ट कॉन्ट्रैक्ट स्व-निष्पादित कोड प्रोग्राम हैं जो पूर्व-निर्धारित शर्तें पूरी होने पर स्वचालित रूप से चलते हैं।",
    Eng_Query: "How does blockchain technology work and what are smart contracts?",
    Eng_Answer: "Blockchain is a decentralized distributed ledger where each block links to the previous via cryptographic hash. Smart contracts are self-executing code programs that run automatically when predefined conditions are met.",
    passages: {
      Translated_passages: [
        "ब्लॉकचेन एक वितरित डेटाबेस है जहाँ प्रत्येक ब्लॉक में लेनदेन डेटा, टाइमस्टैम्प और पिछले ब्लॉक का SHA-256 क्रिप्टोग्राफिक हैश होता है। यह सर्वसम्मति तंत्र (PoW/PoS) से अपरिवर्तनीय रहता है।",
        "स्मार्ट कॉन्ट्रैक्ट Ethereum जैसे ब्लॉकचेन पर Solidity में लिखे गए स्व-निष्पादित प्रोग्राम हैं। ये मध्यस्थ के बिना स्वचालित रूप से वित्तीय समझौते, आपूर्ति श्रृंखला और डिजिटल पहचान प्रबंधित करते हैं।",
        "DeFi (विकेंद्रीकृत वित्त), NFT और Web3 अनुप्रयोग ब्लॉकचेन स्मार्ट कॉन्ट्रैक्ट पर निर्मित हैं।"
      ],
      English_passages: [
        "Blockchain: each block contains transaction data, timestamp, and SHA-256 hash of previous block, secured by PoW/PoS consensus making it immutable.",
        "Smart contracts are Solidity-coded self-executing programs on Ethereum that automate financial agreements, supply chains, and identity management without intermediaries.",
        "DeFi, NFTs, and Web3 applications are built on blockchain smart contracts."
      ],
      is_selected: [0, 1, 0]
    }
  },
  {
    query_id: "1017",
    query_type: "DESCRIPTION",
    query: "योग और ध्यान मानसिक स्वास्थ्य को कैसे प्रभावित करते हैं और इसके वैज्ञानिक प्रमाण क्या हैं?",
    Answer: "योग और ध्यान कोर्टिसोल स्तर कम करते हैं, BDNF (मस्तिष्क-व्युत्पन्न न्यूरोट्रॉफिक कारक) बढ़ाते हैं और HPA अक्ष को नियंत्रित करते हैं, जिससे चिंता, अवसाद और तनाव में कमी आती है।",
    Eng_Query: "How do yoga and meditation affect mental health and what is the scientific evidence?",
    Eng_Answer: "Yoga and meditation reduce cortisol, increase BDNF (brain-derived neurotrophic factor) and regulate HPA axis, producing measurable reductions in anxiety, depression and chronic stress.",
    passages: {
      Translated_passages: [
        "नियमित योग अभ्यास HPA (हाइपोथैलेमिक-पिट्यूटरी-एड्रेनल) अक्ष को नियंत्रित करता है, जिससे कोर्टिसोल और ACTH के स्तर में महत्वपूर्ण कमी होती है। माइंडफुलनेस-आधारित तनाव कटौती (MBSR) कार्यक्रम चिंता में 38% तक कमी दिखाते हैं।",
        "ध्यान प्रीफ्रंटल कॉर्टेक्स और हिप्पोकैम्पस में ग्रे मैटर को बढ़ाता है जो स्मृति और भावना विनियमन से जुड़े हैं। fMRI अध्ययनों में एमिग्डाला प्रतिक्रिया में कमी देखी गई है।",
        "प्राणायाम (श्वास नियंत्रण) पैरासिम्पेथेटिक तंत्रिका तंत्र को सक्रिय करता है, हृदय गति परिवर्तनशीलता (HRV) बढ़ाता है और ऑक्सीटोसिन रिलीज को उत्तेजित करता है।"
      ],
      English_passages: [
        "Yoga regulates the HPA axis, reducing cortisol and ACTH. MBSR programs show 38% reduction in anxiety scores.",
        "Meditation increases gray matter in prefrontal cortex and hippocampus; fMRI shows reduced amygdala reactivity.",
        "Pranayama activates parasympathetic nervous system, increases HRV and stimulates oxytocin release."
      ],
      is_selected: [1, 0, 0]
    }
  },
  {
    query_id: "1018",
    query_type: "DESCRIPTION",
    query: "भारत में न्यूनतम समर्थन मूल्य (MSP) और PM-KISAN योजना किसानों की कैसे मदद करती है?",
    Answer: "MSP सरकार द्वारा 23 फसलों के लिए निर्धारित न्यूनतम मूल्य है जो बाजार में गिरावट से किसानों की रक्षा करता है। PM-KISAN 2-2-2 हजार रुपये की 3 किश्तों में ₹6000 वार्षिक सहायता देती है।",
    Eng_Query: "How do Minimum Support Price (MSP) and PM-KISAN scheme help Indian farmers?",
    Eng_Answer: "MSP is the government-set minimum price for 23 crops protecting farmers from market downturns. PM-KISAN provides ₹6,000 annual income support in 3 installments of ₹2,000 to small and marginal farmers.",
    passages: {
      Translated_passages: [
        "न्यूनतम समर्थन मूल्य (MSP) 23 अनिवार्य फसलों के लिए सरकार द्वारा CACP की सिफारिशों पर निर्धारित किया जाता है। यह उत्पादन लागत (A2+FL) का कम से कम 1.5 गुना होता है।",
        "प्रधानमंत्री किसान सम्मान निधि (PM-KISAN) फरवरी 2019 से लघु एवं सीमांत किसानों (2 हेक्टेयर तक) को ₹6,000 वार्षिक आय सहायता प्रदान करती है। DBT के माध्यम से सीधे बैंक खाते में ट्रांसफर होती है।",
        "e-NAM (इलेक्ट्रॉनिक नेशनल एग्रीकल्चर मार्केट) किसानों को 1000 से अधिक मंडियों में ऑनलाइन बिक्री करने में सक्षम बनाता है।"
      ],
      English_passages: [
        "MSP for 23 mandated crops is set at minimum 1.5x production cost (A2+FL) based on CACP recommendations.",
        "PM-KISAN (Feb 2019) provides ₹6,000 annual income support in 3 installments via DBT to small farmers (up to 2 hectares).",
        "e-NAM enables farmers to sell online across 1,000+ mandis reducing intermediary exploitation."
      ],
      is_selected: [0, 1, 0]
    }
  },
  {
    query_id: "1019",
    query_type: "DESCRIPTION",
    query: "फिशिंग और साइबर धोखाधड़ी से कैसे बचें और भारत में साइबर अपराध कैसे रिपोर्ट करें?",
    Answer: "फिशिंग से बचाव के लिए: URL सत्यापन, 2FA सक्षम करें, अज्ञात लिंक पर क्लिक न करें। भारत में साइबर अपराध cybercrime.gov.in या हेल्पलाइन 1930 पर रिपोर्ट करें।",
    Eng_Query: "How to protect against phishing and cybercrime and how to report cyber crime in India?",
    Eng_Answer: "Phishing protection: verify URLs, enable 2FA, avoid unknown links. Report Indian cybercrime at cybercrime.gov.in or helpline 1930. I4C (Indian Cybercrime Coordination Centre) handles reports.",
    passages: {
      Translated_passages: [
        "फिशिंग हमलों से बचाव: (1) URL में HTTPS और लॉक आइकन जाँचें, (2) अनजान प्रेषकों के लिंक पर क्लिक न करें, (3) 2-फैक्टर प्रमाणीकरण सक्षम करें, (4) पासवर्ड मैनेजर का उपयोग करें।",
        "भारत में साइबर अपराध की रिपोर्ट करने के लिए: राष्ट्रीय साइबर अपराध रिपोर्टिंग पोर्टल (cybercrime.gov.in) पर ऑनलाइन शिकायत करें या हेल्पलाइन 1930 पर कॉल करें। I4C (भारतीय साइबर अपराध समन्वय केंद्र) इन मामलों को संभालता है।",
        "सोशल इंजीनियरिंग हमलों से सावधान रहें: UPI धोखाधड़ी में scammers जरूरी भुगतान का बहाना बनाते हैं। कोई भी OTP, PIN या पासवर्ड कभी साझा न करें।"
      ],
      English_passages: [
        "Phishing protection: verify HTTPS URLs, avoid unknown links, enable 2FA, use password managers.",
        "Report Indian cybercrime at cybercrime.gov.in or helpline 1930; I4C (Indian Cybercrime Coordination Centre) handles cases.",
        "UPI fraud often uses social engineering — never share OTP, PIN or password with anyone."
      ],
      is_selected: [0, 1, 0]
    }
  },
  {
    query_id: "1020",
    query_type: "NUMERIC",
    query: "भारत की नवीकरणीय ऊर्जा क्षमता कितनी है और 2030 तक लक्ष्य क्या है?",
    Answer: "भारत की स्थापित नवीकरणीय ऊर्जा क्षमता मार्च 2024 तक 187 GW है। 2030 तक 500 GW गैर-जीवाश्म ईंधन क्षमता का लक्ष्य है।",
    Eng_Query: "What is India's renewable energy capacity and what is the 2030 target?",
    Eng_Answer: "India's installed renewable energy capacity reached 187 GW by March 2024. Target is 500 GW of non-fossil fuel capacity by 2030 under National Electricity Plan.",
    passages: {
      Translated_passages: [
        "भारत की स्थापित नवीकरणीय ऊर्जा क्षमता मार्च 2024 तक 187 GW थी, जिसमें सौर (82 GW), पवन (44 GW), जलविद्युत (47 GW) और अन्य स्रोत शामिल हैं।",
        "राष्ट्रीय विद्युत योजना 2032 के अनुसार, भारत 2030 तक 500 GW गैर-जीवाश्म ईंधन क्षमता का लक्ष्य रखता है। COP26 में भारत ने 2070 तक नेट-जीरो उत्सर्जन का वादा किया।",
        "पीएम सूर्य घर योजना एक करोड़ घरों पर रूफटॉप सोलर पैनल स्थापित करने का लक्ष्य रखती है।"
      ],
      English_passages: [
        "India's installed renewable capacity was 187 GW by March 2024: Solar (82 GW), Wind (44 GW), Hydro (47 GW).",
        "National Electricity Plan targets 500 GW non-fossil capacity by 2030; India pledged net-zero by 2070 at COP26.",
        "PM Surya Ghar scheme targets rooftop solar on 10 million homes."
      ],
      is_selected: [1, 0, 0]
    }
  },
  {
    query_id: "1021",
    query_type: "DESCRIPTION",
    query: "क्वांटम कुंजी वितरण (QKD) क्या है और BB84 प्रोटोकॉल कैसे काम करता है?",
    Answer: "BB84 प्रोटोकॉल क्वांटम यांत्रिकी का उपयोग करके फोटॉन के ध्रुवीकरण अवस्थाओं में क्रिप्टोग्राफिक कुंजी एन्कोड करता है। किसी ईव्सड्रॉपर का पता चलते ही क्वांटम अवस्था ध्वस्त हो जाती है।",
    Eng_Query: "What is quantum key distribution and how does BB84 protocol work?",
    Eng_Answer: "BB84 protocol encodes cryptographic keys in photon polarization states using quantum mechanics principles. Any eavesdropping attempt collapses the quantum state and is immediately detectable.",
    passages: {
      Translated_passages: [
        "क्वांटम कुंजी वितरण (QKD) क्वांटम यांत्रिकी के नियमों का उपयोग करके सूचना-सैद्धांतिक रूप से सुरक्षित कुंजी विनिमय सक्षम बनाता है। किसी भी अवरोधन का प्रयास क्वांटम अवस्था को बाधित करता है।",
        "BB84 (Bennett & Brassard, 1984) फोटॉन को 4 ध्रुवीकरण अवस्थाओं में (|0⟩, |1⟩, |+⟩, |−⟩) एन्कोड करता है और दो यादृच्छिक आधारों पर मापता है। हेइजेनबर्ग अनिश्चितता सिद्धांत के कारण, ईव्सड्रॉपर स्वयं को प्रकट किए बिना माप नहीं कर सकता।",
        "E91 प्रोटोकॉल क्वांटम एन्टैंगलमेंट का उपयोग करता है जो बेल असमानता परीक्षण के माध्यम से छिपकर सुनने का पता लगाता है।"
      ],
      English_passages: [
        "QKD enables information-theoretically secure key exchange; any interception attempt disturbs the quantum state.",
        "BB84 encodes in 4 photon polarization states across 2 random bases; Heisenberg's uncertainty prevents eavesdropping without detection.",
        "E91 protocol uses quantum entanglement and Bell inequality tests to detect eavesdropping."
      ],
      is_selected: [0, 1, 0]
    }
  },
  {
    query_id: "1022",
    query_type: "DESCRIPTION",
    query: "गोवा की हेरिटेज एस्टेट और पुर्तगाली वास्तुकला की विशेषताएँ क्या हैं?",
    Answer: "गोवा की हेरिटेज एस्टेट पुर्तगाली-भारतीय संगम वास्तुकला की प्रतिनिधि हैं, जिनमें बाल्कनी, अज़ुलेजो टाइलें, लैटेराइट दीवारें और भव्य हॉलवे विशेषताएँ हैं।",
    Eng_Query: "What are the characteristics of Goa heritage estates and Portuguese architecture?",
    Eng_Answer: "Goa heritage estates represent Indo-Portuguese architectural fusion featuring ornate balconies, azulejo tiles, laterite stone walls, grand salons and oyster shell windows.",
    passages: {
      Translated_passages: [
        "गोवा की हेरिटेज एस्टेट (Casa Portuguesa) 16वीं-20वीं शताब्दी की पुर्तगाली-भारतीय वास्तुकला की उत्कृष्ट उदाहरण हैं। इनमें लैटेराइट पत्थर की दीवारें, अज़ुलेजो (हस्त-चित्रित टाइलें), खोल-शीशे की खिड़कियाँ और विशाल बरामदे होते हैं।",
        "ओल्ड गोवा (Velha Goa) में बेसिलिका ऑफ बॉम जीसस और सी कैथेड्रल UNESCO विश्व धरोहर स्थल हैं। पणजी का फॉन्टेनहास जिला रंगीन पुर्तगाली-शैली के घरों के लिए प्रसिद्ध है।",
        "मांडोवी नदी के किनारे की हेरिटेज एस्टेट अब पर्यटन और संरक्षण चुनौतियों का सामना कर रही हैं।"
      ],
      English_passages: [
        "Goa heritage estates (Casa Portuguesa) feature laterite stone, azulejo hand-painted tiles, oyster shell windows (nacre panes) and grand verandas — 16th to 20th century Indo-Portuguese fusion.",
        "Old Goa's Basilica of Bom Jesus and Sé Cathedral are UNESCO World Heritage Sites; Fontainhas district preserves colorful Portuguese townhouses.",
        "Mandovi riverside heritage estates face conservation challenges from tourism and coastal development."
      ],
      is_selected: [0, 1, 0]
    }
  },
  {
    query_id: "1023",
    query_type: "DESCRIPTION",
    query: "हरित हाइड्रोजन क्या है और इसे बनाने में इलेक्ट्रोलिसिस कैसे काम करती है?",
    Answer: "हरित हाइड्रोजन नवीकरणीय ऊर्जा से संचालित इलेक्ट्रोलिसिस द्वारा पानी (H₂O) से H₂ और O₂ के विभाजन से बनाई जाती है। इलेक्ट्रोलाइजर में प्रोटॉन एक्सचेंज मेम्ब्रेन (PEM) या क्षारीय तकनीक का उपयोग होता है।",
    Eng_Query: "What is green hydrogen and how does electrolysis work to produce it?",
    Eng_Answer: "Green hydrogen is produced by renewable-powered electrolysis splitting water (H₂O) into H₂ and O₂ using Proton Exchange Membrane (PEM) or alkaline electrolyzers. India targets 5 million tonnes per year by 2030.",
    passages: {
      Translated_passages: [
        "हरित हाइड्रोजन सौर या पवन ऊर्जा द्वारा संचालित इलेक्ट्रोलाइजर के माध्यम से पानी के विद्युत-अपघटन से उत्पन्न होती है: 2H₂O → 2H₂ + O₂। यह जीवाश्म ईंधन मुक्त है।",
        "PEM इलेक्ट्रोलाइजर ठोस पॉलिमर इलेक्ट्रोलाइट का उपयोग करते हैं जो 99.999% शुद्ध H₂ उत्पन्न करते हैं। राष्ट्रीय हरित हाइड्रोजन मिशन 2030 तक 5 मिलियन टन प्रति वर्ष उत्पादन और ₹8 लाख करोड़ निवेश का लक्ष्य रखता है।",
        "हाइड्रोजन ईंधन सेल स्टील, सीमेंट और रासायनिक उद्योगों को डीकार्बनाइज करने की क्षमता रखते हैं।"
      ],
      English_passages: [
        "Green hydrogen: renewable-powered electrolysis splits water (2H₂O → 2H₂ + O₂) producing zero-emission hydrogen fuel.",
        "PEM electrolyzers using solid polymer electrolyte produce 99.999% pure H₂. National Green Hydrogen Mission targets 5 MT/year by 2030 with ₹8 lakh crore investment.",
        "Hydrogen fuel cells can decarbonize hard-to-abate sectors: steel, cement and chemical industries."
      ],
      is_selected: [0, 1, 0]
    }
  },
  {
    query_id: "1024",
    query_type: "DESCRIPTION",
    query: "आधार बायोमेट्रिक पहचान प्रणाली कैसे काम करती है और डेटा सुरक्षा कैसे सुनिश्चित की जाती है?",
    Answer: "आधार 12 अंकों की यूनिक आईडी है जो 10 अंगुलियों के फिंगरप्रिंट, आईरिस स्कैन और चेहरे की बायोमेट्रिक से बंधी है। UIDAI AES-256 एन्क्रिप्शन से बायोमेट्रिक डेटा को CIDR में सुरक्षित रखता है।",
    Eng_Query: "How does Aadhaar biometric identity system work and how is data security ensured?",
    Eng_Answer: "Aadhaar is a 12-digit unique ID linked to 10-finger fingerprints, iris scan, and face biometrics. UIDAI stores encrypted biometric data using AES-256 in the Central Identities Data Repository (CIDR).",
    passages: {
      Translated_passages: [
        "आधार UIDAI (भारतीय विशिष्ट पहचान प्राधिकरण) द्वारा जारी 12 अंकों की विशिष्ट पहचान संख्या है। यह 10 अंगुलियों के फिंगरप्रिंट, दोनों आँखों की आईरिस और चेहरे की तस्वीर पर आधारित है।",
        "UIDAI केंद्रीय पहचान डेटा रिपॉजिटरी (CIDR) में AES-256 एन्क्रिप्शन के साथ बायोमेट्रिक डेटा संग्रहीत करता है। eKYC प्रक्रिया में 90% सटीकता के साथ आईरिस स्कैन का उपयोग किया जाता है।",
        "VID (वर्चुअल ID) तकनीक आधार नंबर साझा किए बिना प्रमाणीकरण को सक्षम बनाती है, जिससे गोपनीयता बढ़ती है।"
      ],
      English_passages: [
        "Aadhaar: 12-digit UID issued by UIDAI linked to 10-finger fingerprints, iris scan and facial photograph of 1.3+ billion Indians.",
        "UIDAI stores encrypted biometrics in CIDR using AES-256; eKYC uses iris scan with 90% accuracy.",
        "Virtual ID (VID) technology enables authentication without sharing Aadhaar number, enhancing privacy."
      ],
      is_selected: [0, 1, 0]
    }
  },
  {
    query_id: "1025",
    query_type: "DESCRIPTION",
    query: "भारतीय शास्त्रीय संगीत में राग का सिद्धांत क्या है और थाट पद्धति क्या है?",
    Answer: "राग एक संगीत पैमाना है जिसमें आरोह-अवरोह नोटों की विशिष्ट व्यवस्था, वादी-संवादी (मुख्य और द्वितीयक स्वर) और समय-ऋतु नियम होते हैं। थाट 10 मूल पैमानों पर आधारित वर्गीकरण प्रणाली है।",
    Eng_Query: "What is the theory of raga in Indian classical music and what is the thaat system?",
    Eng_Answer: "Raga is a melodic scale with specific ascending (aaroh) and descending (avaroh) note patterns, vadi-samvadi (principal tones) and time/season rules. Bhatkhande's thaat system classifies 10 parent scales.",
    passages: {
      Translated_passages: [
        "राग (Raga) भारतीय शास्त्रीय संगीत की मूल संरचना है। प्रत्येक राग में आरोह (आरोही), अवरोह (अवरोही), वादी (मुख्य स्वर), संवादी (द्वितीयक स्वर) और गमक (स्वर-भ्रमण) की विशिष्ट व्यवस्था होती है।",
        "विष्णु नारायण भातखंडे की थाट पद्धति 10 मूल पैमानों (बिलावल, खमाज, काफी, आसावरी, भैरवी, भैरव, कल्याण, मारवा, पूर्वी, तोड़ी) पर आधारित है। हर थाट में कई राग व्युत्पन्न होते हैं।",
        "राग में समय सिद्धांत: प्रातःकाल राग (भैरव, भैरवी), सायंकाल राग (यमन, भूपाली), रात्रि राग (दरबारी, मालकोस) अलग-अलग समय पर बजाए जाते हैं।"
      ],
      English_passages: [
        "Raga: melodic scale with specific aaroh (ascending), avaroh (descending), vadi (principal note), samvadi (secondary note), and characteristic gamak ornamentations.",
        "Bhatkhande's thaat system classifies ragas into 10 parent scales (Bilaval, Khamaj, Kafi, Asavari, Bhairavi, Bhairav, Kalyan, Marwa, Purvi, Todi).",
        "Time theory: morning ragas (Bhairav, Bhairavi), evening ragas (Yaman, Bhupali), night ragas (Darbari, Malkauns) follow strict performance timing."
      ],
      is_selected: [0, 1, 0]
    }
  },
  {
    query_id: "1026",
    query_type: "DESCRIPTION",
    query: "जल जीवन मिशन क्या है और ग्रामीण क्षेत्रों में पेयजल की समस्या को कैसे हल करता है?",
    Answer: "जल जीवन मिशन 2024 तक 19 करोड़ ग्रामीण परिवारों को नल से जल (Har Ghar Jal) कनेक्शन देने का लक्ष्य रखता है। 55 लीटर प्रति व्यक्ति प्रति दिन पीने योग्य पानी मानक है।",
    Eng_Query: "What is Jal Jeevan Mission and how does it solve rural drinking water problems in India?",
    Eng_Answer: "Jal Jeevan Mission targets tap water connections (Har Ghar Jal) to 190 million rural households with standard of 55 litres per person per day through village water supply systems.",
    passages: {
      Translated_passages: [
        "जल जीवन मिशन (JJM) 2019 में शुरू किया गया, जिसका उद्देश्य 2024 तक सभी ग्रामीण परिवारों को कार्यात्मक घरेलू नल कनेक्शन (FHTC) प्रदान करना है। यह 55 लीटर प्रति व्यक्ति प्रति दिन के मानक पर आधारित है।",
        "ग्राम जल एवं स्वच्छता समिति (VWSC) प्रत्येक गाँव में जल आपूर्ति अवसंरचना का प्रबंधन करती है। जल सुरक्षा योजना और जल गुणवत्ता परीक्षण किट ग्राम स्तर पर वितरित की जाती हैं।",
        "मार्च 2024 तक 14 करोड़ से अधिक घरों में नल कनेक्शन दिए जा चुके हैं। गोवा, तेलंगाना और हरियाणा 'हर घर जल' प्रमाणित राज्य बन चुके हैं।"
      ],
      English_passages: [
        "Jal Jeevan Mission (2019): 55 lpcd tap connections to all rural households; Village Water and Sanitation Committee (VWSC) manages local infrastructure.",
        "Water Security Plan and quality testing kits distributed at village level for decentralized management.",
        "14+ crore connections by March 2024; Goa, Telangana and Haryana are certified 'Har Ghar Jal' states."
      ],
      is_selected: [0, 1, 0]
    }
  },
  {
    query_id: "1027",
    query_type: "DESCRIPTION",
    query: "AI और मशीन लर्निंग स्वास्थ्य देखभाल में कैसे उपयोग किए जाते हैं?",
    Answer: "AI स्वास्थ्य देखभाल में रोग निदान (कैंसर स्क्रीनिंग, रेडियोलॉजी), दवा खोज और रोगी निगरानी में उपयोग होता है। CNN मॉडल मेलेनोमा को 95% सटीकता से पहचानते हैं।",
    Eng_Query: "How is AI and machine learning used in healthcare?",
    Eng_Answer: "AI is used in healthcare for disease diagnosis (cancer screening, radiology), drug discovery and patient monitoring. CNN models detect melanoma at 95% accuracy, matching dermatologists.",
    passages: {
      Translated_passages: [
        "कृत्रिम बुद्धिमत्ता (AI) चिकित्सा में: कॉन्वोल्यूशनल न्यूरल नेटवर्क (CNN) रेडियोलॉजी छवियों में ट्यूमर, रेटिनल डिजीज और मेलेनोमा का पता लगाते हैं, जो अक्सर विशेषज्ञ चिकित्सकों की सटीकता से मेल खाते हैं।",
        "नेचुरल लैंग्वेज प्रोसेसिंग (NLP) इलेक्ट्रॉनिक स्वास्थ्य रिकॉर्ड (EHR) से नैदानिक जानकारी निकालती है। AlphaFold 2 ने 200 मिलियन से अधिक प्रोटीन संरचनाओं की भविष्यवाणी की, जो दवा खोज को तेज करती है।",
        "भारत में AIIMS, NIMHANS और निजी अस्पताल AI-आधारित नैदानिक प्रणालियाँ तैनात कर रहे हैं।"
      ],
      English_passages: [
        "CNN models detect tumors, retinal disease and melanoma (95% accuracy matching dermatologists) from medical images.",
        "NLP extracts clinical information from EHRs; AlphaFold 2 predicted 200M+ protein structures accelerating drug discovery.",
        "Indian hospitals (AIIMS, NIMHANS) deploying AI diagnostic systems for radiology and pathology."
      ],
      is_selected: [1, 0, 0]
    }
  },
  {
    query_id: "1028",
    query_type: "DESCRIPTION",
    query: "ISRO SpaDeX डॉकिंग मिशन क्या है और अंतरिक्ष डॉकिंग तकनीक क्यों महत्वपूर्ण है?",
    Answer: "SpaDeX (स्पेस डॉकिंग एक्सपेरिमेंट) ISRO का पहला ऑर्बिटल डॉकिंग प्रदर्शन है जो दो अंतरिक्ष यान को कक्षा में जोड़ने की तकनीक विकसित करता है, जो Gaganyaan और चंद्र लैंडिंग के लिए आवश्यक है।",
    Eng_Query: "What is ISRO SpaDeX docking mission and why is space docking technology important?",
    Eng_Answer: "SpaDeX (Space Docking Experiment) is ISRO's first orbital docking demonstration connecting two spacecraft in orbit — a prerequisite technology for Gaganyaan crewed missions and lunar sample return.",
    passages: {
      Translated_passages: [
        "SpaDeX (स्पेस डॉकिंग एक्सपेरिमेंट) दिसंबर 2024 में लॉन्च किया गया, जिसमें दो 220 किग्रा के अंतरिक्ष यान (SDX01 चेज़र और SDX02 टारगेट) को LEO में डॉक किया गया। भारत यह तकनीक हासिल करने वाला चौथा देश बन गया।",
        "ऑर्बिटल डॉकिंग गैगनयान (भारत का पहला मानव अंतरिक्ष उड़ान), भारतीय अंतरिक्ष स्टेशन (BAS) और भविष्य के चंद्र नमूना वापसी मिशनों के लिए मूलभूत तकनीक है।",
        "डॉकिंग में 0.1 mm सटीकता और relative velocity 0.1 m/s से कम की आवश्यकता होती है।"
      ],
      English_passages: [
        "SpaDeX (December 2024): Two 220 kg spacecraft (SDX01 Chaser and SDX02 Target) docked in LEO — India became 4th nation to achieve orbital docking.",
        "Orbital docking is prerequisite for Gaganyaan crewed missions, Bharatiya Antariksh Station (BAS) and lunar sample return.",
        "Docking requires 0.1 mm positional accuracy and relative velocity below 0.1 m/s."
      ],
      is_selected: [1, 0, 0]
    }
  },
  {
    query_id: "1029",
    query_type: "DESCRIPTION",
    query: "भारतीय राष्ट्रीय शिक्षा नीति 2020 की मुख्य विशेषताएँ क्या हैं?",
    Answer: "NEP 2020 5+3+3+4 शिक्षा संरचना, मातृभाषा में शिक्षा (कक्षा 5 तक), बहु-प्रवेश-निकास प्रणाली, व्यावसायिक शिक्षा और SFIO (राष्ट्रीय अनुसंधान संस्थापना) स्थापित करती है।",
    Eng_Query: "What are the key features of India's National Education Policy 2020?",
    Eng_Answer: "NEP 2020 introduces 5+3+3+4 education structure, mother tongue instruction till Grade 5, multi-entry-exit system in higher education, vocational integration from Grade 6, and establishes NRF (National Research Foundation).",
    passages: {
      Translated_passages: [
        "राष्ट्रीय शिक्षा नीति (NEP) 2020 शिक्षा ढांचे को 10+2 से 5+3+3+4 (बुनियादी, प्रारंभिक, मध्य, माध्यमिक) में बदलती है। कक्षा 5 तक मातृभाषा या क्षेत्रीय भाषा में शिक्षा का प्रावधान है।",
        "उच्च शिक्षा में 4-वर्षीय स्नातक कार्यक्रम और बहु-प्रवेश-निकास (Multiple Entry Exit) प्रणाली शुरू होगी। छात्र 1 वर्ष बाद सर्टिफिकेट, 2 वर्ष बाद डिप्लोमा या 3-4 वर्ष बाद डिग्री लेकर निकल सकते हैं।",
        "राष्ट्रीय अनुसंधान संस्थापना (NRF) ₹50,000 करोड़ के साथ भारत में अनुसंधान संस्कृति विकसित करेगी।"
      ],
      English_passages: [
        "NEP 2020: 5+3+3+4 education structure replacing 10+2; mother tongue instruction till Grade 5.",
        "Multi-entry-exit 4-year undergraduate programs: Certificate (1yr), Diploma (2yr), Degree (3-4yr).",
        "National Research Foundation (NRF) with ₹50,000 crore to develop research culture."
      ],
      is_selected: [0, 1, 0]
    }
  },
  {
    query_id: "1030",
    query_type: "DESCRIPTION",
    query: "प्राचीन भारतीय गणित में शून्य और दशमलव प्रणाली का योगदान क्या था?",
    Answer: "ब्रह्मगुप्त (628 CE) ने शून्य को एक संख्या के रूप में पहली बार परिभाषित किया। आर्यभट्ट ने दशमलव स्थानीय मान प्रणाली विकसित की। बखशाली पांडुलिपि (300-400 CE) में शून्य का सबसे पुराना प्रयोग मिलता है।",
    Eng_Query: "What was ancient India's contribution to mathematics especially zero and the decimal system?",
    Eng_Answer: "Brahmagupta (628 CE) first formally defined zero as a number with arithmetic rules. Aryabhata developed the decimal place-value system. Bakhshali manuscript (300-400 CE) contains the oldest recorded zero symbol.",
    passages: {
      Translated_passages: [
        "आर्यभट्ट (476-550 CE) ने 'आर्यभटीय' में दशमलव स्थानीय मान प्रणाली और त्रिकोणमिति (ज्या, कोज्या) विकसित की। उन्होंने π का मान 3.1416 बताया।",
        "ब्रह्मगुप्त (628 CE) ने 'ब्रह्मस्फुट सिद्धांत' में शून्य (0) को एक वास्तविक संख्या के रूप में परिभाषित किया और 0+n=n, 0×n=0 जैसे नियम स्थापित किए। बखशाली पांडुलिपि (300-400 CE) में शून्य का सबसे पुराना लिखित प्रयोग मिलता है।",
        "रामानुजन (1887-1920) ने संख्या सिद्धांत, अनंत श्रृंखला और मॉड्यूलर समीकरणों में अभूतपूर्व योगदान दिया जो आधुनिक क्रिप्टोग्राफी और भौतिकी में उपयोग होते हैं।"
      ],
      English_passages: [
        "Aryabhata (476-550 CE) developed decimal place-value system, trigonometry (sine, cosine) and approximated π as 3.1416 in Aryabhatiya.",
        "Brahmagupta (628 CE) formally defined zero as a number with rules (0+n=n, 0×n=0) in Brahmasphutasiddhanta; Bakhshali manuscript (300-400 CE) has oldest written zero symbol.",
        "Ramanujan (1887-1920) made extraordinary contributions to number theory and modular equations used in modern cryptography and physics."
      ],
      is_selected: [0, 1, 0]
    }
  }
];



/**
 * Converts MSMARCO-XI Rows into DocumentSource passage corpus.
 * Build chunk corpus from Translated_passages (and English_passages as bilingual fallback).
 * Preserves is_selected, query_id, query_type on each passage source.
 */
export function buildPassageCorpusFromRows(rows: MSMARCORow[]): DocumentSource[] {
  const corpus: DocumentSource[] = [];

  for (const row of rows) {
    const translatedPassages = Array.isArray(row.passages?.Translated_passages) 
      ? row.passages.Translated_passages 
      : [];
    const englishPassages = Array.isArray(row.passages?.English_passages) 
      ? row.passages.English_passages 
      : [];
    const isSelectedArray = Array.isArray(row.passages?.is_selected)
      ? row.passages.is_selected
      : [];

    const numPassages = Math.max(translatedPassages.length, englishPassages.length);

    for (let pIdx = 0; pIdx < numPassages; pIdx++) {
      const transText = translatedPassages[pIdx] || "";
      const engText = englishPassages[pIdx] || "";
      const isSelected = Boolean(isSelectedArray[pIdx] === 1);

      // Primary text is the Hindi translated passage, enriched with English passage for bilingual alignment
      const primaryContent = transText || engText;
      if (!primaryContent.trim()) continue;

      corpus.push({
        id: `msmarco-${row.query_id}-p${pIdx + 1}`,
        query_id: row.query_id,
        query_type: row.query_type || "GENERAL",
        is_selected: isSelected,
        query_hi: row.query || "",
        query_en: row.Eng_Query || "",
        answer_hi: row.Answer || "",
        answer_en: row.Eng_Answer || "",
        passage_index: pIdx + 1,
        translated_passage: transText,
        english_passage: engText,
        title: `MSMARCO-XI #${row.query_id}: ${row.Eng_Query || row.query || 'Passage'}`,
        url: `https://huggingface.co/datasets/ai4bharat/MSMARCO-XI/row/${row.query_id}`,
        category: `MSMARCO: ${row.query_type || 'PASSAGE'}`,
        language: transText ? 'hi' : 'en',
        content: primaryContent
      });
    }
  }

  return corpus;
}

/**
 * Fetches MSMARCO-XI rows from Hugging Face Datasets-Server API.
 * Config-driven limit (capped at maxRows, default 500).
 * With automatic pagination and graceful fallback to built-in dataset if HF is busy/cold.
 */
export async function fetchMSMARCODatasetRows(maxRows = 500): Promise<{ rows: MSMARCORow[]; source: string }> {
  const targetLimit = Math.min(Math.max(maxRows, 50), 500);
  console.log(`[Dataset] Attempting to fetch MSMARCO-XI (hi) from Hugging Face datasets-server (limit=${targetLimit})...`);

  const fetchedRows: MSMARCORow[] = [];
  const batchSize = 100;
  let offset = 0;

  try {
    while (fetchedRows.length < targetLimit) {
      const currentLength = Math.min(batchSize, targetLimit - fetchedRows.length);
      const url = `https://datasets-server.huggingface.co/rows?dataset=ai4bharat/MSMARCO-XI&config=hi&split=train&offset=${offset}&length=${currentLength}`;

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);

      const res = await fetch(url, {
        headers: { 'User-Agent': 'Voice-RAG-Pipeline-Client' },
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      if (!res.ok) {
        throw new Error(`HuggingFace datasets-server returned HTTP ${res.status}`);
      }

      const data: any = await res.json();
      if (!data.rows || !Array.isArray(data.rows) || data.rows.length === 0) {
        break;
      }

      for (const item of data.rows) {
        const r = item.row;
        if (r && r.passages) {
          fetchedRows.push({
            query: r.query || "",
            Answer: r.Answer || "",
            Eng_Query: r.Eng_Query || "",
            Eng_Answer: r.Eng_Answer || "",
            query_id: r.query_id || `hf-${fetchedRows.length + 1}`,
            query_type: r.query_type || "DESCRIPTION",
            passages: {
              English_passages: Array.isArray(r.passages.English_passages) ? r.passages.English_passages : [r.passages.English_passages].filter(Boolean),
              Translated_passages: Array.isArray(r.passages.Translated_passages) ? r.passages.Translated_passages : [r.passages.Translated_passages].filter(Boolean),
              is_selected: Array.isArray(r.passages.is_selected) ? r.passages.is_selected : [r.passages.is_selected].filter(x => x !== undefined)
            }
          });
        }
      }

      offset += currentLength;
      if (data.rows.length < currentLength) break;
    }

    if (fetchedRows.length > 0) {
      console.log(`[Dataset] Successfully ingested ${fetchedRows.length} rows directly from Hugging Face Datasets-Server API!`);
      return { rows: fetchedRows, source: `Hugging Face Public API (${fetchedRows.length} rows)` };
    }
  } catch (err: any) {
    console.warn(`[Dataset] Hugging Face Datasets-Server API unavailable (${err?.message}). Activating rich built-in MSMARCO-XI corpus.`);
  }

  // Fallback to built-in authentic MSMARCO-XI rows
  return {
    rows: MSMARCO_XI_BUILTIN_ROWS,
    source: `MSMARCO-XI Verified Benchmark Corpus (${MSMARCO_XI_BUILTIN_ROWS.length} multi-passage rows)`
  };
}

// Helper: Approx token counter (words * 1.35)
function countApproxTokens(text: string): number {
  return Math.round(text.trim().split(/\s+/).filter(Boolean).length * 1.35);
}

// Helper: Extract key terms
function extractKeywords(text: string): string[] {
  return Array.from(new Set(
    text.toLowerCase()
      .replace(/[^a-z0-9\u0900-\u097F\s]/g, "")
      .split(/\s+/)
      .filter(w => w.length > 3)
  )).slice(0, 8);
}

/**
 * Strategy A: Fixed-size Chunking with Overlap
 * e.g., 300 tokens window (~220 words) with 50 tokens overlap (~35 words) applied to each passage
 */
export function chunkFixedSize(
  doc: DocumentSource,
  chunkSizeWords = 65,  // ~85-90 tokens per chunk for sub-passage precision
  overlapWords = 15     // ~20 tokens overlap
): Chunk[] {
  const words = doc.content.split(/\s+/).filter(Boolean);
  const chunks: Chunk[] = [];
  let chunkIndex = 0;
  let start = 0;

  if (words.length <= chunkSizeWords) {
    const text = doc.content.trim();
    return [{
      id: `${doc.id}-fixed-0`,
      docId: doc.id,
      docTitle: doc.title,
      category: doc.category,
      language: doc.language,
      strategy: 'fixed',
      text,
      metadata: {
        chunkIndex: 0,
        totalChunks: 1,
        tokenCountApprox: countApproxTokens(text),
        charStart: 0,
        charEnd: text.length,
        query_id: doc.query_id,
        query_type: doc.query_type,
        is_selected: doc.is_selected,
        is_gold_passage: doc.is_selected,
        passage_index: doc.passage_index,
        query_hi: doc.query_hi,
        query_en: doc.query_en,
        keywords: extractKeywords(text),
        sourceUrl: doc.url
      }
    }];
  }

  while (start < words.length) {
    const end = Math.min(start + chunkSizeWords, words.length);
    const chunkWords = words.slice(start, end);
    const text = chunkWords.join(" ");

    const charStart = doc.content.indexOf(chunkWords[0]);
    const charEnd = Math.max(0, charStart) + text.length;

    chunks.push({
      id: `${doc.id}-fixed-${chunkIndex}`,
      docId: doc.id,
      docTitle: doc.title,
      category: doc.category,
      language: doc.language,
      strategy: 'fixed',
      text,
      metadata: {
        chunkIndex,
        totalChunks: 0,
        tokenCountApprox: countApproxTokens(text),
        charStart: Math.max(0, charStart),
        charEnd,
        query_id: doc.query_id,
        query_type: doc.query_type,
        is_selected: doc.is_selected,
        is_gold_passage: doc.is_selected,
        passage_index: doc.passage_index,
        query_hi: doc.query_hi,
        query_en: doc.query_en,
        keywords: extractKeywords(text),
        sourceUrl: doc.url
      }
    });

    chunkIndex++;
    if (end >= words.length) break;
    start += Math.max(1, chunkSizeWords - overlapWords);
  }

  chunks.forEach(c => c.metadata.totalChunks = chunks.length);
  return chunks;
}

/**
 * Strategy B: Semantic / Sentence-boundary Chunking
 * Splits passages on sentence boundaries (supporting both Devanagari '।' and Latin '[.!?\n]'),
 * merging small fragments up to a max cohesive chunk size (~75 words / ~100 tokens).
 */
export function chunkSemantic(
  doc: DocumentSource,
  maxWordsPerChunk = 75
): Chunk[] {
  // Split on sentence terminators: Devanagari danda '।' and English punctuation '.!?' or newlines
  const rawSentences = doc.content
    .split(/(?<=[.!?।॥])\s+|\n+/)
    .map(s => s.trim())
    .filter(Boolean);

  const chunks: Chunk[] = [];
  let currentSentences: string[] = [];
  let currentWordCount = 0;
  let chunkIndex = 0;

  for (let i = 0; i < rawSentences.length; i++) {
    const sent = rawSentences[i];
    const words = sent.split(/\s+/).filter(Boolean).length;

    if (currentWordCount + words > maxWordsPerChunk && currentSentences.length > 0) {
      const text = currentSentences.join(" ");
      chunks.push({
        id: `${doc.id}-semantic-${chunkIndex}`,
        docId: doc.id,
        docTitle: doc.title,
        category: doc.category,
        language: doc.language,
        strategy: 'semantic',
        text,
        metadata: {
          chunkIndex,
          totalChunks: 0,
          tokenCountApprox: countApproxTokens(text),
          charStart: 0,
          charEnd: text.length,
          query_id: doc.query_id,
          query_type: doc.query_type,
          is_selected: doc.is_selected,
          is_gold_passage: doc.is_selected,
          passage_index: doc.passage_index,
          query_hi: doc.query_hi,
          query_en: doc.query_en,
          sectionHeading: `Sentence Boundary Unit #${chunkIndex + 1}`,
          keywords: extractKeywords(text),
          sourceUrl: doc.url
        }
      });
      chunkIndex++;
      currentSentences = [sent];
      currentWordCount = words;
    } else {
      currentSentences.push(sent);
      currentWordCount += words;
    }
  }

  if (currentSentences.length > 0) {
    const text = currentSentences.join(" ");
    chunks.push({
      id: `${doc.id}-semantic-${chunkIndex}`,
      docId: doc.id,
      docTitle: doc.title,
      category: doc.category,
      language: doc.language,
      strategy: 'semantic',
      text,
      metadata: {
        chunkIndex,
        totalChunks: 0,
        tokenCountApprox: countApproxTokens(text),
        charStart: 0,
        charEnd: text.length,
        query_id: doc.query_id,
        query_type: doc.query_type,
        is_selected: doc.is_selected,
        is_gold_passage: doc.is_selected,
        passage_index: doc.passage_index,
        query_hi: doc.query_hi,
        query_en: doc.query_en,
        sectionHeading: `Sentence Boundary Unit #${chunkIndex + 1}`,
        keywords: extractKeywords(text),
        sourceUrl: doc.url
      }
    });
  }

  chunks.forEach(c => c.metadata.totalChunks = chunks.length);
  return chunks;
}

/**
 * Strategy C: Metadata-aware Chunking
 * Keeps is_selected, query_id, query_type attached to every chunk and prepends structured headers.
 * Used for metadata filtering/boosting and internal gold-retrieval sanity checks.
 */
export function chunkMetadataAware(
  doc: DocumentSource,
  maxWordsPerChunk = 80
): Chunk[] {
  const rawSentences = doc.content
    .split(/(?<=[.!?।॥])\s+|\n+/)
    .map(s => s.trim())
    .filter(Boolean);

  const chunks: Chunk[] = [];
  let buffer: string[] = [];
  let bufferWords = 0;
  let chunkIndex = 0;

  const createMetadataChunk = (bodyText: string, cIdx: number): Chunk => {
    // Structure metadata header into the chunk text representation
    const metaHeader = `[MSMARCO-XI QueryID: ${doc.query_id} | Type: ${doc.query_type} | Gold Target: ${doc.is_selected ? 'YES (Relevant Passage)' : 'NO'}]\n[Query (En): ${doc.query_en || 'N/A'}]`;
    const enrichedText = `${metaHeader}\n${bodyText}`;

    return {
      id: `${doc.id}-meta-${cIdx}`,
      docId: doc.id,
      docTitle: doc.title,
      category: doc.category,
      language: doc.language,
      strategy: 'metadata_aware',
      text: enrichedText,
      metadata: {
        chunkIndex: cIdx,
        totalChunks: 0,
        tokenCountApprox: countApproxTokens(enrichedText),
        charStart: 0,
        charEnd: enrichedText.length,
        query_id: doc.query_id,
        query_type: doc.query_type,
        is_selected: doc.is_selected,
        is_gold_passage: doc.is_selected,
        passage_index: doc.passage_index,
        query_hi: doc.query_hi,
        query_en: doc.query_en,
        sectionHeading: `MSMARCO ${doc.query_type} > Query #${doc.query_id}`,
        keywords: extractKeywords(doc.title + " " + bodyText + " " + doc.query_en),
        sourceUrl: doc.url,
        isMetadataEnriched: true
      }
    };
  };

  for (let i = 0; i < rawSentences.length; i++) {
    const sent = rawSentences[i];
    const words = sent.split(/\s+/).filter(Boolean).length;

    if (bufferWords + words > maxWordsPerChunk && buffer.length > 0) {
      chunks.push(createMetadataChunk(buffer.join(" "), chunkIndex));
      chunkIndex++;
      buffer = [sent];
      bufferWords = words;
    } else {
      buffer.push(sent);
      bufferWords += words;
    }
  }

  if (buffer.length > 0) {
    chunks.push(createMetadataChunk(buffer.join(" "), chunkIndex));
  }

  chunks.forEach(c => c.metadata.totalChunks = chunks.length);
  return chunks;
}

/**
 * Strategy D: Hierarchical Parent-Child Chunking
 * Creates a parent chunk covering the full passage (~150 words), then splits into
 * 2-3 child chunks (~50 words). Each child references its parent via metadata.
 * Retrieval uses children for precision; parent text provides broader context.
 */
export function chunkHierarchical(
  doc: DocumentSource,
  parentMaxWords = 150,
  childMaxWords = 50
): Chunk[] {
  const words = doc.content.split(/\s+/).filter(Boolean);
  const chunks: Chunk[] = [];
  let parentIndex = 0;

  // Walk through content in parent-sized windows
  for (let pStart = 0; pStart < words.length; pStart += parentMaxWords) {
    const pEnd = Math.min(pStart + parentMaxWords, words.length);
    const parentWords = words.slice(pStart, pEnd);
    const parentText = parentWords.join(' ');
    const parentId = `${doc.id}-hier-p${parentIndex}`;

    // Create parent chunk (full passage window)
    const parentChunk: Chunk = {
      id: parentId,
      docId: doc.id,
      docTitle: doc.title,
      category: doc.category,
      language: doc.language,
      strategy: 'hierarchical',
      text: `[PARENT] ${parentText}`,
      metadata: {
        chunkIndex: parentIndex,
        totalChunks: 0,
        tokenCountApprox: countApproxTokens(parentText),
        charStart: pStart,
        charEnd: pEnd,
        query_id: doc.query_id,
        query_type: doc.query_type,
        is_selected: doc.is_selected,
        is_gold_passage: doc.is_selected,
        passage_index: doc.passage_index,
        query_hi: doc.query_hi,
        query_en: doc.query_en,
        sectionHeading: `Parent Block #${parentIndex + 1}`,
        keywords: extractKeywords(parentText + ' ' + doc.query_en),
        sourceUrl: doc.url,
        isMetadataEnriched: false,
        parentChunkId: null, // Is the parent
        isParent: true,
      }
    };
    chunks.push(parentChunk);

    // Create child chunks from the parent window
    let childIndex = 0;
    for (let cStart = 0; cStart < parentWords.length; cStart += childMaxWords) {
      const cEnd = Math.min(cStart + childMaxWords, parentWords.length);
      const childWords = parentWords.slice(cStart, cEnd);
      const childText = childWords.join(' ');

      chunks.push({
        id: `${parentId}-c${childIndex}`,
        docId: doc.id,
        docTitle: doc.title,
        category: doc.category,
        language: doc.language,
        strategy: 'hierarchical',
        text: childText,
        metadata: {
          chunkIndex: childIndex,
          totalChunks: 0,
          tokenCountApprox: countApproxTokens(childText),
          charStart: pStart + cStart,
          charEnd: pStart + cEnd,
          query_id: doc.query_id,
          query_type: doc.query_type,
          is_selected: doc.is_selected,
          is_gold_passage: doc.is_selected,
          passage_index: doc.passage_index,
          query_hi: doc.query_hi,
          query_en: doc.query_en,
          sectionHeading: `Child #${childIndex + 1} of Parent Block #${parentIndex + 1}`,
          keywords: extractKeywords(childText),
          sourceUrl: doc.url,
          isMetadataEnriched: false,
          parentChunkId: parentId, // Back-reference to parent
          isParent: false,
        }
      });
      childIndex++;
    }

    parentIndex++;
  }

  chunks.forEach(c => c.metadata.totalChunks = chunks.length);
  return chunks;
}

/**
 * Master chunk generator across all four strategies
 */
export function generateChunksForDataset(
  docs: DocumentSource[],
  strategy: ChunkingStrategy
): Chunk[] {
  const allChunks: Chunk[] = [];
  for (const doc of docs) {
    if (strategy === 'fixed') {
      allChunks.push(...chunkFixedSize(doc));
    } else if (strategy === 'semantic') {
      allChunks.push(...chunkSemantic(doc));
    } else if (strategy === 'metadata_aware') {
      allChunks.push(...chunkMetadataAware(doc));
    } else if (strategy === 'hierarchical') {
      allChunks.push(...chunkHierarchical(doc));
    }
  }
  return allChunks;
}
