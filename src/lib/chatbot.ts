// Simple AI Chatbot Service for Auto-Responses

interface ChatbotResponse {
  message: string;
  quickReplies?: string[];
  shouldRespond: boolean;
}

interface KeywordPattern {
  keywords: string[];
  response: string;
  quickReplies?: string[];
  priority: number;
}

const RESPONSE_PATTERNS: KeywordPattern[] = [
  // Greetings (High Priority)
  {
    keywords: ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening'],
    response: 'Hello! Welcome to AstraVeda Global Care. I\'m here to help you find the best medical treatment in India. What brings you here today?',
    quickReplies: ['Treatment Info', 'Hospital List', 'Get Quote', 'Talk to Human'],
    priority: 10,
  },
  
  // Pricing Questions
  {
    keywords: ['price', 'cost', 'pricing', 'how much', 'expensive', 'cheap', 'affordable', 'budget'],
    response: 'Our treatments are 60-80% more affordable than in the US/UK. Prices vary by treatment and hospital. Could you tell me which specific treatment you\'re interested in so I can provide accurate pricing?',
    quickReplies: ['Cardiac', 'Orthopedic', 'Cancer', 'Cosmetic', 'Dental'],
    priority: 9,
  },
  
  // Hospital Questions
  {
    keywords: ['hospital', 'facility', 'clinic', 'medical center', 'which hospital', 'best hospital'],
    response: 'We partner with 500+ accredited hospitals across India, including JCI-certified facilities. Which city are you considering for your treatment?',
    quickReplies: ['Delhi', 'Mumbai', 'Bangalore', 'Chennai', 'All Cities'],
    priority: 9,
  },
  
  // Treatment Duration
  {
    keywords: ['how long', 'duration', 'stay', 'days', 'weeks', 'time required'],
    response: 'Treatment duration varies by procedure. Most treatments require 7-14 days in India including recovery. Let me know your specific treatment and I can provide exact timelines.',
    priority: 8,
  },
  
  // Success Rate
  {
    keywords: ['success rate', 'success', 'effective', 'results', 'outcome', 'cure rate'],
    response: 'Our partner hospitals have excellent success rates, often matching or exceeding international standards. Which treatment would you like success rate information for?',
    priority: 8,
  },
  
  // Visa Questions
  {
    keywords: ['visa', 'medical visa', 'travel documents', 'passport', 'visa process'],
    response: 'We provide complete visa assistance! Medical visas for India are typically processed within 72 hours. We\'ll help you with all documentation and the application process.',
    priority: 8,
  },
  
  // Travel Arrangements
  {
    keywords: ['flight', 'travel', 'transportation', 'airport', 'pickup', 'accommodation', 'hotel'],
    response: 'We handle all travel arrangements including flight bookings, airport transfers, and hotel accommodation. Our packages include everything for a worry-free experience.',
    priority: 8,
  },
  
  // Doctor Questions
  {
    keywords: ['doctor', 'surgeon', 'specialist', 'physician', 'consultant', 'medical team'],
    response: 'All our doctors are highly qualified specialists with international training and certifications. Many have trained in the US, UK, or Europe. Would you like to see doctor profiles for your specific treatment?',
    priority: 8,
  },
  
  // Quality/Accreditation
  {
    keywords: ['quality', 'accreditation', 'certified', 'jci', 'nabh', 'international standard'],
    response: 'Our hospitals are JCI and NABH accredited with international quality standards. They use the latest technology and follow strict safety protocols.',
    priority: 7,
  },
  
  // Insurance
  {
    keywords: ['insurance', 'coverage', 'claim', 'reimbursement', 'medical insurance'],
    response: 'We work with most international insurance providers. We can help you understand your coverage and assist with insurance claims and documentation.',
    priority: 7,
  },
  
  // Companion/Family
  {
    keywords: ['family', 'companion', 'spouse', 'partner', 'come with', 'travel with'],
    response: 'Absolutely! Family members are welcome to accompany you. We can arrange accommodation and local support for companions as well.',
    priority: 6,
  },
  
  // Medical Records
  {
    keywords: ['medical record', 'report', 'document', 'test result', 'scan', 'x-ray', 'mri'],
    response: 'Please share your medical reports and we\'ll have our doctors review them. You can upload them here or email to medical@astraveda.in. All records are kept confidential.',
    priority: 7,
  },
  
  // Consultation
  {
    keywords: ['consultation', 'consult', 'appointment', 'schedule', 'book', 'meet doctor'],
    response: 'I can help you schedule a free consultation with our medical coordinator or a video consultation with a specialist. Would you like to book one?',
    quickReplies: ['Yes, Book Now', 'Tell Me More', 'Maybe Later'],
    priority: 8,
  },
  
  // Treatment Specific
  {
    keywords: ['cardiac', 'heart', 'bypass', 'angioplasty', 'heart surgery'],
    response: 'Our cardiac care program includes heart surgery, angioplasty, bypass, and valve replacement. Prices start from $5,000. Would you like detailed information?',
    priority: 6,
  },
  {
    keywords: ['orthopedic', 'joint', 'knee', 'hip', 'replacement', 'spine', 'back pain'],
    response: 'We specialize in joint replacements (knee, hip), spine surgery, and sports injuries. Prices start from $4,000. Shall I provide detailed information?',
    priority: 6,
  },
  {
    keywords: ['cancer', 'oncology', 'chemotherapy', 'radiation', 'tumor'],
    response: 'Our oncology centers offer comprehensive cancer treatment including surgery, chemotherapy, and radiation. We work with leading cancer specialists. Would you like to share more details about your case?',
    priority: 6,
  },
  {
    keywords: ['dental', 'teeth', 'implant', 'crown', 'braces', 'dental care'],
    response: 'Our dental treatments include implants, crowns, veneers, and orthodontics. Prices are 70% lower than Western countries with same quality. Interested in specific dental procedures?',
    priority: 6,
  },
  {
    keywords: ['cosmetic', 'plastic surgery', 'aesthetic', 'beauty', 'rhinoplasty', 'liposuction'],
    response: 'We offer all cosmetic procedures including rhinoplasty, liposuction, breast surgery, and facial procedures with experienced plastic surgeons. Would you like pricing details?',
    priority: 6,
  },
  
  // General Help
  {
    keywords: ['help', 'assist', 'support', 'question', 'information', 'tell me'],
    response: 'I\'m here to help! You can ask me about treatments, pricing, hospitals, travel arrangements, or any other questions. What would you like to know?',
    quickReplies: ['Treatment Info', 'Pricing', 'Hospitals', 'Travel Help'],
    priority: 5,
  },
  
  // Thank You
  {
    keywords: ['thank', 'thanks', 'appreciate'],
    response: 'You\'re welcome! Is there anything else I can help you with?',
    priority: 5,
  },
];

