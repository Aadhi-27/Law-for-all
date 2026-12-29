import { LawStoryVideo, SupportedLanguage } from '../types';

export async function requestAIGeneratedStoryVideo({
  topic,
  lawTitle,
  language = 'en',
}: {
  topic?: string;
  lawTitle?: string;
  language?: SupportedLanguage;
}): Promise<LawStoryVideo> {
  try {
    const res = await fetch('/api/generate-law-video', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic, lawTitle, language }),
    });

    const data = await res.json();
    if (data.success && data.video) {
      return data.video as LawStoryVideo;
    }
    throw new Error(data.error || 'Could not generate story video');
  } catch (err: any) {
    console.warn('AI Story Video request fallback:', err);
    // Return a rich client-side fallback video structure
    return {
      lawId: 'custom_ai_story',
      title: topic ? `Citizen Dilemma: ${topic.slice(0, 35)}` : 'Citizen Protection Story',
      actName: 'The Constitution of India & Relevant Citizen Code',
      sectionOrArticle: 'Article 21 & Statutory Rights',
      category: 'constitutional',
      tagline: 'How knowing the law resolved this everyday crisis.',
      summary: `A citizen faced a high-stakes dilemma regarding "${topic || 'legal rights'}". By citing statutory provisions and official portals, they prevented exploitation.`,
      durationEstimate: '1 min 30 sec',
      helpline: '112',
      scenes: [
        {
          id: 'scene_1',
          title: 'Scene 1: The Citizen Crisis',
          characterRole: 'Citizen in Distress',
          characterType: 'citizen_female',
          dialogue: `"${topic ? `I was told I had no rights regarding: ${topic.slice(0, 70)}` : 'I felt helpless when an authority or seller denied my legal rights.'}"`,
          visualSetting: 'apartment',
          settingDescription: 'Citizen facing an unfair demand or arbitrary action.',
          legalBadge: 'Citizen Challenge',
          narration: {
            en: `When confronted with an unfair situation like ${topic || 'an arbitrary dispute'}, many people give in out of anxiety. But the Indian legal system provides statutory safeguards.`,
            hi: `जब ऐसी कोई स्थिति आती है, तो लोग अक्सर घबराकर समझौता कर लेते हैं। लेकिन भारतीय कानून आपको सुरक्षा प्रदान करता है।`,
            ta: `இதுபோன்ற இக்கட்டான சூழலில் பலர் பயந்து விடுகிறார்கள். ஆனால் இந்திய சட்டம் உங்களுக்கு முழுப் பாதுகாப்பு அளிக்கிறது.`,
            te: `ఇలాంటి సమస్యలు ఎదురైనప్పుడు ప్రజలు ఆందోళన చెందుతారు. కానీ భారతీయ చట్టం పౌరులకు పూర్తి రక్షణ కల్పిస్తుంది.`,
            bn: `এমন সংকটময় পরিস্থিতিতে মানুষ প্রায়ই অসহায় বোধ করে। কিন্তু ভারতীয় আইন নাগরিকদের পূর্ণ সুরক্ষা দেয়।`,
            mr: `अशा प्रसंगी लोक घाबरून जातात. परंतु भारतीय कायदा नागरिकांच्या हक्कांचे रक्षण करतो.`,
            gu: `આવી પરિસ્થિતિમાં લોકો ઘણીવાર ગભરાઈ જાય છે. પરંતુ ભારતીય કાયદો તમને કાનૂની અધિકાર આપે છે.`,
            kn: `ಇಂತಹ ಪರಿಸ್ಥಿತಿಗಳಲ್ಲಿ ಜನರು ಹೆದರುತ್ತಾರೆ. ಆದರೆ ಭಾರತೀಯ ಕಾನೂನು ಪ್ರಜೆಗಳಿಗೆ ಸಂಪೂರ್ಣ ರಕ್ಷಣೆ ನೀಡುತ್ತದೆ.`,
          },
        },
        {
          id: 'scene_2',
          title: 'Scene 2: Invoking the Statutory Shield',
          characterRole: 'AI Nyaya Saathi',
          characterType: 'advocate',
          dialogue: '"Under Indian statutory law, no authority can act arbitrarily without formal legal process and written notices!"',
          visualSetting: 'courtroom',
          settingDescription: 'Digital citations and golden scales of justice illuminate.',
          legalBadge: 'Rule of Law & Article 21',
          narration: {
            en: 'Always demand written documentation and cite the relevant section. Arbitrary oral threats have zero legal force.',
            hi: 'हमेशा लिखित नोटिस की मांग करें। मौखिक धमकियों का कानून की नजर में कोई मूल्य नहीं होता।',
            ta: 'எப்போதும் எழுத்துப்பூர்வமான உத்தரவைக் கேளுங்கள். வாய்மொழி மிரட்டல்களுக்கு சட்டத்தில் மதிப்பில்லை.',
            te: 'ఎల్లప్పుడూ రాతపూర్వక పత్రాలను అడగండి. మౌఖిక బెదిరింపులకు చట్టంలో ఎటువంటి విలువ ఉండదు.',
            bn: 'সর্বদা লিখিত প্রমাণ বা নোটিশের দাবি করুন। মৌখিক হুমকির কোনো আইনি ভিত্তি নেই।',
            mr: 'नेहमी लेखी कागदपत्रांची मागणी करा. तोंडी धमक्यांना कायद्यात काहीही स्थान नसते.',
            gu: 'હંમેશા લેખિત નોટિસનો આગ્રહ રાખો. મૌખિક ધમકીઓની કાયદામાં કોઈ કિંમત હોતી નથી.',
            kn: 'ಯಾವಾಗಲೂ ಲಿಖಿತ ದಾಖಲೆಗಳನ್ನು ಕೇಳಿ. ಮೌಖಿಕ ಬೆದರಿಕೆಗಳಿಗೆ ಕಾನೂನಿನಲ್ಲಿ ಯಾವುದೇ ಬೆಲೆಯಿಲ್ಲ.',
          },
        },
        {
          id: 'scene_3',
          title: 'Scene 3: Enforcement & Victory',
          characterRole: 'Judicial Magistrate',
          characterType: 'judge',
          dialogue: '"The grievance is resolved. The citizen\'s lawful rights are fully restored under statutory supervision."',
          visualSetting: 'courtroom',
          settingDescription: 'Legal order issued ensuring citizen safety and fair resolution.',
          legalBadge: 'Citizen Victory',
          narration: {
            en: 'With the formal complaint registered on the official portal, justice was delivered promptly without hiring an expensive lawyer.',
            hi: 'सरकारी पोर्टल पर औपचारिक शिकायत दर्ज होते ही बिना किसी महंगे वकील के न्याय सुनिश्चित हुआ।',
            ta: 'அரசு இணையதளத்தில் புகார் பதிவு செய்யப்பட்டதால், அதிக செலவின்றி உரிய நீதி கிடைத்தது.',
            te: 'ప్రభుత్వ పోర్టల్‌లో అధికారికంగా ఫిర్యాదు చేయడంతో అధిక ఖర్చులు లేకుండా న్యాయం లభించింది.',
            bn: 'সরকারি পোর্টালে অভিযোগ জানানোয় দ্রুত ও বিনা খরচে ন্যায্য বিচার নিশ্চিত হলো।',
            mr: 'अधिकृत पोर्टलवर तक्रार नोंदवल्याने महागड्या वकिलावाचून न्याय मिळाला.',
            gu: 'સરકારી પોર્ટલ પર ફરિયાદ કરવાથી વકીલના ખર્ચ વિના ન્યાય મળ્યો.',
            kn: 'ಸರ್ಕಾರಿ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ದೂರು ದಾಖಲಿಸಿದ್ದರಿಂದ ಯಾವುದೇ ದುಬಾರಿ ಖರ್ಚಿಲ್ಲದೆ ನ್ಯಾಯ ಸಿಕ್ಕಿತು.',
          },
        },
      ],
      keyTakeaways: [
        'Always demand written notices and keep transaction/document proofs.',
        'Official government grievance portals (CPGRAMS, e-Daakhil, 1930) resolve disputes digitally.',
        'Dial national legal aid helpline 15100 for free counsel anytime.',
      ],
      helpline: '15100',
    };
  }
}
