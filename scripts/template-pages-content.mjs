// Per-template editorial copy for the pilot-10 template pages.
// Source of truth for template facts is src/lib/templates.ts (names, taglines,
// strengths, bestFor, palettes) — copy here must trace to it or to
// src/lib/fields.ts (field labels/roles/skills). Never invent a template fact.
//
// Conventions:
// - `[[template-id]]` inside a string is replaced by the generator with a
//   plain link to that template's page (only pilot ids may be linked).
// - Titles are <= 60 chars (generator asserts); descriptions 120-155 chars.
// - Every FAQ question names its own template, so no two pages share a
//   question string (dedup rule, architecture §11.4).
// - No "parses in every tracker" as verified fact, no ATS/interview
//   guarantees, no Word/.docx promise, no download/user counts.
// - Publish date for the pilot: 2026-12-22.

export const PUBLISH_DATE = '2026-12-22';
export const PUBLISH_DISPLAY = '22 Dec 2026';

// Shape per entry: { id, title, description, h1, quickAnswer, lead,
//   differentIntro, strengthNotes[3], whoUse[], whoNotUse, howToIntro,
//   howToBullets[3], writeGuideHeading, writeGuide[], faqs[{q,a}] }
export const PILOT_CONTENT = [
  {
    id: 'ats-sterling',
    title: 'ATS Friendly Resume Template — Sterling ATS | ResumeMakery',
    description: 'Sterling ATS is a free single-column resume template for ATS-heavy applications. Plain headings, one A4 page, no watermark — build it free.',
    h1: 'Sterling ATS: the safest one-page resume for ATS-heavy applications',
    quickAnswer: 'Sterling ATS is a free single-column resume template for job applications that go through an applicant tracking system. Use it when a portal, recruiter database or company careers page will read your resume before a person does. It is free, one A4 page, and downloads as a clean PDF with no watermark.',
    lead: 'Sterling ATS is the default ResumeMakery template for a reason: one clean column, plain headings and a photo top-right, with nothing on the page that exists only to look clever. It is the safest file you can send when you do not know what system will read it first.',
    differentIntro: 'Sterling ATS is built around a single idea — the order a reader meets your facts should be the order a parser reads them. There is no sidebar, no rail and no second column competing for attention. Your name and contact details come first, then a short summary, then experience, skills and education in one straight run down the page.',
    strengthNotes: [
      'The single column and plain headings keep every section in reading order, so nothing important hides in a side column a parser might read last or skip.',
      'The page is tuned to hold a full career on one A4 sheet, and a longer career flows onto a second page without losing the design.',
      'The photo sits top-right in a small frame and the rest of the page stays plain text — the layout never depends on the photo to make sense.',
    ],
    whoUse: [
      'Sterling ATS fits any field where the application starts on a portal: IT and software, data and analytics, finance, operations, healthcare and education. Software engineers, data analysts, accountants, operations executives, nurses and teachers all use the same reading order — the template does not change its shape for the role, which is exactly what makes it safe.',
      'It is also the right choice when you are applying widely and cannot tailor the layout per employer. One file, one column, no surprises: the same resume goes to a startup careers page, a large company portal and a recruiter database without needing a different version for each.',
    ],
    whoNotUse: 'If a person will read your resume first — handed over at a campus drive, emailed directly to a hiring manager, or shown at a portfolio review — a layout with more presence may serve you better. [[creative-spine]] carries a name rail for design roles, and [[lead-serif]] gives a senior CV boardroom formality. For portal uploads, stay with Sterling ATS.',
    howToIntro: 'Fill Sterling ATS in the order the page shows it: name and contact details, a two-line summary naming the role you want, then experience with the newest role first, skills grouped by type, and education. Keep section names conventional — Experience, Skills, Education — because unusual headings are the easiest way to confuse a parser. The <a href="/guides/resume-format-india">resume format guide for India</a> explains the same section order in more detail.',
    howToBullets: [
      'Photo: the frame is top-right and small. Leave it empty for private-sector and IT applications unless the employer asks for a photo.',
      'One page: keep it to one A4 page when your history fits; a longer career flowing to page two is fine, but do not shrink the text to force it.',
      'Print check: export the PDF and read it once as a recruiter would — every heading visible, every date in one format, no clipped lines.',
    ],
    writeGuideHeading: 'How to write a Sterling ATS resume',
    writeGuide: [
      'Start with a two-line summary that names the role and one piece of evidence: “Software engineer with four years in React and Node.js, most recently owning the billing dashboard used by 30,000 people a month.” The summary is the only place you get to frame yourself before the experience list takes over.',
      'Write experience bullets as action, context and result, and keep only results you can explain in an interview: what you built or fixed, who used it, and what changed. A bullet that says “rebuilt the billing dashboard and cut load time from 4.2s to 2.5s” tells a recruiter more than a paragraph of duties.',
      'Group skills by type — languages, tools, methods — instead of one long comma list, and list only skills you can actually demonstrate. If a skill appears nowhere except the skills list, the ATS checker will flag it as evidence-free; add the project or role where you used it.',
      'For freshers, the same order works with projects and internships standing in for experience: two strong projects with a link, then education with CGPA and Class XII marks, then skills. The template does not need a work history to look complete.',
    ],
    faqs: [
      { q: 'Will Sterling ATS parse in an ATS?', a: 'It is designed to be easy to parse: one column, standard headings and real text, with no tables for a parser to trip over. No template can guarantee a result in a specific employer’s system, because every system reads resumes differently — but a plain single-column layout is the lowest-risk shape you can send.' },
      { q: 'Is Sterling ATS one page?', a: 'Yes, it is tuned to fit a full career on one A4 page. A longer career flows onto a second page without losing the design, so do not delete useful evidence or shrink the text just to force one page.' },
      { q: 'Do I need a photo on Sterling ATS?', a: 'No. The photo frame sits top-right and small, and the page reads perfectly without a photo. For most private-sector and IT applications in India, leave it out unless the employer asks for one.' },
      { q: 'Can I copy and paste a Sterling ATS resume?', a: 'Yes — that is one of its strengths. Because the layout is plain text in one column, the content copies cleanly into an application form or a plain-text box without losing its order. Build it in the builder, download the PDF, and the same text pastes cleanly anywhere.' },
    ],
  },
  {
    id: 'it-sidebar',
    title: 'Software Engineer Resume Template | ResumeMakery',
    description: 'Navy Sidebar is a free software engineer resume template with your stack always visible in the rail. Free, one A4 page, clean PDF, no watermark.',
    h1: 'Navy Sidebar: a software engineer resume with the stack always visible',
    quickAnswer: 'Navy Sidebar is a free software engineer resume template for developers and engineers who want their stack seen in the first glance. The navy rail holds skills, links and photo while your story runs on the right. It is free, one A4 page, and downloads as a clean PDF with no watermark.',
    lead: 'Navy Sidebar puts the two things a technical recruiter scans first — your stack and your story — on the same screen. The navy column carries skills, links and photo; the main column carries roles, projects and results, tight and with no waste.',
    differentIntro: 'The Sidebar layout exists to solve one problem: on a single-column resume, the skills list sits wherever it falls, often below the fold. Here the rail keeps JavaScript, TypeScript, React, Node.js, Python, SQL or AWS in view from the top of the page, while the right column tells the story of what you shipped with them.',
    strengthNotes: [
      'Because the rail never scrolls away from the first page, a recruiter checking for a specific tool finds it in seconds instead of hunting through the document.',
      'The photo sits in the rail rather than competing with your name, so the header stays about the role, not the picture.',
      'The layout is tuned to stay compact — dense enough for a mid-career engineer, without the cramped feeling of a wall of text.',
    ],
    whoUse: [
      'Navy Sidebar is for software engineers, frontend and backend developers, full-stack developers, DevOps engineers and QA engineers — anyone whose hiring screen starts with “does this person know our stack?” It works for new graduates with two strong projects as well as for mid-career engineers with three or four roles, because the rail scales: a short stack list leaves room for projects, a long one still fits.',
      'It also suits data engineers and analysts whose tools matter as much as their story, since the same rail that holds a developer stack holds SQL, Python, Pandas and Power BI just as cleanly.',
    ],
    whoNotUse: 'If you are applying through a strict portal that uploads your resume into a tracking system, use a single-column design instead — [[ats-sterling]] is the safest file for that route. Navy Sidebar is a two-column layout, so it is best for direct applications: emailed to a recruiter, shared on LinkedIn, or handed over where a person reads first.',
    howToIntro: 'Fill Navy Sidebar in this order: summary, then your strongest evidence, then skills in the rail, then experience, projects, education and certifications. Put the stack in the rail grouped by type — languages first, then frameworks, then tools and platforms — and keep the main column for roles and results. The <a href="/guides/resume-format-india">resume format guide for India</a> covers the same section order and the one-page versus two-page call.',
    howToBullets: [
      'Photo: the rail holds a photo frame. Leave it empty for private-sector and IT applications unless the employer asks for one.',
      'One page: one A4 page fits most engineers; let a long history flow to page two rather than shrinking the text.',
      'Print check: export the PDF and confirm the rail and main column line up on every page — no skill list spilling past the last role.',
    ],
    writeGuideHeading: 'How to write a Navy Sidebar software engineer resume',
    writeGuide: [
      'Lead the main column with your strongest role, not your oldest one. Each role gets the company, title, dates and two or three bullets that name the technology and the outcome: “Rebuilt the billing dashboard in React and cut average page load from 4.2s to 2.5s.” The stack in the rail backs the claim; the bullet proves it.',
      'Keep the rail honest. List only tools you have actually used in a project or role — a recruiter will ask about anything in the rail, and an unexplainable entry costs more than it gains. Group by type so the eye can scan: languages, frameworks, databases, cloud and tooling.',
      'Add one link that matters: a GitHub profile, a live project or a portfolio. The rail holds links beside the stack, so the reader can check the work without leaving the page. A dead or stale link is worse than none — test every link before you apply.',
      'For freshers, swap the order: projects before experience, with a repository link on each project and the two or three skills each project actually used. Two finished projects with links beat five course names every time.',
    ],
    faqs: [
      { q: 'Is Navy Sidebar good for a software engineer resume?', a: 'Yes, it is built for exactly that: the rail keeps your stack, links and photo visible while the main column carries roles and projects. Software engineers, frontend and backend developers, full-stack developers, DevOps and QA engineers all fit the same shape — the rail changes with your stack, the story stays yours.' },
      { q: 'How is Navy Sidebar different from Petrol Sidebar?', a: 'They share the Sidebar layout — a rail on the left, story on the right — but the rail holds different things. Navy Sidebar’s rail holds a developer stack, links and photo for IT roles. [[care-sidebar]] (Petrol Sidebar) is the healthcare version: its rail holds licences, units and a photo for nurses and clinical roles. Same mechanism, different reader.' },
      { q: 'Is Navy Sidebar one page?', a: 'Yes, it is tuned to stay compact on one A4 page. A longer career flows to a second page; do not shrink the text or delete a real project just to force one page.' },
      { q: 'Do I need a photo on Navy Sidebar?', a: 'No. The photo sits in the rail and the page works without it. For most private-sector and IT jobs in India, leave the photo out unless the employer asks for one.' },
    ],
  },
  {
    id: 'data-bars',
    title: 'Data Analyst Resume Template — Skills Bars | ResumeMakery',
    description: 'Skills Bars is a free data analyst resume template with skill bars and language dots. Free, one A4 page, clean PDF download, no watermark.',
    h1: 'Skills Bars: a data analyst resume where skills read at a glance',
    quickAnswer: 'Skills Bars is a free data analyst resume template for analysts who want their tools seen before their history is read. The tinted panel shows proficiency bars, language dots and your photo up top. It is free, one A4 page, and downloads as a clean PDF with no watermark.',
    lead: 'Skills Bars is the template for a simple truth about data hiring: the recruiter checks your tools first and your story second. The tinted panel puts SQL, Python, Excel, Power BI and Tableau where the eye lands, with language dots and your photo in the same panel — bold, but tidy.',
    differentIntro: 'The Infographic layout turns the skills section into a visual summary instead of a paragraph. Proficiency bars show relative strength across tools, language dots show working languages, and the facts panel keeps your photo and key details together at the top — so a hiring manager can decide in ten seconds whether to read the projects below.',
    strengthNotes: [
      'Bars and dots let a reader compare your tools at a glance, instead of picking them out of a comma-separated list.',
      'The photo and facts sit in one panel at the top, so the header answers “who is this, and what do they work with?” in a single look.',
      'The design is bold without being noisy: one tinted panel, one accent, and the rest of the page kept plain for the project and role detail.',
    ],
    whoUse: [
      'Skills Bars is for data analysts, business intelligence analysts, data scientists and data engineers — and for freshers whose projects are stronger than their work history. It fits analysts in finance and operations too, wherever the hiring screen starts with tools: SQL, Python, Pandas, Power BI, Tableau, Excel.',
      'It is strongest for a fresher or early-career analyst: when you have little tenure, evidence replaces it, and the panel shows what you can do before the reader notices how short the experience section is.',
    ],
    whoNotUse: 'Skill bars are a visual summary for a human reader, not a machine-readable fact — several hiring guides warn that graphics can turn into noise when software extracts the text. If you are applying through a portal, keep a plain-text skills list in the body too, or use [[ats-sterling]] for that application. Skills Bars is best for direct applications where a person reads first.',
    howToIntro: 'Fill Skills Bars in this order: summary, then the skills panel, then projects, experience, education and certifications. Put two or three finished projects first — each with the business question, the tools, and a number you computed — then the skills panel backs them up. The <a href="/guides/resume-format-india">resume format guide for India</a> explains the same order and why a plain-text skills list still matters for portal uploads.',
    howToBullets: [
      'Photo: the panel holds a photo up top. Leave it out for private-sector applications unless the employer asks for one.',
      'Bars: set bar levels honestly and only for tools you have used in a real project — a bar is a claim a recruiter can test in an interview.',
      'One page: one A4 page fits most analysts; let a longer history flow to page two rather than shrinking the text.',
    ],
    writeGuideHeading: 'How to write a Skills Bars data analyst resume',
    writeGuide: [
      'Start each project with the business question, not the tool: “Why were customers churning in the first 90 days?” Then the tools — SQL to pull the data, Python to model it, Power BI to show it — and the number you computed. A project that ends in a decision beats a project that ends in a dashboard.',
      'Order the skills panel the way analysts actually work: Excel, then SQL, then Python, then Power BI or Tableau. That order matches how most Indian hiring teams read a data resume, and it keeps the panel from looking like a random tool list.',
      'Use numbers you can defend: report preparation time cut from hours to minutes, a pricing gap worth a stated amount, a dashboard adopted by a stated number of teams. If you cannot explain how the number was calculated, leave it out.',
      'For freshers, the projects section is the resume: a Kaggle write-up, a dashboard you built, or a data pipeline you own, each with a link. Two finished projects with links and numbers carry more weight than a long list of courses.',
    ],
    faqs: [
      { q: 'Is Skills Bars good for a data analyst resume?', a: 'Yes — it is built for data analysts, BI analysts and data scientists whose tools need to be seen fast. The panel shows SQL, Python, Excel, Power BI and Tableau at a glance, and the projects below prove you have used them. For freshers, the panel plus two strong projects is often the whole case.' },
      { q: 'Do skill bars hurt ATS parsing?', a: 'Bars are a visual summary for a human reader, and hiring guides warn that graphics can confuse text extraction. Keep a plain-text skills list in the body of the resume as well, and for strict portal uploads use a single-column template like Sterling ATS instead. The bars show relative strength; the text list is what a parser reads.' },
      { q: 'Is Skills Bars one page?', a: 'Yes, it is tuned for one A4 page. A longer history flows to a second page — do not shrink the text or drop a real project to force one page.' },
      { q: 'What should a data analyst fresher put first on Skills Bars?', a: 'Projects first: two or three finished projects with the business question, the tools (Excel, SQL, Python, Power BI or Tableau) and a number you computed. Then the skills panel, then education with CGPA. That order puts evidence before tenure, which is the whole point of this template.' },
    ],
  },
  {
    id: 'corp-boardroom',
    title: 'Accountant Resume Template — Boardroom Grid | ResumeMakery',
    description: 'Boardroom Grid is a free accountant resume template with a label rail and formal structure. Free, one A4 page, clean PDF, no watermark.',
    h1: 'Boardroom Grid: an accountant resume that reads like a ledger',
    quickAnswer: 'Boardroom Grid is a free accountant resume template for finance professionals who need formal structure. Section labels sit in a left rail, content on the right, photo in the header. It is free, one A4 page, and downloads as a clean PDF with no watermark.',
    lead: 'Boardroom Grid is the corporate answer to a messy resume: section labels in a left rail, content on the right, photo in the header. A finance head scanning it finds the section they want without reading the whole page — instant section finding, formal by default.',
    differentIntro: 'The Corporate layout works like a ledger: every section is labelled in the rail, so the reader never hunts. Month-end close, GST and TDS, reconciliations, audit support — each has its labelled row, and the content beside it stays plain and scannable. Nothing on the page is decorative; the formality is the point.',
    strengthNotes: [
      'Label-aligned sections mean a reviewer can jump straight to the part they care about — close, compliance or reporting — without scanning the whole page.',
      'The formal structure suits audit committees, finance heads and conservative employers who expect a traditional, unflashy resume.',
      'The label rail keeps section boundaries obvious even on a dense page, so a long history stays legible instead of turning into a wall of text.',
    ],
    whoUse: [
      'Boardroom Grid is for accountants, financial analysts, audit associates, tax consultants and FP&A analysts — and for HR and operations professionals whose resumes need the same formal shape. It fits B.Com and CA Inter candidates as well as experienced accountants, because the rail organises any length of history the same way.',
      'It is strongest where accuracy and compliance are the job: monthly close, statutory reporting, GST and TDS filings, reconciliations, audit support. The template looks like the work it describes.',
    ],
    whoNotUse: 'If you are applying through a hospital or government portal with strict upload rules, a single-column design is safer — [[ats-sterling]] is the plainest file for that route. Boardroom Grid is a two-column rail layout, so it is best for direct applications to finance teams, firms and recruiters where a person reads first.',
    howToIntro: 'Fill Boardroom Grid in this order: summary, then experience with the newest role first, then skills, education, certifications and languages. Use the rail labels exactly as the template names them — Experience, Skills, Education — so the reader’s eye and the section order always agree. The <a href="/guides/resume-format-india">resume format guide for India</a> covers the same section order and the one-page versus two-page call for longer careers.',
    howToBullets: [
      'Photo: the header holds a framed photo. Leave it out for private-sector applications unless the employer asks for one.',
      'Numbers: every finance bullet should carry a number you can defend — close days saved, amounts recovered, accounts reconciled.',
      'One page: one A4 page fits most accountants; let a long history flow to page two rather than shrinking the text.',
    ],
    writeGuideHeading: 'How to write a Boardroom Grid accountant resume',
    writeGuide: [
      'Lead with the monthly close: what you own, how big the business is, and how fast you finish it. “Own the monthly close for a ₹60Cr business, finishing three days before deadline” tells a finance head more than a list of duties.',
      'Use India-specific evidence where it applies: GST and TDS returns filed on time, Tally Prime and SAP as daily tools, reconciliations with zero open items at year end, duplicate vendor invoices caught during internal review. These are the details that separate an Indian accountant resume from a generic one.',
      'Keep every number checkable. A recovered amount, a reporting turnaround, a count of entities or accounts — all of it should survive a question in the interview. If a figure is approximate, say so in the interview, not on the page.',
      'For freshers, lead with education — B.Com, CA Inter, relevant certifications — then a modelling or research project, then skills. The rail keeps the page looking organised even when the experience section is short.',
    ],
    faqs: [
      { q: 'Is Boardroom Grid good for an accountant resume?', a: 'Yes — it is built for accountants, financial analysts, audit associates and FP&A analysts. The label rail organises close, compliance, reporting and audit work so a finance head can find each part fast, and the formal structure suits conservative employers.' },
      { q: 'What should an accountant put first on Boardroom Grid?', a: 'The monthly close and compliance work: what you own, the size of the business, and how reliably you finish. Then GST and TDS filings, reconciliations, and any audit support. Lead with responsibility and scale, not with a list of software names.' },
      { q: 'Is Boardroom Grid one page?', a: 'Yes, it is tuned for one A4 page. A longer career flows to a second page — do not shrink the text or delete a real result to force one page.' },
      { q: 'Do I need a photo on Boardroom Grid?', a: 'No. The photo sits in the header and the page reads perfectly without it. For most private-sector finance roles in India, leave the photo out unless the employer asks for one.' },
    ],
  },
  {
    id: 'sales-panelband',
    title: 'Sales Resume Template — Photo Panel CV | ResumeMakery',
    description: 'Photo Panel CV is a free sales resume template with a numbers rail for quota and reach. Free, one A4 page, clean PDF, no watermark.',
    h1: 'Photo Panel CV: a sales resume led by quota and reach',
    quickAnswer: 'Photo Panel CV is a free sales resume template for sales and marketing professionals who sell on numbers. An espresso band holds a round photo, then a beige rail carries quota, territory and tools. It is free, one A4 page, and downloads as a clean PDF with no watermark.',
    lead: 'Photo Panel CV is built for the first thing a sales hiring manager looks for: the number. The espresso band gives the page a confident header with a round photo, and the beige rail underneath keeps quota, territory and tools where the eye keeps returning.',
    differentIntro: 'The Panel Band layout separates identity from evidence. The dark band at the top says who you are; the pale rail below carries the facts that matter in sales — quota attainment, revenue closed, accounts won, CRM named — and the main column tells the story behind them. Photo-forward, but not flashy.',
    strengthNotes: [
      'The photo leads the page without overwhelming it: a round frame in the band, then the content takes over.',
      'The rail keeps quota and reach in view for the whole read, so the numbers never get buried under job descriptions.',
      'The confident header suits client-facing roles — the page reads like someone who is comfortable being the face of a deal.',
    ],
    whoUse: [
      'Photo Panel CV is for sales executives, business development managers, account managers and inside sales specialists — and for marketers whose work is measured in pipeline and revenue. It fits anyone whose hiring screen starts with “what did you close?” rather than “what do you know?”',
      'It is strongest for experienced sellers with a quota history: the rail turns three or four years of attainment into a single glance, and the main column gives each big deal or territory its own short story.',
    ],
    whoNotUse: 'If you are applying through a strict portal, a single-column design is safer — [[ats-sterling]] is the plainest file for that route. Photo Panel CV is a two-column layout with a photo band, so it is best for direct applications: emailed to a hiring manager, shared after an introduction, or handed over where a person reads first.',
    howToIntro: 'Fill Photo Panel CV in this order: summary, then the numbers rail, then experience with the newest role first, then skills, education and certifications. Put the quota figure on every role — attainment percentage, revenue closed, accounts won — and name the CRM you used. The <a href="/guides/resume-format-india">resume format guide for India</a> covers the same section order and how to keep bullets short enough to scan.',
    howToBullets: [
      'Photo: the band holds a round photo front and centre. Use a professional headshot; leave it out only if the employer asks for no photo.',
      'Numbers: every sales bullet needs a number — quota, revenue, accounts, cycle time — and every number must be true and explainable.',
      'One page: one A4 page fits most sellers; let a long territory history flow to page two rather than shrinking the text.',
    ],
    writeGuideHeading: 'How to write a Photo Panel CV sales resume',
    writeGuide: [
      'Write the summary as a quota statement, not a personality statement: “B2B sales professional, five years, closed ₹2.4Cr last year at 118% of quota.” The reader should know your level before they read your first role.',
      'Turn each role into two or three number-led bullets: revenue closed and quota percentage first, then how — pipeline built, territory opened, accounts renewed. “Built a 140-account pipeline in a new territory within two quarters” is a story and a number at once.',
      'Name the tools a sales team actually checks: the CRM (HubSpot or Salesforce), the territory, the sales cycle length, the renewal rate. A tool named without a result is a claim; a tool tied to a number is evidence.',
      'For freshers and career switchers, lead with the closest evidence: a college campaign, an internship with a target, freelance sales, or a project with measurable reach. The rail can carry targets and tools even when the experience section is short — but never invent a quota you did not hold.',
    ],
    faqs: [
      { q: 'Is Photo Panel CV good for a sales resume?', a: 'Yes — it is built for sales executives, business development managers and account managers. The rail keeps quota, territory and tools visible while the main column tells the story behind the numbers, which is exactly how sales hiring managers read a resume.' },
      { q: 'What do recruiters look for first on a sales resume?', a: 'Quota attainment, revenue closed, accounts won and the CRM you used — in that order. Put the attainment percentage on every role, name the territory, and keep every number true and explainable in an interview.' },
      { q: 'Is Photo Panel CV one page?', a: 'Yes, it is tuned for one A4 page. A longer sales history flows to a second page — do not shrink the text or drop a real deal to force one page.' },
      { q: 'Do I need a photo on Photo Panel CV?', a: 'The design is photo-forward: the round photo in the espresso band is part of the layout. Use a professional headshot. If an employer asks for no photo, the page still works — the rail and the numbers carry it.' },
    ],
  },
  {
    id: 'care-sidebar',
    title: 'Nurse Resume Template — Petrol Sidebar | ResumeMakery',
    description: 'Petrol Sidebar is a free nurse resume template with licences and units in the rail. Free, one A4 page, clean PDF download, no watermark.',
    h1: 'Petrol Sidebar: a nurse resume where licences never get lost',
    quickAnswer: 'Petrol Sidebar is a free nurse resume template for nurses and healthcare professionals. A deep teal rail holds licences, units and photo while clinical detail runs in the main column. It is free, one A4 page, and downloads as a clean PDF with no watermark.',
    lead: 'Petrol Sidebar is built for the first thing a nursing recruiter checks: are you licensed, and where have you worked? The deep teal rail keeps registrations, units and photo in view for the whole read, while the main column carries the clinical detail — one page, dense but kind.',
    differentIntro: 'The Sidebar layout works differently in healthcare than in tech. Here the rail is not a stack list — it is a credentials list: state nursing council registration, units worked, certifications like BLS and ACLS, and the photo. A recruiter verifying a nurse does not want to hunt for those facts; the rail puts them where they cannot be missed.',
    strengthNotes: [
      'Because licences and units sit in the rail, they are visible from the top of the page — a recruiter checking eligibility never has to search the document.',
      'The deep teal colour reads calm and trustworthy, which matters for a profession where the resume is also a first impression of bedside manner.',
      'The page is dense by design — a full clinical history on one page — but the rail/main-column split keeps it readable instead of crowded.',
    ],
    whoUse: [
      'Petrol Sidebar is for staff nurses, pharmacists, lab technicians, hospital administrators, physiotherapists and clinical research associates — anyone in healthcare whose hiring screen starts with registration and units. It fits GNM and B.Sc Nursing graduates as well as experienced ICU, ER and OT nurses, because the rail organises any length of clinical history the same way.',
      'It is strongest for nurses applying directly to hospitals and recruiters in India: registration number, council, units worked and patient ratio are the facts that decide whether the rest of the resume gets read.',
    ],
    whoNotUse: 'If you are applying through a hospital portal that uploads your resume into a tracking system, a single-column design is safer — [[ats-sterling]] is the plainest file for that route, and Clinical ATS is the healthcare single-column option. Petrol Sidebar is a two-column layout, so it is best for direct applications where a person reads first.',
    howToIntro: 'Fill Petrol Sidebar in this order: summary, then experience with the newest role first, then the rail — licences, units, skills, certifications and languages — then education. Put your registration and council first in the rail, then the units you have worked, then BLS/ACLS and other certifications. The <a href="/guides/resume-format-india">resume format guide for India</a> covers the same section order and the one-page versus two-page call.',
    howToBullets: [
      'Photo: the rail holds a photo frame. Use a professional headshot for hospital applications; leave it out only if the employer asks for no photo.',
      'Registration: state your nursing council registration exactly as it appears on your certificate — it is the first fact a recruiter verifies.',
      'One page: one A4 page fits most nurses; let a long clinical history flow to page two rather than shrinking the text.',
    ],
    writeGuideHeading: 'How to write a Petrol Sidebar nurse resume',
    writeGuide: [
      'Lead with registration and units, not with adjectives. “Registered nurse, five years, 300-bed multispecialty hospital, ICU” tells a recruiter more in one line than a paragraph about being caring and dedicated.',
      'Use the India specifics that hiring teams check: GNM or B.Sc Nursing, state nursing council registration, NABH audit experience, EMR documentation. For Gulf applications, add DHA, DOH or MOH eligibility and DataFlow verification where they apply — but only if they are real and current.',
      'Write clinical bullets as caseload and outcome: patients per shift, medication error record, training delivered, discharge planning that shortened stays. “Managed a daily caseload of 18+ ICU patients with zero medication errors over three years” is a claim a reference can confirm.',
      'For freshers, lead with education and clinical postings: the units you rotated through, the procedures you assisted with, and your BLS/ACLS certification. A short history that names real units beats a long one that names none.',
    ],
    faqs: [
      { q: 'Is Petrol Sidebar good for a nurse resume?', a: 'Yes — it is built for nurses and healthcare professionals. The rail keeps licences, units and certifications visible while the main column carries clinical detail, which matches how nursing recruiters actually read a resume: registration first, then where you have worked.' },
      { q: 'How is Petrol Sidebar different from Navy Sidebar?', a: 'They share the Sidebar layout — a rail on the left, story on the right — but the rail holds different things. Petrol Sidebar’s rail holds licences, units and a photo for healthcare roles. [[it-sidebar]] (Navy Sidebar) is the IT version: its rail holds a developer stack, links and photo. Same mechanism, different reader.' },
      { q: 'What do nursing recruiters check first on Petrol Sidebar?', a: 'Council registration, the units you have worked (ICU, ER, OT), and patient ratio or caseload. Put registration first in the rail, then units, then BLS/ACLS and other certifications — those three facts decide whether the rest gets read.' },
      { q: 'Is Petrol Sidebar one page?', a: 'Yes, it is tuned for one A4 page, dense but kind. A longer clinical history flows to a second page — do not shrink the text or drop a real unit to force one page.' },
    ],
  },
  {
    id: 'edu-chalk',
    title: 'Teacher Resume Template — Chalk Tint | ResumeMakery',
    description: 'Chalk Tint is a free teacher resume template with subjects as a grid. Free, one A4 page, clean PDF download, no watermark.',
    h1: 'Chalk Tint: a teacher resume with subjects front and centre',
    quickAnswer: 'Chalk Tint is a free teacher resume template for school teachers and educators. A chalkboard-green wash, centred name and boxed subjects put what you teach first. It is free, one A4 page, and downloads as a clean PDF with no watermark.',
    lead: 'Chalk Tint is the template for a teacher whose first question is always the same: what do you teach, and to whom? The chalkboard-green wash and centred name give the page a classroom warmth, and the boxed subjects grid answers that question before the reader reaches the experience list.',
    differentIntro: 'The Tint Sheet layout turns the whole page into a calm, low-glare field: one tracked name, boxed subjects in a grid, framed photo. Nothing competes with the content — the subjects grid is the design. A principal scanning a stack of teacher resumes can see at a glance whether you teach their subject and level.',
    strengthNotes: [
      'The boxed subjects grid makes your teaching subjects scannable in seconds — the fact a school hires on, placed where it cannot be missed.',
      'The chalkboard-green wash is distinctive without being loud: the page stands out in a stack but still reads as a serious professional document.',
      'The soft print and sharp reading hold up on any printer, so the resume looks the same handed over at a school office as it does on screen.',
    ],
    whoUse: [
      'Chalk Tint is for school teachers, academic coordinators, corporate trainers and instructional designers — anyone whose hiring screen starts with subject and level. It fits B.Ed and CTET-qualified teachers, subject teachers with board results, and educators moving into coordination or training roles.',
      'It is strongest for school teaching applications in India: the subjects grid, board results and classes taught are the evidence a principal checks first, and the template puts all three near the top.',
    ],
    whoNotUse: 'If you are applying through a strict portal, a single-column design is safer — [[ats-sterling]] is the plainest file for that route. Chalk Tint is a tinted two-column layout, so it is best for direct applications to schools, trusts and training institutes where a person reads first.',
    howToIntro: 'Fill Chalk Tint in this order: summary, then experience with the newest role first, then the subjects grid and skills, then education, certifications and languages. Put the subjects you teach and the classes you handle in the grid, and your B.Ed, CTET and board results in education. The <a href="/guides/resume-format-india">resume format guide for India</a> covers the same section order and how to keep bullets short enough to scan.',
    howToBullets: [
      'Photo: the page holds a framed photo. Use a professional headshot for school applications; leave it out only if the employer asks for no photo.',
      'Results: every teaching role should carry a result — pass rate, class average improvement, or a question bank or programme you built.',
      'One page: one A4 page fits most teachers; let a long teaching history flow to page two rather than shrinking the text.',
    ],
    writeGuideHeading: 'How to write a Chalk Tint teacher resume',
    writeGuide: [
      'Lead with subject and level: “Science teacher, Classes 9–10, four years, 92% board-exam pass rate.” The subjects grid backs it up, and the experience bullets prove it — a principal should know in ten seconds whether you fit their vacancy.',
      'Use the India specifics that schools check: B.Ed, CTET qualification, classes taught, board results, and any curriculum or question bank you built. “Built a 1,200-question assessment bank adopted by four partner schools” is the kind of evidence that survives an interview question.',
      'Write teaching bullets as outcomes, not duties. “Moved 28 struggling students above grade level in one term through a remedial programme” says more than “responsible for teaching science.” Add the class size and the result wherever both are true.',
      'For freshers, lead with education — degree, B.Ed, CTET — then teaching practice, tutoring, and any classroom or content work. A short history with real classes taught beats a long one with only course names.',
    ],
    faqs: [
      { q: 'Is Chalk Tint good for a teacher resume?', a: 'Yes — it is built for school teachers and educators. The boxed subjects grid shows what you teach at a glance, and the page has room for board results, classes taught and curriculum work, which are the facts a principal checks first.' },
      { q: 'What should a teacher put first on Chalk Tint?', a: 'Subjects and level: what you teach and which classes you handle, in the subjects grid. Then B.Ed and CTET in education, and board results or class-average improvements in the experience bullets. A principal hiring for Class 10 science should see the match in ten seconds.' },
      { q: 'Is Chalk Tint one page?', a: 'Yes, it is tuned for one A4 page. A longer teaching history flows to a second page — do not shrink the text or drop a real result to force one page.' },
      { q: 'Do I need a photo on Chalk Tint?', a: 'The page holds a framed photo and suits school applications, where a photo is commonly expected. Use a professional headshot. If an employer asks for no photo, the page still works — the subjects grid and results carry it.' },
    ],
  },
  {
    id: 'creative-spine',
    title: 'Graphic Designer Resume Template | ResumeMakery',
    description: 'Copper Spine is a free graphic designer resume template with a name rail and portfolio-first layout. Free, one A4 page, clean PDF.',
    h1: 'Copper Spine: a graphic designer resume that leads with the work',
    quickAnswer: 'Copper Spine is a free graphic designer resume template for designers who want to stand out without shouting. A midnight gradient rail carries your name, with copper hairlines in a calm body. It is free, one A4 page, and downloads as a clean PDF with no watermark.',
    lead: 'Copper Spine is the designer template that trusts restraint: a midnight gradient rail carrying your name, copper hairlines in the body, centred headings and a calm layout. It stands out in a stack because of what it does not do — no clutter, no competing colours, no decoration fighting the work.',
    differentIntro: 'The Gradient Spine layout puts your identity on the edge of the page — literally. The rail holds the name so it reads from the side, the body stays centred and quiet, and one copper accent does all the visual work. The portfolio link, not the decoration, is what a design hiring manager is meant to notice.',
    strengthNotes: [
      'The rail holds your identity, so your name is visible even in a stack of resumes — the page is recognisable before it is read.',
      'Centred headings and a calm body keep the focus on the work: roles, projects and the portfolio link, not the layout itself.',
      'One deliberate accent means the page stands out without looking loud — the right register for a designer applying to a serious team.',
    ],
    whoUse: [
      'Copper Spine is for graphic designers, UI/UX and product designers, visual and motion designers — anyone whose hiring screen starts with the portfolio. It fits agency designers, in-house brand designers and freelancers moving in-house, because the rail scales from a short history to a long one without changing character.',
      'It is strongest where the portfolio link is the real resume: the template keeps the link visible and the layout quiet, so the work — not the formatting — does the convincing.',
    ],
    whoNotUse: 'If you are applying through a strict portal, a single-column design is safer — [[ats-sterling]] is the plainest file for that route. Copper Spine is a gradient-rail layout, so it is best for direct applications to design teams, studios and agencies where a person reads first and clicks the portfolio.',
    howToIntro: 'Fill Copper Spine in this order: summary, then experience with the newest role first, then projects with links, then skills and tools, then education and certifications. Put the portfolio link in the rail and on the first project — it is the most important line on the page. The <a href="/guides/resume-format-india">resume format guide for India</a> covers the same section order and why a plain-text skills list still matters for portal uploads.',
    howToBullets: [
      'Photo: the page holds a framed photo. Leave it out for most design applications unless the employer asks for one.',
      'Portfolio: test every link before you apply — a dead portfolio link on a designer resume ends the read.',
      'One page: one A4 page fits most designers; let a long project history flow to page two rather than shrinking the text.',
    ],
    writeGuideHeading: 'How to write a Copper Spine graphic designer resume',
    writeGuide: [
      'Lead with the portfolio, not the job titles. Put the link where the reader cannot miss it, and make sure the first three pieces in it are your best work — a hiring manager decides in seconds whether to keep looking.',
      'Write project bullets as before and after: what the brief was, what you made, and what changed. “Redesigned checkout after 14 usability sessions and lifted completion from 61% to 79%” is a design result, not a decoration claim.',
      'Name the tools honestly — Figma, Illustrator, Photoshop, After Effects — and tie each to work, not to a list. A tool named beside a shipped project is evidence; a tool named alone is a claim.',
      'For freshers, the portfolio is the resume: three finished pieces with a short note on each — the brief, your role, the result. Client work, college work and self-initiated work all count if the piece is real and the note is honest.',
    ],
    faqs: [
      { q: 'Is Copper Spine good for a graphic designer resume?', a: 'Yes — it is built for graphic designers, UI/UX and product designers. The gradient rail carries your name, the body stays calm, and the layout keeps the portfolio link visible, which is the first thing a design hiring manager checks.' },
      { q: 'What matters most on a Copper Spine designer resume?', a: 'The portfolio link. Put it in the rail and on the first project, test it before every application, and make sure the first three pieces are your strongest. The layout is quiet on purpose — the work does the convincing.' },
      { q: 'Is Copper Spine one page?', a: 'Yes, it is tuned for one A4 page. A longer project history flows to a second page — do not shrink the text or drop a real project to force one page.' },
      { q: 'Do I need a photo on Copper Spine?', a: 'No. The page holds a framed photo but works without one, and for most design roles the portfolio matters far more than a photo. Leave it out unless the employer asks for one.' },
    ],
  },
  {
    id: 'lead-serif',
    title: 'Executive Resume Template — Executive Serif | ResumeMakery',
    description: 'Executive Serif is a free executive resume template, boardroom formal with double rules. Free, one A4 page, clean PDF, no watermark.',
    h1: 'Executive Serif: the boardroom-formal resume for senior leaders',
    quickAnswer: 'Executive Serif is a free executive resume template for senior leaders — directors, CXOs and general managers. A centred serif name over double rules gives it boardroom formality. It is free, one A4 page, and downloads as a clean PDF with no watermark.',
    lead: 'Executive Serif is the template for a career that should read as authority, not effort. A centred serif name with a photo frame over double rules — boardroom formal, loved by senior reviewers, with nothing on the page to apologise for.',
    differentIntro: 'The Classic layout at its most formal: centred serif name, double rules, generous spacing, and a structure that lets scope and results speak without decoration. There is no rail competing for attention and no colour doing the talking — the seniority is in the wording, and the layout simply refuses to get in its way.',
    strengthNotes: [
      'The centred serif name and double rules read authoritative on first sight — the page looks like it belongs in a board pack.',
      'Senior reviewers trust this shape because it is familiar: nothing to decode, nothing to hunt for, just scope, mandates and results in order.',
      'The restraint is deliberate. A senior CV that tries to look modern usually looks junior; this one does not try.',
    ],
    whoUse: [
      'Executive Serif is for directors, CXOs, general managers and senior operations, finance, sales and HR leaders — anyone whose hiring screen starts with scope: P&L owned, teams led, mandates held, boards served. It fits leaders with fifteen or twenty years of history, because the classic structure organises a long record without looking crowded.',
      'It is strongest for board, investor and senior-hiring audiences, where a formal, unhurried page signals the same judgement the role requires.',
    ],
    whoNotUse: 'If you are early in your career, this template will work against you — its formality reads as seniority, and a short history looks thinner in this frame. Use [[fresher-portrait]] for a first role or [[it-sidebar]] for a mid-career specialist role. Executive Serif is for leaders with real scope to show.',
    howToIntro: 'Fill Executive Serif in this order: summary, then experience with the newest role first, then board roles and mandates, then education and certifications. Put scope on the first page — P&L, team size, geography, mandates — and let the detail follow. The <a href="/guides/resume-format-india">resume format guide for India</a> covers the same section order, and the summary-examples guide helps with the two-line leadership summary.',
    howToBullets: [
      'Photo: the centred photo frame over double rules suits senior applications. Use a professional headshot; leave it out only if the employer asks for no photo.',
      'Scope first: page one must carry the summary, the scope and the headline results — a senior reader should not have to turn the page to know your level.',
      'Two pages: a senior career may honestly need two pages. Keep page one complete on its own; page two holds the supporting history.',
    ],
    writeGuideHeading: 'How to write an Executive Serif executive resume',
    writeGuide: [
      'Write the summary as scope, not adjectives: “Operations leader, 18 years, P&L of ₹120Cr, teams of 200+ across three cities.” The reader should know your level before they read your first role.',
      'Turn each role into mandates and results: what you owned, what changed, and by how much. “Grew the business from ₹40Cr to ₹120Cr in four years while holding attrition under 8%” is a leadership result; “responsible for operations” is a job description.',
      'Keep the board and mandate detail factual and checkable: board seats, committee roles, P&L figures, team sizes, geographies. Every number on a senior resume gets verified — directly or by reference — so nothing approximate should appear as exact.',
      'For senior leaders, the second page is legitimate: earlier roles, education, fellowships and board work belong there. But page one must stand alone — if a reader stops after page one, they should already know your level and your last three results.',
    ],
    faqs: [
      { q: 'Is Executive Serif good for an executive resume?', a: 'Yes — it is built for directors, CXOs and general managers. The centred serif name over double rules is boardroom formal, and the structure keeps scope, mandates and results in the order senior reviewers expect. It is the formal resume template in the collection.' },
      { q: 'How long should an Executive Serif resume be?', a: 'One page for the summary, scope and headline results — and a second page is normal for a senior career. Do not force twenty years onto one page; keep page one complete on its own and let page two hold the supporting history.' },
      { q: 'Is Executive Serif one page?', a: 'It is tuned for one A4 page, and a longer senior career honestly flows to a second page. The template supports that without losing the design — do not shrink the text or delete a real mandate to force one page.' },
      { q: 'What should an executive put first on Executive Serif?', a: 'Scope: P&L owned, team size, geography and mandates, in the summary and the first role. Then the headline results. A senior reader should know your level in the first ten seconds, before any detail.' },
    ],
  },
  {
    id: 'fresher-portrait',
    title: 'Fresher Resume Template — Graduate Portrait | ResumeMakery',
    description: 'Graduate Portrait is a free fresher resume template with internships up front. Free, one A4 page, clean PDF download, no watermark.',
    h1: 'Graduate Portrait: a fresher resume that leads with what you have done',
    quickAnswer: 'Graduate Portrait is a free fresher resume template for graduates and first-job seekers. A photo header, tracked name, and education and internships in the side column put your evidence first. It is free, one A4 page, and downloads as a clean PDF with no watermark.',
    lead: 'Graduate Portrait is built for the fresher problem: no work history yet, but real evidence already. The photo header and tracked name give the page confidence, and the side column puts education and internships where a recruiter looks first — internships up front, clean two-column balance.',
    differentIntro: 'The Portrait layout solves the empty-experience problem by changing what leads. Instead of a blank work-history section, the side column carries education, internships, projects and skills, while the main column tells the short story so far. A graduate with two internships and three projects looks complete on this page — because they are.',
    strengthNotes: [
      'The photo header puts your name and face where they belong, and the tracked name gives a first-job resume a professional presence.',
      'Internships sit up front in the side column, so the strongest evidence a fresher has is never buried under an empty experience section.',
      'The clean two-column balance keeps the page organised even with a short history — nothing looks missing, because nothing is.',
    ],
    whoUse: [
      'Graduate Portrait is for fresh graduates and first-job seekers — B.Tech, B.Com, MBA, diploma and 12th-pass freshers — across IT, sales, education and HR. It fits anyone whose evidence is education, projects and internships rather than employment, and it works for career switchers with a short relevant history too.',
      'It is strongest for campus and entry-level applications in India: education with CGPA and Class XII marks, internships, projects and certifications are the facts those recruiters check, and the template puts all of them on page one.',
    ],
    whoNotUse: 'If you have three or more years of work history, a template built for experienced professionals will serve you better — [[it-sidebar]] for engineers, [[lead-serif]] for senior roles, or [[ats-sterling]] for portal applications. Graduate Portrait is for a first role; a long history looks cramped in its frame.',
    howToIntro: 'Fill Graduate Portrait in this order: name and contact, a two-line summary naming the role you want, then education, projects, internships, skills and certifications. Put education with CGPA and Class XII marks near the top, and give every project a link and a result. The <a href="/guides/resume-format-india">resume format guide for India</a> and the <a href="/guides/fresher-resume-guide">fresher resume guide</a> explain the same order with examples by degree.',
    howToBullets: [
      'Photo: the photo header is part of the design. Use a professional headshot; leave it out only if the employer asks for no photo.',
      'Evidence first: lead with what you have — projects, internships, certifications — and do not invent employment to fill space.',
      'One page: one A4 page is the right length for a fresher. Do not add filler to reach a second page.',
    ],
    writeGuideHeading: 'How to write a Graduate Portrait fresher resume',
    writeGuide: [
      'Start with a two-line summary that names the role you want and the evidence you have: “B.Tech graduate seeking a software role, with two deployed projects in React and a three-month internship.” The summary tells the recruiter what to look for in the rest of the page.',
      'Use the fresher section order: education with CGPA and Class XII/X marks, then projects, then internships, then skills and certifications. That order works for B.Tech, B.Com, MBA, diploma and 12th-pass freshers — only the evidence changes.',
      'Write every project as goal, action and outcome: what you built, what tools you used, and what happened. “Built a campus event app in React used by 400 students” is evidence; “did a project on React” is a course name.',
      'Keep the page honest and complete: no invented employment, no inflated skills, no fake numbers. A fresher resume with two real projects and clear marks earns more trust than one padded with claims that collapse in the first interview question.',
    ],
    faqs: [
      { q: 'Is Graduate Portrait good for a fresher resume?', a: 'Yes — it is built for graduates and first-job seekers. Education and internships sit in the side column up front, so a recruiter sees your evidence first instead of an empty experience section. It fits B.Tech, B.Com, MBA, diploma and 12th-pass freshers.' },
      { q: 'What is the best resume format for freshers in India?', a: 'One page, single column in spirit: contact details, a two-line summary, education with CGPA and Class XII marks, projects, internships, skills and certifications — in that order. Graduate Portrait follows that order with education and internships in the side column, and downloads as a clean PDF with no watermark.' },
      { q: 'Is Graduate Portrait one page?', a: 'Yes, it is tuned for one A4 page, which is the right length for a fresher. Do not add filler to reach a second page, and do not shrink the text to squeeze in more.' },
      { q: 'Do I need a photo on Graduate Portrait?', a: 'The design has a photo header, so a professional headshot suits it — campus drives and Indian employers often expect one on a fresher resume. If an employer asks for no photo, the page still works; the education and internships carry it.' },
    ],
  },
];
