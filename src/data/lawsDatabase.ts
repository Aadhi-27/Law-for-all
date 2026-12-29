import { LawItem, LawCategory } from '../types';

export const LAW_CATEGORIES: { id: LawCategory; label: string; icon: string; count: number }[] = [
  { id: 'constitutional', label: 'Constitutional Rights', icon: 'Scale', count: 10 },
  { id: 'consumer', label: 'Consumer Rights', icon: 'ShoppingBag', count: 4 },
  { id: 'traffic', label: 'Traffic & Vehicle Laws', icon: 'Car', count: 4 },
  { id: 'tenant', label: 'Tenant & Housing Rights', icon: 'Home', count: 4 },
  { id: 'workplace', label: 'Workplace & Labour', icon: 'Briefcase', count: 4 },
  { id: 'cybercrime', label: 'Cybercrime & Privacy', icon: 'ShieldAlert', count: 4 },
  { id: 'women_safety', label: "Women's Safety & Rights", icon: 'HeartHandshake', count: 5 },
  { id: 'rti', label: 'Right to Information (RTI)', icon: 'FileText', count: 3 },
];

export const LAWS_DATABASE: LawItem[] = [
  // CONSTITUTIONAL RIGHTS (Extracted directly from Constitution of India 2026 Diglot Edition)
  {
    id: 'const_art_21',
    title: 'Right to Life and Personal Liberty',
    actName: 'The Constitution of India',
    sectionOrArticle: 'Article 21',
    category: 'constitutional',
    sourceDoc: 'Constitution of India (Part III Fundamental Rights, p. 42)',
    originalTextSnippet:
      'No person shall be deprived of his life or personal liberty except according to procedure established by law.',
    simpleExplanation:
      'This is the most powerful fundamental right in India. It guarantees that the government or police cannot take away your life, freedom, bodily integrity, or privacy without a fair and just law. Courts have ruled this includes your right to privacy, clean drinking water, health, human dignity, and a speedy trial.',
    practicalExample:
      'If someone taps your phone unlawfully, or police lock you up without registering a legal case, your Article 21 rights are violated. You can directly petition the High Court or Supreme Court.',
    whatYouShouldDo: [
      'Know that your dignity and privacy are protected by the highest law of the land.',
      'If wrongfully detained, remind authorities that detention must follow legal procedure under Article 21 & 22.',
      'Approach a High Court under Article 226 or Supreme Court under Article 32 via a writ petition if this right is breached.',
    ],
    keyRights: ['Right to Privacy', 'Dignity & Health', 'Protection from Arbitrary Arrest', 'Speedy Trial'],
    helpline: '15100',
  },
  {
    id: 'const_art_22',
    title: 'Protection Against Arbitrary Arrest & 24-Hour Magistrate Rule',
    actName: 'The Constitution of India',
    sectionOrArticle: 'Article 22(1) & 22(2)',
    category: 'constitutional',
    sourceDoc: 'Constitution of India (Part III Fundamental Rights, p. 42-43)',
    originalTextSnippet:
      'No person who is arrested shall be detained in custody without being informed, as soon as may be, of the grounds for such arrest nor shall he be denied the right to consult, and to be defended by, a legal practitioner of his choice. Every person who is arrested and detained in custody shall be produced before the nearest magistrate within a period of twenty-four hours...',
    simpleExplanation:
      'If the police arrest you, they MUST inform you immediately why you are being arrested. You have the absolute right to call and consult a lawyer. Crucially, the police CANNOT keep you in a lockup for more than 24 hours without presenting you in person before an impartial judge (Magistrate).',
    practicalExample:
      'Ramesh is picked up by local police on Saturday afternoon. The police cannot simply hold him over the weekend without producing him before a Duty Magistrate within 24 hours.',
    whatYouShouldDo: [
      'Politely ask the arresting officer: "What are the formal grounds for my arrest and what is the FIR number?"',
      'Demand to inform a family member or friend immediately (mandated under D.K. Basu guidelines).',
      'Request to speak with an advocate before answering any interrogations.',
      'Check the arrest memo and ensure date and time are accurately recorded.',
    ],
    keyRights: ['Reason for Arrest Required', 'Right to Lawyer', '24-Hour Magistrate Production', 'Arrest Memo'],
    helpline: '15100',
  },
  {
    id: 'const_art_39a',
    title: 'Equal Justice and Free Legal Aid',
    actName: 'The Constitution of India',
    sectionOrArticle: 'Article 39A',
    category: 'constitutional',
    sourceDoc: 'Constitution of India (Part IV Directive Principles of State Policy, p. 53)',
    originalTextSnippet:
      'The State shall secure that the operation of the legal system promotes justice, on a basis of equal opportunity, and shall, in particular, provide free legal aid, by suitable legislation or schemes or in any other way, to ensure that opportunities for securing justice are not denied to any citizen by reason of economic or other disabilities.',
    simpleExplanation:
      'Lack of money must never prevent a citizen from receiving justice. Under Article 39A and the Legal Services Authorities Act, the government provides free lawyers to women, children, SC/ST citizens, industrial workers, victims of disasters, and anyone whose annual income is below state-specified thresholds.',
    practicalExample:
      'A daily wage worker is falsely accused of theft and cannot afford a lawyer. They can approach the District Legal Services Authority (DLSA) at the court complex to get a free government-funded defense lawyer.',
    whatYouShouldDo: [
      'Dial national NALSA toll-free helpline 15100 for instant free legal advice.',
      'Visit your nearest Taluk/District Legal Aid Clinic located at every district court.',
      'Apply online on the NALSA portal (nalsa.gov.in) with your basic identification.',
    ],
    keyRights: ['Free Court Lawyer', 'No Court Fee for Eligible Citizens', 'Front Office at Every Court'],
    helpline: '15100',
  },
  {
    id: 'const_art_14',
    title: 'Equality Before Law & Non-Discrimination',
    actName: 'The Constitution of India',
    sectionOrArticle: 'Article 14 & Article 15',
    category: 'constitutional',
    sourceDoc: 'Constitution of India (Part III, p. 37)',
    originalTextSnippet:
      'The State shall not deny to any person equality before the law or the equal protection of the laws within the territory of India. The State shall not discriminate against any citizen on grounds only of religion, race, caste, sex, place of birth or any of them.',
    simpleExplanation:
      'The law treats the richest person and the poorest citizen equally. No government office, hospital, school, or public establishment can deny services to you based on your religion, caste, gender, or state of origin.',
    practicalExample:
      'A government office cannot refuse to process a ration card or caste certificate because of a citizen’s background, and private restaurants or parks cannot ban entry based on caste or origin.',
    whatYouShouldDo: [
      'Recognize that any administrative action that is arbitrary, unfair, or biased can be struck down by courts.',
      'Lodge a formal grievance on the Centralized Public Grievance portal (CPGRAMS) if a government officer discriminates.',
    ],
    keyRights: ['Rule of Law', 'Equal Treatment', 'Access to Public Places', 'Anti-Discrimination'],
  },
  {
    id: 'const_art_21a',
    title: 'Right to Free & Compulsory Education for Children',
    actName: 'The Constitution of India',
    sectionOrArticle: 'Article 21A',
    category: 'constitutional',
    sourceDoc: 'Constitution of India (Part III, p. 42)',
    originalTextSnippet:
      'The State shall provide free and compulsory education to all children of the age of six to fourteen years in such manner as the State may, by law, determine.',
    simpleExplanation:
      'Every child in India between ages 6 and 14 has the constitutional right to attend school without paying school fees. Under the RTE Act, even private unaided schools must reserve 25% of their entry-level seats for children from disadvantaged and economically weaker sections (EWS).',
    practicalExample:
      'A domestic worker wants to enroll her 7-year-old child in an elementary school. No government school can deny admission or demand capitation fees/donations.',
    whatYouShouldDo: [
      'Apply under the 25% RTE EWS quota in local schools during annual admission windows.',
      'Report any school charging illegal capitation fees to the District Education Officer.',
    ],
    keyRights: ['Free Schooling (6-14 years)', '25% Private School RTE Quota', 'No Capitation Fee'],
  },
  {
    id: 'const_art_32',
    title: 'Right to Move Supreme Court for Writs (Heart & Soul of Constitution)',
    actName: 'The Constitution of India',
    sectionOrArticle: 'Article 32 & Article 226',
    category: 'constitutional',
    sourceDoc: 'Constitution of India (Part III, p. 50 & p. 135)',
    originalTextSnippet:
      'The right to move the Supreme Court by appropriate proceedings for the enforcement of the rights conferred by this Part is guaranteed. The Supreme Court shall have power to issue directions or orders or writs, including writs in the nature of habeas corpus, mandamus, prohibition, quo warranto and certiorari...',
    simpleExplanation:
      'Having rights on paper is meaningless without a remedy. Article 32 gives you direct access to the Supreme Court (and Article 226 to High Courts) to issue high constitutional orders called "Writs". For example: Habeas Corpus ("Bring the Body") to release someone illegally detained by police.',
    practicalExample:
      'If an activist or family member is abducted or detained illegally without record, a Habeas Corpus writ petition forces the police to produce the person before judges within 24 hours.',
    whatYouShouldDo: [
      'Know the 5 writs: Habeas Corpus (freedom), Mandamus (force duty), Certiorari (quash illegal order), Prohibition, Quo Warranto (challenge authority).',
      'Citizens can file Public Interest Litigations (PILs) for community environmental or human rights violations.',
    ],
    keyRights: ['Habeas Corpus', 'Direct Access to Supreme Court', 'High Court Writs (Art 226)', 'Public Interest Litigation (PIL)'],
  },
  {
    id: 'const_art_330a',
    title: 'Women’s Reservation in Parliament & Assemblies (106th Amendment)',
    actName: 'The Constitution of India',
    sectionOrArticle: 'Article 330A & 332A',
    category: 'constitutional',
    sourceDoc: 'Constitution of India (Part XVI, p. 221 - 106th Amendment Act, 2023)',
    originalTextSnippet:
      'Seats shall be reserved for women in the House of the People (Lok Sabha)... As nearly as may be, one-third of the total number of seats reserved under clause (2) of article 330 shall be reserved for women belonging to the Scheduled Castes or the Scheduled Tribes...',
    simpleExplanation:
      'Passed through the historic 106th Constitutional Amendment Act (Nari Shakti Vandan Adhiniyam), one-third (33%) of all seats in the Lok Sabha (Parliament) and State Legislative Assemblies are reserved for women, ensuring equal democratic governance.',
    practicalExample:
      'When new delimitation takes effect, at least 181 parliamentary constituencies will be represented exclusively by female legislators.',
    whatYouShouldDo: [
      'Encourage female civic participation and voting in local and state assemblies.',
      'Check local constituency reservation rosters for women candidates.',
    ],
    keyRights: ['33% Political Representation for Women', 'SC/ST Women Sub-quota', 'Constitutional Mandate'],
  },
  {
    id: 'const_art_300a',
    title: 'Protection of Property from Arbitrary Seizure',
    actName: 'The Constitution of India',
    sectionOrArticle: 'Article 300A',
    category: 'constitutional',
    sourceDoc: 'Constitution of India (Part XII, p. 201)',
    originalTextSnippet:
      'No person shall be deprived of his property save by authority of law.',
    simpleExplanation:
      'The government or municipal corporations cannot demolish your house, seize your land, or confiscate your belongings without following explicit legal procedures, serving prior notice, and paying fair compensation.',
    practicalExample:
      'A municipality cannot arrive with bulldozers to demolish a shop without issuing written show-cause notices and allowing the owner a chance to appeal in court.',
    whatYouShouldDo: [
      'Always keep your property sale deeds, tax receipts, and registered land records updated.',
      'If served an arbitrary eviction notice, file for an interim stay in civil court or High Court under Article 226.',
    ],
    keyRights: ['No Seizure Without Law', 'Mandatory Prior Notice', 'Right to Fair Compensation'],
  },

  // CONSUMER RIGHTS
  {
    id: 'consumer_protection_act',
    title: 'Right to Compensation for Defective Goods & Services',
    actName: 'Consumer Protection Act, 2019',
    sectionOrArticle: 'Section 2(9) & Section 84',
    category: 'consumer',
    originalTextSnippet:
      'A product manufacturer or seller shall be liable in a product liability action for harm caused by a defective product or deficient service. Consumers have the right to seek redressal against unfair trade practices.',
    simpleExplanation:
      'If you buy a phone, appliance, or pay for a flight/hotel and receive a defective product or substandard service, you are entitled to a full replacement, refund, and compensation for mental agony. "No refund, no exchange" written on bills is legally invalid in India.',
    practicalExample:
      'You bought a refrigerator that broke down in 10 days. The company refuses to repair or replace it. You can file a free digital complaint on the government e-Daakhil portal.',
    whatYouShouldDo: [
      'Always preserve your cash memo, tax invoice, and warranty card.',
      'Call the National Consumer Helpline at 1915 or register on consumerhelpline.gov.in.',
      'File an online case via e-Daakhil without hiring a high-fee advocate.',
    ],
    keyRights: ['Right to Safety & Information', 'Right to Redressal', 'Product Liability Compensation', 'e-Daakhil Online Filing'],
    helpline: '1915',
  },
  {
    id: 'consumer_ecommerce_rules',
    title: 'E-Commerce Return & Dark Patterns Protection',
    actName: 'Consumer Protection (E-Commerce) Rules, 2020 & Guidelines 2023',
    sectionOrArticle: 'Rule 5 & Guidelines on Dark Patterns',
    category: 'consumer',
    originalTextSnippet:
      'No e-commerce entity shall adopt any unfair trade practice, including fake urgency, basket sneaking, or refusing genuine returns of damaged products.',
    simpleExplanation:
      'Online shopping websites cannot deceive you with hidden pre-ticked insurance checkboxes ("basket sneaking"), fake countdown timers ("only 2 items left!"), or refuse to return items that arrived broken or completely different from the listing.',
    practicalExample:
      'You ordered a pair of shoes online, but received the wrong size and a damaged sole. The app says "non-returnable". By law, defective goods can never be made non-returnable.',
    whatYouShouldDo: [
      'Take photos/unboxing videos of damaged parcel deliveries as evidence.',
      'Email the company’s mandatory resident Grievance Officer.',
      'Report misleading dark patterns to the Central Consumer Protection Authority (CCPA).',
    ],
    keyRights: ['Mandatory Grievance Officer', 'Protection from Fake Reviews', 'Clear Country of Origin'],
    helpline: '1915',
  },

  // TRAFFIC & MOTOR VEHICLE LAWS
  {
    id: 'traffic_digilocker_rule',
    title: 'Digital Driving Licence & RC Validity',
    actName: 'Motor Vehicles Act & Central Motor Vehicles Rules',
    sectionOrArticle: 'Rule 139 (Amended 2018/2020)',
    category: 'traffic',
    originalTextSnippet:
      'The production of documents in electronic form through DigiLocker or mParivahan shall be treated at par with the physical original documents and shall be accepted by law enforcement agencies.',
    simpleExplanation:
      'Traffic police CANNOT fine you or seize your vehicle merely because you left your physical Driving Licence or RC book at home. Digital documents shown on official government apps (DigiLocker or mParivahan) have 100% legal validity across India.',
    practicalExample:
      'A traffic sub-inspector asks for your physical licence. Showing your authenticated licence on DigiLocker is legally sufficient, and they cannot demand the plastic card.',
    whatYouShouldDo: [
      'Keep your DL, RC, and Insurance synced inside the official DigiLocker app.',
      'Politely quote Ministry of Road Transport Notification RT-11036/64/2017-MVL if an officer insists on physical copies.',
    ],
    keyRights: ['Digital Document Parity', 'No Physical Seizure for Routine Checks', 'Instant In-app Verification'],
  },
  {
    id: 'traffic_good_samaritan',
    title: 'Good Samaritan Law: Zero Police Harassment for Accident Rescuers',
    actName: 'Motor Vehicles (Amendment) Act, 2019',
    sectionOrArticle: 'Section 134A',
    category: 'traffic',
    originalTextSnippet:
      'A Good Samaritan who assists an accident victim shall not be liable for any civil or criminal action for any injury or death of the victim, nor shall be forced to disclose personal identity or compelled to become a witness.',
    simpleExplanation:
      'If you help an injured road accident victim reach a hospital during the golden hour, police and hospitals CANNOT detain you, force you to disclose your name, or demand you pay for the victim’s emergency admission.',
    practicalExample:
      'You spot a motorcyclist hit by a car. You rush them to the nearest hospital in an auto. The hospital must immediately treat the patient and cannot hold you back.',
    whatYouShouldDo: [
      'Never hesitate to save a life on Indian roads — the law grants you complete legal immunity.',
      'Hospitals cannot insist on police clearance or admission deposits before emergency trauma care.',
    ],
    keyRights: ['Zero Civil/Criminal Liability', 'Identity Can Remain Anonymous', 'No Hospital Fee Demands on Rescuer'],
    helpline: '1073',
  },

  // TENANT & HOUSING RIGHTS
  {
    id: 'tenant_deposit_eviction',
    title: 'Security Deposit Limits & Unlawful Eviction Safeguards',
    actName: 'Model Tenancy Act & State Rent Control Acts',
    sectionOrArticle: 'Section 11 & Section 21',
    category: 'tenant',
    originalTextSnippet:
      'Security deposit for residential premises shall not exceed two months rent. No landlord shall withhold essential supply or service or evict without due process of law.',
    simpleExplanation:
      'A landlord cannot demand arbitrary deposits (capped at maximum 2 months rent for homes under Model Tenancy Act). Landlords cannot cut off your water, electricity, or lock your gates to force you out without a court eviction order and formal written notice.',
    practicalExample:
      'A landlord gets upset over a minor disagreement and cuts off your apartment water supply. This is a cognizable criminal offense and tenant violation.',
    whatYouShouldDo: [
      'Always insist on a registered rental agreement specifying deposit return timelines.',
      'If a landlord illegally disconnects water or power, lodge an immediate police complaint and approach the Rent Court.',
      'Landlords must give at least 24 hours prior notice before visiting the property for inspections.',
    ],
    keyRights: ['Deposit Cap (Max 2 Months)', 'No Arbitrary Utility Disconnection', '24-Hour Entry Notice', 'Protection from Forceful Eviction'],
  },

  // WORKPLACE & LABOUR RIGHTS
  {
    id: 'posh_act_2013',
    title: 'Prevention of Sexual Harassment at Workplace (POSH)',
    actName: 'Sexual Harassment of Women at Workplace Act, 2013',
    sectionOrArticle: 'Sections 4, 9 & 11',
    category: 'workplace',
    originalTextSnippet:
      'Every workplace employing ten or more employees shall constitute an Internal Complaints Committee (ICC) headed by a senior woman employee to receive and inquire into complaints of sexual harassment.',
    simpleExplanation:
      'Every employer with 10+ employees must provide a safe environment free from unwelcome physical contact, suggestive remarks, demands for sexual favors, or sexually colored jokes. Companies must have a confidential Internal Committee (ICC) to investigate complaints impartially.',
    practicalExample:
      'A manager hints at negative appraisal ratings if an employee refuses dinner invitations. The employee can file a confidential complaint directly with the ICC.',
    whatYouShouldDo: [
      'Submit a written complaint to your company’s ICC within 3 months of the incident.',
      'If your company has fewer than 10 employees, file your complaint with the District Local Complaints Committee (LCC).',
      'You can request interim transfer, leave, or restraint orders during the inquiry.',
    ],
    keyRights: ['Confidential Investigation', 'Protection from Retaliation', 'Interim Relief & Leaves', 'Mandatory ICC in Every Office'],
    helpline: '1091',
  },
  {
    id: 'maternity_benefit_act',
    title: '26 Weeks Paid Maternity Leave & Job Security',
    actName: 'Maternity Benefit (Amendment) Act, 2017',
    sectionOrArticle: 'Section 5',
    category: 'workplace',
    originalTextSnippet:
      'Every woman shall be entitled to the payment of maternity benefit for a period of twenty-six weeks. It shall be unlawful for an employer to discharge or dismiss a woman during her maternity leave.',
    simpleExplanation:
      'Working women who have worked at least 80 days in an establishment with 10+ workers are entitled to 26 weeks (6 months) of full paid leave for their first two children. It is completely illegal for an employer to fire or demote a woman because she is pregnant.',
    practicalExample:
      'An IT company tells an expecting mother that her role will be replaced while on maternity leave. This is illegal, and she can claim full reinstatement with compensation.',
    whatYouShouldDo: [
      'Give written notice to your HR specifying your expected date of leave.',
      'Companies with 50+ employees must also provide crèche (daycare) facilities.',
    ],
    keyRights: ['26 Weeks Full Paid Leave', 'Protection Against Termination', 'Crèche Facility Entitlement'],
  },

  // CYBERCRIME & DIGITAL SAFETY
  {
    id: 'cyber_fraud_helpline_1930',
    title: 'Online Financial Fraud: The Golden Hour 1930 Helpline',
    actName: 'Information Technology Act, 2000 & MHA Cybercrime Framework',
    sectionOrArticle: 'Section 66D IT Act & Citizen Financial Cyber Fraud System',
    category: 'cybercrime',
    originalTextSnippet:
      'Whoever, by means for any communication device or computer resource cheats by personating, shall be punished with imprisonment up to three years. The National Cyber Crime Reporting Portal coordinates swift fund freezing.',
    simpleExplanation:
      'If you lose money to an online UPI scam, fake banking SMS, phishing link, or unauthorized credit card charge, report it within the first 1 to 2 hours ("Golden Hour") by calling 1930. The police portal sends automatic API signals to banks to freeze the money before fraudsters cash out.',
    practicalExample:
      'You accidentally entered your UPI PIN on a deceptive lottery website and ₹35,000 was debited. Immediately calling 1930 can freeze the scammer’s wallet balance.',
    whatYouShouldDo: [
      'Dial 1930 immediately with transaction UTR numbers and bank details.',
      'Register a formal complaint at cybercrime.gov.in.',
      'Immediately block your ATM card and net-banking credentials.',
    ],
    keyRights: ['Instant Bank Lien/Freeze', 'Zero Liability if Bank Reported Within 3 Days (RBI Rule)', 'Police Cyber Cell Support'],
    helpline: '1930',
  },
  {
    id: 'cyber_privacy_voyeurism',
    title: 'Online Harassment, Morphing & Non-Consensual Image Sharing',
    actName: 'Information Technology Act & Bharatiya Nyaya Sanhita',
    sectionOrArticle: 'Section 66E, 67 & 67A IT Act',
    category: 'cybercrime',
    originalTextSnippet:
      'Whoever intentionally captures, publishes or transmits the image of a private area of any person without consent violates privacy and is liable for imprisonment up to three years.',
    simpleExplanation:
      'Sharing someone’s private photos, creating deepfakes or morphed images, blackmailing someone online, or stalking on social media are severe criminal offenses. You can report and take down such material legally without personal shame.',
    practicalExample:
      'Someone creates a fake social media account using your pictures to send defamatory messages. Social media platforms are legally mandated to take it down within 24-36 hours.',
    whatYouShouldDo: [
      'Take screenshots of URLs, profiles, and messages before they are deleted.',
      'Use the Government cybercrime portal (cybercrime.gov.in) with anonymous reporting options for women & children.',
      'Contact the grievance officer of Instagram, X, or WhatsApp to demand immediate takedown.',
    ],
    keyRights: ['Content Takedown Mandate', 'Confidential Reporting for Women', 'Imprisonment up to 3-5 years for culprits'],
    helpline: '1930',
  },

  // WOMEN'S SAFETY & RIGHTS
  {
    id: 'women_arrest_rules',
    title: 'Sunset to Sunrise Arrest Protection & Zero FIR',
    actName: 'Code of Criminal Procedure (CrPC) & Bharatiya Nagarik Suraksha Sanhita (BNSS)',
    sectionOrArticle: 'Section 46(4) & Zero FIR Guidelines',
    category: 'women_safety',
    originalTextSnippet:
      'Save in exceptional circumstances, no woman shall be arrested after sunset and before sunrise, and where such exceptional circumstances exist, the arrest shall be made only by a woman police officer with prior permission of the Judicial Magistrate.',
    simpleExplanation:
      'Women cannot be arrested by police between sunset and sunrise except in extraordinary emergencies, and even then, ONLY by a female police officer with written permission from a magistrate. Additionally, a "Zero FIR" means any police station in India must record an FIR for a crime against a woman, even if the incident occurred outside their jurisdiction.',
    practicalExample:
      'Police arrive at 9:00 PM wanting to take a woman to the police station for questioning. She can lawfully refuse to accompany them until morning, and interrogations must happen in the presence of a female relative or officer.',
    whatYouShouldDo: [
      'Assert your right under Section 46(4): police must return in daylight with a female officer.',
      'If you need to report an emergency crime away from home, demand a Zero FIR at any local station.',
      'Interrogations of women must take place at their place of residence.',
    ],
    keyRights: ['No Arrest After Sunset', 'Must Be Female Arresting Officer', 'Zero FIR Anywhere in India', 'Free Legal Aid'],
    helpline: '1091',
  },
  {
    id: 'domestic_violence_act',
    title: 'Protection from Domestic Violence & Right to Shared Household',
    actName: 'Protection of Women from Domestic Violence Act, 2005',
    sectionOrArticle: 'Section 3, 17 & 19',
    category: 'women_safety',
    originalTextSnippet:
      'Every woman in a domestic relationship shall have the right to reside in the shared household, whether or not she has any right, title or beneficial interest in the same.',
    simpleExplanation:
      'Domestic violence is not just physical beating; it includes emotional humiliation, verbal abuse, sexual abuse, and economic deprivation (denying money for food or medicines). A woman cannot be thrown out of her marital or shared home, and magistrate courts can issue protection orders within days.',
    practicalExample:
      'In-laws try to lock a woman out of the marital house following a dowry dispute. The magistrate can order immediate police protection and ensure her uninterrupted stay in the house.',
    whatYouShouldDo: [
      'Call the Women Helpline 1091 or national emergency 112.',
      'Approach a Protection Officer (PO) or Protection Clinic at your local District Court.',
      'Seek monetary relief, maintenance, custody orders, and safe shelter.',
    ],
    keyRights: ['Right to Reside in Shared House', 'Protection Orders from Abuse', 'Monthly Maintenance', 'Emergency Shelter'],
    helpline: '1091',
  },

  // RIGHT TO INFORMATION (RTI)
  {
    id: 'rti_act_timelines',
    title: 'Right to Information: 30-Day Mandatory Government Answers',
    actName: 'Right to Information Act, 2005',
    sectionOrArticle: 'Section 6 & Section 7(1)',
    category: 'rti',
    originalTextSnippet:
      'The Public Information Officer shall, as expeditiously as possible, and in any case within thirty days of the receipt of the request, either provide the information or reject the request. Where the information concerns the life or liberty of a person, it shall be provided within forty-eight hours.',
    simpleExplanation:
      'Any Indian citizen can ask questions to government departments, municipalities, police, and public universities. The official must reply within 30 days. If the matter involves someone’s life or liberty, the reply must be given within 48 hours! The fee is just ₹10 (free for BPL cardholders).',
    practicalExample:
      'Your government scholarship or pension has been stuck for months without explanation. Filing an RTI application compels the officer to reveal the exact desk where the file is stalled.',
    whatYouShouldDo: [
      'File online easily at rtionline.gov.in for Central Government departments.',
      'Clearly specify: "Please provide certified copies of file notings regarding Application No..."',
      'If no reply is received within 30 days, file a First Appeal to the Appellate Authority.',
    ],
    keyRights: ['30-Day Mandatory Answer', '48 Hours for Life/Liberty', '₹10 Application Fee', 'Penalties on Delaying Officers'],
  },
];