export function getChatbotResponse(userMessage: string): ChatbotResponse {
  const messageLower = userMessage.toLowerCase();
  
  // Find matching patterns
  const matches = RESPONSE_PATTERNS.filter(pattern =>
    pattern.keywords.some(keyword => messageLower.includes(keyword))
  ).sort((a, b) => b.priority - a.priority);
  
  if (matches.length > 0) {
    const bestMatch = matches[0];
    return {
      message: bestMatch.response,
      quickReplies: bestMatch.quickReplies,
      shouldRespond: true,
    };
  }
  
  // No match found - suggest contacting support
  if (messageLower.split(' ').length < 3) {
    // Very short message, ask for more detail
    return {
      message: 'I want to make sure I understand you correctly. Could you please provide more details about what you\'re looking for?',
      shouldRespond: false,
    };
  }
  
  // Default response
  return {
    message: 'Thank you for your message! A medical coordinator will respond shortly. In the meantime, you can explore our treatment options or ask me about pricing, hospitals, or travel arrangements.',
    quickReplies: ['View Treatments', 'See Hospitals', 'Pricing Info', 'Talk to Human'],
    shouldRespond: true,
  };
}

export function shouldBotRespond(conversationHistory: any[]): boolean {
  // Don't respond if staff has already replied
  const hasStaffResponse = conversationHistory.some(
    msg => msg.senderType === 'STAFF' || msg.senderType === 'ADMIN'
  );
  
  if (hasStaffResponse) return false;
  
  // Respond to first 3 messages, then wait for staff
  const patientMessages = conversationHistory.filter(
    msg => msg.senderType === 'PATIENT' || msg.senderType === 'GUEST'
  );
  
  return patientMessages.length <= 3;
}

