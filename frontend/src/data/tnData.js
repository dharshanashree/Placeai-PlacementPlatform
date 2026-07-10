// Tamil Nadu focused seed/reference data used across the frontend
// so the app feels built for TN students, not a generic US mockup.

export const TN_COMPANIES = [
  { name: 'Zoho Corporation', location: 'Chennai / Tenkasi', industry: 'SaaS Product', tier: 'STRATEGIC', health: 96, avgPackage: '12 LPA', desc: 'Homegrown Chennai SaaS giant, known for hiring straight out of Tamil Nadu colleges with no-degree pathways via Zoho Schools of Learning.' },
  { name: 'Freshworks', location: 'Chennai', industry: 'SaaS / CRM', tier: 'STRATEGIC', health: 91, avgPackage: '14 LPA', desc: 'Global CX software company headquartered in Chennai, strong campus hiring pipeline across TN engineering colleges.' },
  { name: 'TCS Chennai (Siruseri)', location: 'Siruseri, Chennai', industry: 'IT Services', tier: 'GOLD', health: 82, avgPackage: '7 LPA', desc: 'One of the largest IT campuses in India, mass recruiter for TN engineering graduates.' },
  { name: 'Cognizant Coimbatore', location: 'Coimbatore', industry: 'IT Services', tier: 'GOLD', health: 78, avgPackage: '6.5 LPA', desc: 'Major delivery center in Coimbatore, regular walk-in and campus drives across Kongu region colleges.' },
  { name: 'Infosys Mahindra City', location: 'Chengalpattu', industry: 'IT Services', tier: 'GOLD', health: 80, avgPackage: '6.75 LPA', desc: 'Large training + delivery campus near Chennai, hires heavily from Tier 2/3 TN colleges.' },
  { name: 'Ashok Leyland', location: 'Ennore, Chennai', industry: 'Automotive / Core', tier: 'GOLD', health: 74, avgPackage: '8 LPA', desc: 'Iconic Chennai-based commercial vehicle manufacturer, strong core-engineering campus hiring.' },
  { name: 'TVS Motor Company', location: 'Hosur', industry: 'Automotive', tier: 'GOLD', health: 76, avgPackage: '7.5 LPA', desc: 'Leading two-wheeler manufacturer with major plant in Hosur, hires mechanical/E&I graduates.' },
  { name: 'Wipro Technologies', location: 'Chennai / Coimbatore', industry: 'IT Services', tier: 'SILVER', health: 68, avgPackage: '6 LPA', desc: 'Major IT recruiter with delivery centers across multiple TN cities.' },
];

export const TN_COLLEGES_CONTEXT = [
  'Anna University, Chennai',
  'PSG College of Technology, Coimbatore',
  'Thiagarajar College of Engineering, Madurai',
  'Kumaraguru College of Technology, Coimbatore',
  'SSN College of Engineering, Chennai',
  'Government College of Technology, Coimbatore',
  'Coimbatore Institute of Technology',
  'National Institute of Technology, Trichy',
];

export const TN_DISTRICTS = [
  'Chennai', 'Coimbatore', 'Madurai', 'Trichy', 'Salem', 'Tirunelveli', 'Erode', 'Vellore', 'Hosur', 'Tiruppur'
];

export const SKILL_MODULES_TN = [
  { name: 'Tamil + English Bilingual Communication', category: 'Behavioral', desc: 'STAR method practice with bilingual mock interviews — many TN campus interviewers appreciate candidates comfortable switching between English and Tamil for rapport-building.' },
  { name: 'Core Aptitude (TCS/Infosys/Cognizant pattern)', category: 'Aptitude', desc: 'Quantitative + logical reasoning sets modeled on actual mass-recruiter test patterns common in TN campus drives.' },
  { name: 'DSA for Product Companies (Zoho/Freshworks pattern)', category: 'Technical', desc: 'Data structures & algorithms focus matching the product-company style interviews used by Chennai-based SaaS firms.' },
];
