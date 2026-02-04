export interface BlogPost {
  id: string;
  slug?: string;
  title: string;
  excerpt: string;
  author: string;
  date: string;
  category: string;
  readTime: string;
  image?: string;
  content?: string;
  tags?: string;
}

export const blogPosts: BlogPost[] = [
  {
    id: '1',
    title: 'Understanding Medical Tourism: A Complete Guide',
    excerpt: 'Everything you need to know about medical tourism, including benefits, process, and what to expect when traveling for treatment.',
    author: 'Dr. Sarah Johnson',
    date: '2024-01-20',
    category: 'Guide',
    readTime: '5 min read',
    image: '/images/blog/medical-tourism-guide.jpg',
    content: `
      <h2>What is Medical Tourism?</h2>
      <p>Medical tourism refers to the practice of traveling to another country to receive medical treatment. This growing trend has become increasingly popular as patients seek high-quality healthcare at more affordable prices, shorter wait times, or access to specialized treatments not available in their home countries.</p>
      
      <h2>Why Choose Medical Tourism?</h2>
      <p>There are several compelling reasons why millions of people choose medical tourism each year:</p>
      <ul>
        <li><strong>Cost Savings:</strong> Medical procedures can cost 50-80% less in countries like India, Thailand, and Mexico compared to Western countries.</li>
        <li><strong>Quality Care:</strong> Many medical tourism destinations have internationally accredited hospitals with world-class facilities and experienced doctors.</li>
        <li><strong>Shorter Wait Times:</strong> Avoid long waiting lists common in public healthcare systems.</li>
        <li><strong>Access to Specialized Treatments:</strong> Some treatments may not be available or approved in your home country.</li>
        <li><strong>Combined Travel:</strong> Combine your medical treatment with a vacation in a beautiful destination.</li>
      </ul>
      
      <h2>The Medical Tourism Process</h2>
      <p>The medical tourism journey typically involves several key steps:</p>
      <ol>
        <li><strong>Research and Planning:</strong> Research destinations, hospitals, and doctors. Consider factors like accreditation, success rates, and patient reviews.</li>
        <li><strong>Consultation:</strong> Have an initial consultation (often via video call) with your chosen doctor to discuss your condition and treatment options.</li>
        <li><strong>Treatment Planning:</strong> Receive a detailed treatment plan, timeline, and cost estimate.</li>
        <li><strong>Travel Arrangements:</strong> Book flights, accommodation, and arrange for travel documents and visas.</li>
        <li><strong>Treatment:</strong> Travel to the destination and receive your medical treatment.</li>
        <li><strong>Recovery:</strong> Stay for the recommended recovery period with follow-up care.</li>
        <li><strong>Return Home:</strong> Return home with detailed medical records and instructions for continued care.</li>
      </ol>
      
      <h2>What to Consider</h2>
      <p>Before embarking on a medical tourism journey, consider these important factors:</p>
      <ul>
        <li>Hospital accreditation (JCI, NABH, etc.)</li>
        <li>Doctor qualifications and experience</li>
        <li>Language barriers and translation services</li>
        <li>Post-treatment care and follow-up</li>
        <li>Travel insurance and medical coverage</li>
        <li>Cultural differences and comfort</li>
      </ul>
      
      <h2>Conclusion</h2>
      <p>Medical tourism offers an excellent opportunity to access high-quality healthcare at affordable prices. With proper research and planning, you can have a successful medical tourism experience that saves money while receiving world-class care.</p>
    `,
  },
  {
    id: '2',
    title: 'Top 5 Cardiac Surgery Destinations in 2024',
    excerpt: 'Discover the best destinations for cardiac surgery, including cost comparisons, success rates, and what makes these locations ideal.',
    author: 'Medical Team',
    date: '2024-01-15',
    category: 'Treatment',
    readTime: '7 min read',
    image: '/images/blog/cardiac-surgery.jpg',
    content: `
      <h2>Introduction</h2>
      <p>Cardiac surgery is one of the most common procedures sought through medical tourism. With costs in Western countries often exceeding $100,000, many patients are looking abroad for quality cardiac care at a fraction of the price.</p>
      
      <h2>Top 5 Destinations</h2>
      <h3>1. India</h3>
      <p>India has emerged as a leading destination for cardiac surgery, offering world-class facilities at 70-80% lower costs. Major cities like Delhi, Mumbai, and Bangalore host internationally accredited hospitals with experienced cardiac surgeons.</p>
      <ul>
        <li>Average cost: $5,000 - $15,000</li>
        <li>Success rate: 98%+</li>
        <li>Key advantages: JCI accreditation, English-speaking doctors, modern facilities</li>
      </ul>
      
      <h3>2. Thailand</h3>
      <p>Thailand combines excellent medical care with beautiful tourism destinations. Bangkok's hospitals are known for their hospitality and high standards of care.</p>
      <ul>
        <li>Average cost: $8,000 - $20,000</li>
        <li>Success rate: 97%+</li>
        <li>Key advantages: Tourism-friendly, excellent service, modern technology</li>
      </ul>
      
      <h3>3. Singapore</h3>
      <p>Singapore offers some of the highest quality healthcare in Asia, with state-of-the-art facilities and internationally trained doctors.</p>
      <ul>
        <li>Average cost: $15,000 - $30,000</li>
        <li>Success rate: 99%+</li>
        <li>Key advantages: Highest quality, English-speaking, advanced technology</li>
      </ul>
      
      <h3>4. Mexico</h3>
      <p>For patients from North America, Mexico offers proximity and significant cost savings for cardiac procedures.</p>
      <ul>
        <li>Average cost: $10,000 - $25,000</li>
        <li>Success rate: 96%+</li>
        <li>Key advantages: Close to US, lower costs, experienced surgeons</li>
      </ul>
      
      <h3>5. Turkey</h3>
      <p>Turkey has invested heavily in healthcare infrastructure and offers competitive prices for cardiac surgery.</p>
      <ul>
        <li>Average cost: $6,000 - $18,000</li>
        <li>Success rate: 97%+</li>
        <li>Key advantages: Modern facilities, experienced doctors, cultural richness</li>
      </ul>
      
      <h2>Conclusion</h2>
      <p>When choosing a destination for cardiac surgery, consider factors beyond cost, including hospital accreditation, surgeon experience, and post-operative care. All the destinations listed above offer excellent cardiac care with proven track records.</p>
    `,
  },
  {
    id: '3',
    title: 'How to Prepare for Medical Travel: Essential Checklist',
    excerpt: 'A comprehensive checklist to help you prepare for your medical journey, from documentation to travel arrangements.',
    author: 'Travel Coordinator',
    date: '2024-01-10',
    category: 'Travel',
    readTime: '4 min read',
    image: '/images/blog/travel-checklist.jpg',
  },
  {
    id: '4',
    title: 'IVF Success Stories: Real Patient Experiences',
    excerpt: 'Inspiring stories from couples who successfully completed their IVF journey through medical tourism.',
    author: 'Patient Care Team',
    date: '2024-01-05',
    category: 'Success Stories',
    readTime: '6 min read',
    image: '/images/blog/ivf-stories.jpg',
  },
  {
    id: '5',
    title: 'Cost Comparison: Medical Treatment Abroad vs. Home Country',
    excerpt: 'Detailed cost analysis showing potential savings when choosing medical tourism for various treatments.',
    author: 'Financial Advisor',
    date: '2023-12-28',
    category: 'Finance',
    readTime: '8 min read',
    image: '/images/blog/cost-comparison.jpg',
  },
  {
    id: '6',
    title: 'Post-Treatment Care: What to Expect After Returning Home',
    excerpt: 'Guidance on post-treatment care, follow-up appointments, and maintaining your health after medical travel.',
    author: 'Dr. Michael Chen',
    date: '2023-12-20',
    category: 'Care',
    readTime: '5 min read',
    image: '/images/blog/post-treatment.jpg',
  },
];

export const getBlogPostById = (id: string): BlogPost | undefined => {
  return blogPosts.find(post => post.id === id);
};

export const getAllBlogPosts = (): BlogPost[] => {
  return blogPosts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};

export const getBlogPostsByCategory = (category: string): BlogPost[] => {
  if (category === 'All') return getAllBlogPosts();
  return getAllBlogPosts().filter(post => post.category === category);
};
