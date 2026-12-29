export type Group = 'science' | 'humanities' | 'business'
export type CatalogueSubject = {
  id: string; name: string; aliases?: string[]; textbook?: string; chapters: string[]
  compulsory: boolean; elective: Group[]; fourth: Group[]
  code?: string; codeSource?: 'college websites' | 'single unofficial site'
}

export const CATALOGUE_INFO = {
  session: '2026–27',
  verifiedOn: '2026-12-27',
  sources: [
    { label: 'NCTB textbooks 2026–27 (official)', url: 'https://nctb.gov.bd/pages/static-pages/6ae03d7be0cf994829342115' },
    { label: 'NCTB subject structure, 2025, as reported by Prothom Alo', url: 'https://www.prothomalo.com/education/yb9g2n11h9' },
    { label: 'Subject codes (college website)', url: 'https://cgcc.edu.bd/index.php?link=94&request=hscsublist&type=15' },
    { label: 'Other codes (unofficial)', url: 'https://www.shikkhaweb.com/en/hsc/subject-code' },
    { label: 'Physics chapters (unofficial)', url: 'https://bdacademic.com/hsc-physics-syllabus-1st-2nd-paper/' },
    { label: 'Chemistry chapters (unofficial)', url: 'https://teachers.gov.bd/blog/details/849614' },
    { label: 'ICT chapters (unofficial)', url: 'https://www.teachers.gov.bd/blog/details/856020' },
  ],
}

export const ELECTIVE_RULES: Record<Group, string> = {
  science: 'Physics, Chemistry, and either Biology or Higher Mathematics.',
  business: 'Business Organisation, Accounting, and either Finance or Production Management.',
  humanities: 'Three subjects. History / Islamic History count as one choice, as do Sociology / Social Work.',
}

const CHAPTERS: Record<string, string> = {
  'physics-1': 'ভৌত জগৎ ও পরিমাপ|ভেক্টর|গতিবিদ্যা|নিউটনিয়ান বলবিদ্যা|কাজ, ক্ষমতা ও শক্তি|মহাকর্ষ ও অভিকর্ষ|পদার্থের গাঠনিক ধর্ম|পর্যাবৃত্ত গতি|তরঙ্গ|আদর্শ গ্যাস ও গ্যাসের গতিতত্ত্ব',
  'physics-2': 'তাপগতিবিদ্যা|স্থির তড়িৎ|চল তড়িৎ|তড়িৎ প্রবাহের চৌম্বক ক্রিয়া ও চুম্বকত্ব|তড়িৎ চৌম্বকীয় আবেশ ও পরিবর্তী প্রবাহ|জ্যামিতিক আলোকবিজ্ঞান|ভৌত আলোকবিজ্ঞান|আধুনিক পদার্থবিজ্ঞানের সূচনা|পরমাণুর মডেল ও নিউক্লিয়ার পদার্থবিজ্ঞান|সেমিকন্ডাক্টর ও ইলেকট্রনিক্স|জ্যোতির্বিজ্ঞান',
  'chemistry-1': 'ল্যাবরেটরির নিরাপদ ব্যবহার|গুণগত রসায়ন|মৌলের পর্যায়বৃত্ত ধর্ম ও রাসায়নিক বন্ধন|রাসায়নিক পরিবর্তন|কর্মমুখী রসায়ন',
  'chemistry-2': 'পরিবেশ রসায়ন|জৈব রসায়ন|পরিমাণগত রসায়ন|তড়িৎ রসায়ন|অর্থনৈতিক রসায়ন',
  ict: 'তথ্য ও যোগাযোগ প্রযুক্তি: বিশ্ব ও বাংলাদেশ প্রেক্ষিত|কমিউনিকেশন সিস্টেমস ও নেটওয়ার্কিং|সংখ্যা পদ্ধতি ও ডিজিটাল ডিভাইস|ওয়েব ডিজাইন পরিচিতি এবং HTML|প্রোগ্রামিং ভাষা|ডেটাবেজ ম্যানেজমেন্ট সিস্টেম',
}

const TEXTBOOKS: Record<string, string> = {
  'bangla-1': 'সাহিত্যপাঠ, সহপাঠ', 'english-1': 'English for Today', ict: 'তথ্য ও যোগাযোগ প্রযুক্তি (NCTB)',
}

const NONE: Group[] = []
const S: Group[] = ['science'], H: Group[] = ['humanities'], B: Group[] = ['business']
const ALL: Group[] = ['science', 'humanities', 'business']

function papers(id: string, name: string, elective: Group[], fourth: Group[], code?: number,
  codeSource: CatalogueSubject['codeSource'] = 'college websites', compulsory = false): CatalogueSubject[] {
  return ['1st', '2nd'].map((n, i) => {
    const key = `${id}-${i + 1}`
    return {
      id: key, name: `${name} ${n} Paper`, compulsory, elective, fourth,
      chapters: CHAPTERS[key]?.split('|') ?? [], textbook: TEXTBOOKS[key],
      ...(code ? { code: String(code + i), codeSource } : {}),
    }
  })
}

const SINGLE = 'single unofficial site'

export const CATALOGUE: CatalogueSubject[] = [
  ...papers('bangla', 'Bangla', NONE, NONE, 101, 'college websites', true),
  ...papers('english', 'English', NONE, NONE, 107, 'college websites', true),
  {
    id: 'ict', name: 'Information and Communication Technology', aliases: ['ICT'], compulsory: true,
    elective: NONE, fourth: NONE, chapters: CHAPTERS.ict.split('|'), textbook: TEXTBOOKS.ict,
    code: '275', codeSource: 'college websites',
  },
  ...papers('physics', 'Physics', S, NONE, 174),
  ...papers('chemistry', 'Chemistry', S, NONE, 176),
  ...papers('biology', 'Biology', S, S, 178),
  ...papers('hmath', 'Higher Mathematics', S, ['science', 'humanities'], 265),
  ...papers('accounting', 'Accounting', B, NONE, 253),
  ...papers('bom', 'Business Organisation and Management', B, NONE, 277),
  ...papers('finance', 'Finance, Banking and Insurance', B, B, 292),
  ...papers('marketing', 'Production Management and Marketing', B, B, 286),
  ...papers('economics', 'Economics', H, ['humanities', 'business'], 109),
  ...papers('civics', 'Civics and Good Governance', H, H, 269),
  ...papers('logic', 'Logic', H, H, 121),
  ...papers('sociology', 'Sociology', H, H, 117, SINGLE),
  ...papers('socialwork', 'Social Work', H, H, 271),
  ...papers('history', 'History', H, H, 304, SINGLE),
  ...papers('islamichistory', 'Islamic History and Culture', H, H, 267),
  ...papers('geography', 'Geography', H, ALL, 125, SINGLE),
  ...papers('islamicstudies', 'Islamic Studies', NONE, H),
  ...papers('psychology', 'Psychology', NONE, ['science', 'humanities'], 123, SINGLE),
  ...papers('statistics', 'Statistics', NONE, ALL, 129, SINGLE),
  ...papers('agriculture', 'Agricultural Studies', NONE, ALL, 239),
  ...papers('homescience', 'Home Science', NONE, ['humanities', 'business'], 273, SINGLE),
  ...papers('soil', 'Soil Science', NONE, S),
  ...papers('drawing', 'Engineering Drawing and Workshop Practice', NONE, S),
  ...papers('tourism', 'Tourism and Hospitality', NONE, B),
]
