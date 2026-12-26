#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { build } from 'esbuild';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Hub template index — same data as SeoLanding.tsx (src/lib/templateHub.ts).
// Bundled here so the crawler-visible static hub contains the same 50 cards
// (all 50 live links, no dead links).
const hubTmp = path.resolve('tests/.tmp');
fs.mkdirSync(hubTmp, { recursive: true });
const hubEntry = path.join(hubTmp, 'hub-entry.ts');
const hubBundle = path.join(hubTmp, 'hub-bundle.mjs');
fs.writeFileSync(hubEntry, `export { hubIndexHtml } from '../../src/lib/templateHub';\n`);
await build({ entryPoints: [hubEntry], bundle: true, format: 'esm', platform: 'node', outfile: hubBundle, logLevel: 'error' });
const { hubIndexHtml } = await import(pathToFileURL(hubBundle).href);
const hubHtml = hubIndexHtml();

const dist = path.resolve('dist');
const rootFile = path.join(dist, 'index.html');
const ORIGIN = 'https://www.resumemakery.com';
const WEBSITE_ID = `${ORIGIN}/#website`;
const ORG_ID = `${ORIGIN}/#organization`;

const pages = {
  '/resume-builder': { byline: 'By Shivam Srivastav, Founder, ResumeMakery · Published 7 Oct 2026 · Last updated 27 Dec 2026',
    title: 'Free ATS Resume Builder for India | ResumeMakery',
    description: 'Create an ATS-friendly resume free with 50 templates, live preview, existing-resume import and clean PDF downloads with no watermark.',
    kicker: 'FREE ATS RESUME BUILDER FOR INDIA',
    h1: 'Build an ATS-friendly resume without paywalls',
    intro: 'Create a professional resume from scratch or import your existing one. Use 50 templates, a live A4 preview, ATS job matching and clean PDF export without a watermark.',
    answer: 'ResumeMakery is a free online resume builder for students, freshers and professionals. You can create or import a resume, edit structured sections, compare it with a real job description, switch among 50 templates and download a clean PDF without a watermark.',
    sections: [
      ['Start fast', 'Seven guided sections keep the form focused while the live preview updates beside you. Add contact details, education, experience, projects, skills and supporting sections without formatting the document manually.'],
      ['Stay ATS-readable', 'Use clean resume structure and compare the finished resume with the exact job description you plan to apply for. ResumeMakery highlights important terms that are present or missing without claiming to guarantee an interview.'],
      ['Download cleanly', 'Export a professional PDF without ResumeMakery branding or a watermark on the resume. Reuse the same content across templates and tailor multiple resume versions for different roles.'],
    ],
    steps: ['Start with a blank resume or import an existing PDF, DOCX, TXT file or resume photo.', 'Review each section, improve measurable bullets, keep claims truthful and choose a template appropriate for the role.', 'Compare the resume with the target job description, fix relevant gaps and download the final PDF.'],
    faqs: [
      ['Is ResumeMakery really free?', 'Yes. Resume creation, all 50 templates, ATS job-description matching and PDF downloads are free in the current product. There is no paid plan or watermark.'],
      ['Can I import my old resume?', 'Yes. PDF, DOCX, TXT and image or photo import are supported, including OCR for scanned text. Always review imported names, dates and section boundaries before applying.'],
      ['Is ResumeMakery useful for Indian freshers?', 'Yes. Freshers can emphasize education, projects, internships, certifications and skills, and compare each resume version against a real job description before applying.'],
      ['Does it work on mobile?', 'Yes. The editor and download flow include mobile-specific handling, although a larger screen can be more convenient for detailed resume editing.'],
    ],
  },
  '/ats-resume-checker': { byline: 'By Shivam Srivastav, Founder, ResumeMakery · Published 7 Oct 2026 · Last updated 27 Dec 2026',
    title: 'Free ATS Resume Checker 2.0 — Job Match + Resume Score | ResumeMakery',
    description: 'Check job-description match and resume readiness separately, then get prioritized Issue → Why → Fix guidance while you edit.',
    kicker: 'FREE ATS RESUME CHECKER 2.0',
    h1: 'Get a job match score, resume readiness score and priority fixes',
    intro: 'Paste the job description you want and review two separate signals: how well your resume matches the role and how ready the resume itself is.',
    answer: 'ResumeMakery ATS 2.0 separates job-description match from resume readiness. Job Match measures covered versus missing terms from the job description. Resume Readiness checks practical resume signals such as contact details, summary quality, evidence bullets, measurable results, action verbs and readability. Problems are turned into prioritized Issue → Why → Fix guidance. The results are deterministic guidance, not an employer-specific ATS simulation or an interview guarantee.',
    sections: [
      ['Separate match from quality', 'A resume can contain many job keywords and still be weakly written. ResumeMakery keeps job-description coverage separate from structural and content readiness instead of hiding both ideas inside one opaque number.'],
      ['Show evidence, not keyword stuffing', 'If a matched skill appears only in the Skills list, ATS 2.0 can flag the lack of supporting evidence in your summary, experience or projects. Add proof only when it is true.'],
      ['Fix the highest-impact issue first', 'Problems are ordered as Fix first, Improve or Polish. The report explains why each issue matters and gives a concrete next action before you re-check the resume.'],
    ],
    steps: ['Build or import the resume you actually plan to send.', 'Paste the full responsibilities and requirements from the target job description.', 'Work through the priority fixes, keep every claim truthful and re-check as the resume changes.'],
    faqs: [
      ['What does ResumeMakery ATS 2.0 check?', 'It checks job-description keyword coverage plus resume-readiness signals such as contact completeness, summary quality, evidence bullets, measurable results, action verbs and readability. It can also identify some matched skills that appear only in the Skills list without supporting evidence elsewhere.'],
      ['Does a high ATS score guarantee an interview?', 'No. Employers use different systems, rules and human judgment. ResumeMakery reports deterministic signals from the resume and job description you provide; it does not know an employer’s private ATS configuration.'],
      ['What should I do with a missing keyword?', 'Add it only when it accurately reflects your real background. When possible, show truthful evidence in a project, summary or experience bullet instead of copying a requirement into a keyword list.'],
      ['Is the readiness score fair for freshers?', 'Fresher mode does not require formal work history when none exists. It focuses on the applicable checks and encourages real projects or achievements as evidence.'],
    ],
  },
  '/job-description-resume-match': { byline: 'By Shivam Srivastav, Founder, ResumeMakery · Published 9 Oct 2026 · Last updated 27 Dec 2026',
    title: 'Resume vs Job Description Match Checker | ResumeMakery',
    description: 'Compare your resume with a real job description, see covered and missing role terms, identify evidence gaps and re-check while editing.',
    kicker: 'RESUME VS JOB DESCRIPTION MATCH',
    h1: 'Compare your resume with a job description before you apply',
    intro: 'Use the exact job posting to see which role-specific terms are already represented in your resume, which are missing and which matched skills still need evidence.',
    answer: 'A resume-to-job-description match compares the language of your resume with the actual role you are targeting. ResumeMakery extracts relevant job terms, reports the terms already covered, highlights missing terms and separates simple keyword presence from stronger evidence in summaries, projects and experience. The goal is to tailor truthfully for one application — not to copy the job description.',
    sections: [
      ['Match the exact role', 'Two jobs with the same title can emphasize different tools, methods and responsibilities. Matching against the actual posting gives you a more relevant signal than a generic resume grade.'],
      ['Find what is genuinely missing', 'The report surfaces terms present in the posting but absent from your resume. Review them manually and add only the ones you can honestly support.'],
      ['Strengthen proof for matched skills', 'A term in a Skills list shows presence; a concise project or achievement shows evidence. ResumeMakery distinguishes these cases so you know where stronger support may help.'],
    ],
    steps: ['Open the resume version for the specific job.', 'Paste the full posting, including responsibilities and requirements.', 'Adjust truthful emphasis, improve evidence and re-check before applying.'],
    faqs: [
      ['What is a good resume-to-job-description match?', 'There is no universal percentage that guarantees success. Use the score as a directional coverage signal, then inspect the actual missing terms, evidence and resume quality before applying.'],
      ['Should I copy every keyword from the job description?', 'No. Copying unsupported skills or qualifications creates an inaccurate resume. Use employer wording only where it truthfully describes your background.'],
      ['Why can two jobs with the same title get different match scores?', 'Because each job description can prioritize different tools, responsibilities, qualifications and terminology. The comparison should reflect the specific posting.'],
      ['Can I re-check after editing?', 'Yes. In the ResumeMakery editor the match updates as the resume or pasted job description changes.'],
    ],
  },
  '/ats-keyword-checker': { byline: 'By Shivam Srivastav, Founder, ResumeMakery · Published 9 Oct 2026 · Last updated 27 Dec 2026',
    title: 'Free ATS Keyword Checker — Find Missing Resume Keywords | ResumeMakery',
    description: 'Extract relevant job-description terms, see covered and missing resume keywords, and identify matched skills that still need evidence.',
    kicker: 'FREE ATS KEYWORD CHECKER',
    h1: 'Find covered and missing resume keywords from a real job description',
    intro: 'Paste a job description to identify relevant terms, see which ones are already on your resume and review missing terms without turning the resume into a keyword-stuffed list.',
    answer: 'An ATS keyword checker looks for important job-description terms and compares them with your resume. ResumeMakery reports covered and missing terms and can also highlight matched skills that appear only in the Skills list without supporting evidence elsewhere. Missing terms are suggestions to review, not instructions to add claims you cannot support.',
    sections: [
      ['Extract role-specific terms', 'The checker looks for relevant skills, tools and multi-word terms from the job description rather than treating every common word as an important keyword.'],
      ['Review missing terms safely', 'A missing term is useful only if it reflects something you actually know or have done. ResumeMakery explicitly tells users not to invent skills, metrics or experience.'],
      ['Move from keyword to evidence', 'When a skill is present only in the Skills section, add a real example in a project or work bullet if you genuinely used it. Evidence is more credible than repetition.'],
    ],
    steps: ['Paste the responsibilities and requirements from the target job.', 'Review covered and missing terms instead of chasing only a percentage.', 'Add truthful context in projects, achievements or experience and re-check.'],
    faqs: [
      ['What counts as an ATS keyword?', 'Common examples include tools, technologies, certifications, methods, role-specific skills and some multi-word competencies explicitly present in a job description.'],
      ['Should I repeat keywords many times?', 'No. Repetition without useful evidence can make a resume harder to read. Use accurate terminology naturally where it belongs.'],
      ['Why does ResumeMakery flag a skill that is already in my Skills section?', 'It may be flagging an evidence gap, not a missing keyword. The skill can be present while still lacking a project, summary or experience example that shows where you used it.'],
      ['Does the checker upload my job description?', 'The ATS matching workflow is designed to run on-device in the current product; the pasted job description is used for the local comparison and stored per resume in browser storage for convenience.'],
    ],
  },
  '/resume-score-checker': { byline: 'By Shivam Srivastav, Founder, ResumeMakery · Published 9 Oct 2026 · Last updated 27 Dec 2026',
    title: 'Free Resume Score Checker — Resume Readiness | ResumeMakery',
    description: 'Check contact completeness, summary quality, evidence bullets, measurable results, action verbs and readability separately from job match.',
    kicker: 'FREE RESUME SCORE CHECKER',
    h1: 'Check resume readiness without confusing it with job match',
    intro: 'Review practical resume-quality signals recruiters can scan quickly: contact completeness, summary quality, evidence bullets, measurable results, action verbs and readability.',
    answer: 'ResumeMakery’s Resume Readiness score evaluates practical content and structure checks that apply to the resume itself. It is intentionally separate from the Job Match score. A resume can be well written but poorly targeted to one role, or highly keyword-matched but weakly evidenced. Seeing both signals makes the next edit clearer.',
    sections: [
      ['Check the basics recruiters need', 'A missing email, phone, city, useful summary or education entry can weaken an otherwise promising resume. Readiness checks surface these practical gaps.'],
      ['Turn duties into evidence', 'The checker looks for experience bullets, measurable outcomes and stronger action-led phrasing. The goal is clearer evidence, not exaggerated claims.'],
      ['Keep fresher scoring applicable', 'When fresher mode has no formal work history, ResumeMakery does not require the same work-experience bullet checks. Projects and achievements become more important evidence.'],
    ],
    steps: ['Open or import the resume you actually plan to use.', 'Fix failed readiness checks, starting with contact information, summary and evidence.', 'Add the target job description separately to measure Job Match for that role.'],
    faqs: [
      ['Is a resume score the same as an ATS match score?', 'No. Resume readiness measures quality and completeness signals of the resume itself. Job Match compares the resume with a specific job description. ResumeMakery shows them separately.'],
      ['Can a resume score 100 and still be wrong for a job?', 'Yes. A structurally strong resume can still be poorly targeted to a specific role. That is why a separate job-description match is useful.'],
      ['Does the score judge design taste?', 'The readiness score focuses on deterministic content and structure checks rather than pretending to know a recruiter’s personal design preference.'],
      ['Do freshers need work experience to get a useful score?', 'No. Fresher mode avoids requiring formal experience when it does not exist and instead rewards applicable evidence such as education, projects and achievements.'],
    ],
  },
  '/resume-editor': { byline: 'By Shivam Srivastav, Founder, ResumeMakery · Published 7 Oct 2026 · Last updated 27 Dec 2026',
    title: 'Edit Existing Resume Online — PDF & DOCX | ResumeMakery',
    description: 'Upload a PDF, DOCX, TXT or resume photo, extract the content into editable fields, improve it and export a clean professional PDF.',
    kicker: 'EDIT AN EXISTING RESUME ONLINE',
    h1: 'Upload your existing resume and keep editing instead of starting over',
    intro: 'Bring a PDF, DOCX, TXT file or a photo of a printed resume. ResumeMakery extracts usable content into editable fields so you can redesign, correct and export it.',
    answer: 'ResumeMakery can use an existing PDF, DOCX, TXT file or resume photo as the starting point. Imported content is placed into editable resume fields so you can correct text, reorganize sections, switch templates and export a fresh PDF instead of rebuilding everything manually.',
    sections: [
      ['Preserve your work', 'Use your current resume as the starting point instead of manually re-entering every date, company, project and qualification.'],
      ['Edit structurally', 'Imported content becomes editable resume fields rather than a flat screenshot, making it possible to update wording, section order and presentation.'],
      ['Switch presentation', 'Try a different layout while keeping the underlying resume information. Your career content stays separate from the visual template.'],
    ],
    steps: ['Choose a supported PDF, DOCX, TXT file or image or photo. Scanned text can be read with OCR.', 'Check names, dates, headings, bullet boundaries and contact information because no parser is perfect.', 'Improve the structured fields, choose a suitable template and download the updated resume as a clean PDF.'],
    faqs: [
      ['Can ResumeMakery edit a scanned resume?', 'It includes on-device OCR for photo and scanned-text extraction. OCR quality depends on image clarity, so review the extracted content carefully.'],
      ['Will resume import always be perfect?', 'No parser is perfect. Review names, dates, section boundaries, bullets and special characters after importing any resume.'],
      ['Can I change templates after import?', 'Yes. The imported information is stored as resume content, so you can test other templates without retyping everything.'],
      ['Can I export again after editing?', 'Yes. The edited resume can be downloaded as a clean PDF after you review the final layout.'],
    ],
  },
  '/resume-templates': {
    title: '50 Free ATS-Friendly Resume Templates | ResumeMakery',
    description: 'Browse 50 unlocked professional and fresher resume templates. Switch layouts without retyping and download clean PDFs with no watermark.',
    kicker: 'FREE PROFESSIONAL RESUME TEMPLATES',
    h1: '50 resume templates, unlocked from the start',
    intro: 'Choose from ATS-friendly classics and professional layouts across multiple career fields. Switch designs without re-entering your resume.',
    answer: 'ResumeMakery includes 50 resume templates across multiple layout families and career use cases. All templates are unlocked in the current product, and switching designs does not require re-entering the resume content. For ATS-heavy applications, prefer clean layouts with clear headings and readable text.',
    sections: [
      ['Choose for the role', 'Use conservative, text-first layouts for ATS-heavy applications and more distinctive designs only when the employer or role makes visual presentation relevant.'],
      ['A4-first output', 'Templates are designed around a real resume page rather than a generic web card, with multi-page handling for longer professional histories.'],
      ['Change anytime', 'Your resume content remains separate from the visual template, so trying a new design does not require retyping your work history or education.'],
    ],
    steps: ['Consider the industry, seniority and whether the employer is likely to rely heavily on applicant tracking systems.', 'Make sure name, role, section headings, dates and bullet points are easy to scan at normal size.', 'Review every page break and section boundary in the live A4 preview before exporting.'],
    faqs: [
      ['Are all 50 templates free?', 'Yes. The current product does not lock templates behind a paid tier.'],
      ['Which resume template is best for ATS?', 'A clean template with standard headings, readable text and straightforward section order is usually the safer choice for ATS-heavy applications. ResumeMakery includes multiple layouts designed around that approach.'],
      ['Can a resume be more than one page?', 'Yes. The editor supports multi-page resumes and page-break handling. Length should be driven by useful content rather than an arbitrary page target.'],
      ['Do templates add a watermark?', 'No. The downloaded PDF is intended to be clean and application-ready without ResumeMakery branding on the resume itself.'],
    ],
  },
  '/resume-for-freshers': { byline: 'By Shivam Srivastav, Founder, ResumeMakery · Published 7 Oct 2026 · Last updated 27 Dec 2026',
    title: 'Free Resume Builder for Freshers India | ResumeMakery',
    description: 'Free resume builder for freshers in India — make a one-page ATS-friendly resume from education, projects and internships. Clean PDF, no watermark.',
    kicker: 'FREE RESUME BUILDER FOR FRESHERS INDIA',
    h1: 'Make a strong first-job resume even without years of experience',
    intro: 'Present education, projects, internships, certifications, skills and achievements clearly with fresher-focused resume layouts and ATS job matching.',
    answer: 'A strong fresher resume should not imitate a senior professional resume with an empty experience section. Lead with evidence you actually have: education, relevant projects, internships, practical skills, certifications, competitions, volunteering and measurable achievements.',
    sections: [
      ['Lead with evidence', 'Projects, internships, certifications, competitions and measurable achievements can carry more weight than an empty work-experience section.'],
      ['Resume format for freshers — section order', 'Use this order on one page: 1. Name and contact details. 2. Two-line summary naming the role you want. 3. Projects. 4. Internships and part-time work. 5. Education with scores. 6. Skills. 7. Certifications, languages and achievements. It works for B.Tech, B.Com, MBA, diploma and 12th-pass freshers — the order stays the same, only the evidence changes.'],
      ['Keep it focused', 'For many freshers, a clear one-page resume is easier for recruiters to scan. Do not shrink fonts or remove useful evidence simply to hit one page.'],
      ['Tailor each application', 'Duplicate your resume and adjust truthful skills, project emphasis and wording for each real job description rather than sending one generic version everywhere.'],
    ],
    steps: ['Put education, projects or internships near the top when they are more relevant than formal work history.', 'Explain what you built, analysed, improved or delivered and include measurable results where they are real.', 'Compare the finished resume with the job description and adjust emphasis only where your actual background supports it.'],
    faqs: [
      ['Is this resume builder really free for freshers?', 'Yes. Resume creation, all 50 templates, ATS job-description matching and PDF downloads are free in the current product. There is no paid plan or watermark, and you can build your first resume and download the first PDF as a guest.'],
      ['Can freshers with no work experience use it?', 'Yes. Leave formal work experience out and lead with education, projects, internships and skills. The builder does not require work history when none exists.'],
      ['What should a fresher put in experience?', 'Use internships, projects, freelance or volunteer work and relevant responsibilities when they truthfully demonstrate skills. Do not invent employment.'],
      ['Should a fresher resume be one page?', 'Often yes when the content fits comfortably. Do not shrink text or remove important evidence only to force a one-page limit.'],
      ['What sections are most useful for an Indian fresher?', 'Education, relevant projects, internships, practical skills, certifications and achievements are often more useful than an empty experience section. The order should match the target role.'],
      ['Can I make different resumes for different jobs?', 'Yes. ResumeMakery supports multiple resumes so you can tailor truthful versions for different roles.'],
    ],
  },
  '/about': { title: 'About ResumeMakery', description: 'Learn why ResumeMakery exists and how the free resume builder is designed for job seekers.', kicker: 'ABOUT RESUMEMAKERY', h1: 'A resume builder designed to stay genuinely useful', intro: 'ResumeMakery combines resume creation, existing-resume import, ATS matching, templates and clean PDF export in one free workflow. Last updated: 25 December 2026.',
    sections: [
      ['Why it exists', 'Most people write a resume only three or four times in their life, usually in a hurry and usually without help. ResumeMakery exists so that anyone — a fresher in Patna, a nurse in Kochi, a sales manager in Pune — can produce a clean, honest, recruiter-ready resume in under ten minutes, without paying a rupee. A good resume should not depend on how much money you can spend on it.'],
      ['What it does', 'ResumeMakery is a free ATS resume builder for India. You can build a resume from scratch or import an existing one — a PDF, DOCX or TXT file, or even a photo of a printed resume — and the editor is pre-filled for you. Compare the finished resume with a real job description to see which terms are covered and which are missing, switch between 50 templates, and download a clean PDF with no watermark. A guest can build and download the first PDF without an account; a free account saves your work so you can continue on any device.'],
      ['What makes it different', 'Everything is free: unlimited resumes, unlimited PDF downloads, all 50 templates, no watermark, no paid tier and no trial trap. Guidance is field-aware, with ten career fields and example summaries, bullet templates and skill lists drawn from Indian workplaces. Templates are real A4 layouts built in code — sidebar, classic serif, minimal, photo header, timeline, monogram and more — so they print exactly as they preview. Your data stays yours: you can export or delete everything at any time.'],
      ['Who builds it', 'ResumeMakery was founded by Shivam Srivastav, an independent founder based in Delhi, India, and launched on 20 July 2026. It is a small independent project, built around one idea: the tools for getting a job should be as accessible as the jobs themselves. There is no large company behind it and no outside investor setting the direction.'],
      ['How it stays free', 'The builder is free and will stay free. To support running costs, ResumeMakery may show advertising in the future; the Privacy Policy explains how advertising would work and that resume text is never sent to advertisers. We do not sell user data. If advertising is ever introduced, the core builder, all templates and PDF downloads remain free.'],
      ['What it will not do', 'ResumeMakery cannot guarantee interviews, job offers or shortlisting — no tool can, because hiring decisions are made by employers. ATS scores and job-description matching are diagnostic guidance, not a guarantee of ATS passage, an interview or a job offer. Example summaries and bullets are starting points: always replace them with your own facts before applying.'],
      ['Contact', 'Questions, feedback and support requests go to support@resumemakery.com. We usually reply within 2–3 working days. Privacy questions go to privacy@resumemakery.com and legal questions to legal@resumemakery.com.'],
    ], steps: [], faqs: [] },
  // /faq Q&As are copied VERBATIM from src/components/LegalPages.tsx
  // (FaqPage) — the SPA source of truth. If the page's answers change,
  // update this list too; tests/test-seo-growth.mjs fails if the two drift.
  // Prerendered here (staticBlock + FAQPage JSON-LD) so curl sees the Q&A
  // text in served HTML instead of JS-only content.
  '/faq': { title: 'ResumeMakery FAQ — Resume Builder, ATS & Downloads', description: 'Free ATS resume builder for India — FAQs on templates, resume imports, ATS matching, privacy and clean PDF downloads with no watermark.', kicker: 'FREQUENTLY ASKED QUESTIONS', h1: 'ResumeMakery questions and answers', intro: 'Find clear answers about resume creation, imports, ATS matching, templates, privacy and PDF downloads.', sections: [['What ResumeMakery covers', 'Resume creation, import and editing, ATS job-description matching, templates and PDF downloads are part of the current product.']], steps: [], faqs: [
    ['Is ResumeMakery really free?', 'Yes — 100%. Unlimited resumes, unlimited PDF downloads, every template, no watermark. There is no paid plan and nothing to unlock.'],
    ['How do you make money then?', 'Right now we don’t. ResumeMakery is an independent project; we may add optional services (like career coaching partners) in future, but the builder itself will stay free.'],
    ['Where is my data saved?', 'In your ResumeMakery account — a secure PostgreSQL database hosted on Supabase with row-level security — plus a local copy in your browser so the app works offline. You can export or delete everything from Settings.'],
    ['Can I use it on my phone?', 'Yes. The editor, template gallery and PDF export all work on mobile browsers. Use “Whole page” in the preview to see the full A4 sheet.'],
    ['Will my resume pass ATS?', 'Single-column templates (Classic, Minimal, Dense, Executive) use standard headings and plain structure that ATS parsers read reliably. Two-column and photo templates look great for direct email / LinkedIn applications; for strict ATS portals choose a single-column layout.'],
    ['How do I import my old resume?', 'Go to Upload & Edit, drop a PDF, DOCX or a clear photo of your printed resume. Text is extracted on your device (with OCR for images) and the editor is pre-filled. Check names, phone numbers and dates afterwards.'],
    ['Can I add a photo?', 'Yes — Basics step → upload photo. Photo-first templates (Portrait, Studio, Monogram) are designed around it; others show a small round photo in the header.'],
    ['How do I download a PDF?', 'Click Download PDF. Your browser’s print dialog opens — choose “Save as PDF”, A4, margins “None”. The result is an exact copy of the preview.'],
    ['Is AI rewriting included?', 'AI rewrite is optional and runs through a webhook you configure (n8n + any LLM). See the n8n guide from the dashboard. Without it, all example content and templates still work.'],
    ['How do I delete my account?', 'Settings → Delete account. All resumes and profile data are removed from our database.'],
  ] },
  '/privacy': { title: 'Privacy Policy | ResumeMakery', description: 'How ResumeMakery handles account data, resume content, imports, analytics and user privacy.', kicker: 'PRIVACY', h1: 'ResumeMakery Privacy Policy', intro: 'Learn what data ResumeMakery uses to operate the service, how resume imports are processed, and what controls users have over their information.', sections: [['Privacy controls', 'The full policy explains account data, resume content, analytics, storage, retention, deletion and user rights.']], steps: [], faqs: [] },
  '/terms': { title: 'Terms of Service | ResumeMakery', description: 'Terms for using the ResumeMakery free resume builder.', kicker: 'TERMS', h1: 'ResumeMakery Terms of Service', intro: 'The terms governing use of ResumeMakery and its resume-building, import, ATS and export features. Last updated: 25 December 2026.',
    sections: [
      ['Agreement', 'By creating an account or using ResumeMakery you agree to these Terms and our Privacy Policy. Together they form a binding agreement under the Indian Contract Act, 1872. If you do not agree, please do not use the service. We may update these Terms when the service changes; the date above will change when we do, and continued use after an update means you accept the new Terms.'],
      ['The service', 'ResumeMakery is a free, browser-based resume builder with cloud sync, 50 templates, import tools, job-description matching and clean PDF export. A guest can build and download the first PDF without an account; a free account saves your work across devices. The service is provided free of charge. There are no paid plans, in-app purchases or subscriptions. We may add, change or remove features at any time, and we will give reasonable notice before removing anything that affects saved resumes.'],
      ['Your account', 'You must provide accurate information when you create an account and keep your password confidential. One account per person. You are responsible for all activity under your account, including activity by anyone you allow to use it. The minimum age to use ResumeMakery is 16. Keep the email address on your account current so we can reach you about security or service changes.'],
      ['Your content', 'You own the content you enter. You grant us a limited licence to store, process and display it solely to provide the service to you. You are responsible for the truthfulness of your resume: do not include false credentials, invented achievements, or other people\'s personal data without their consent. You may export or delete your content at any time, and deleting your account removes it from our systems as described in the Privacy Policy.'],
      ['Acceptable use', 'You agree not to use ResumeMakery to scrape, copy or redistribute the template library or example content as part of a competing product; to upload malware, attempt to bypass security controls, or overload the service; to harass, defraud or impersonate anyone; to upload content that is unlawful or infringes anyone\'s rights; or to harvest data from the service by automated means. We may suspend accounts that violate these Terms.'],
      ['Intellectual property', 'The ResumeMakery software, template designs, example text and brand are owned by ResumeMakery. Templates are original works created for this service. You receive a personal, non-exclusive licence to use them for your own resumes, including sending those resumes to any employer, but not to resell, repackage or redistribute the templates themselves.'],
      ['Templates and example content', 'Example summaries, bullets and skills are starting points. Replace placeholders with your own facts before applying. We do not guarantee that any template will pass every applicant-tracking system, although single-column templates use ATS-friendly structure with standard headings and plain layout.'],
      ['ATS scores and guidance', 'ATS scores, job-description matching and resume readiness checks are diagnostic guidance based on the text you enter and the job description you paste. They are not a guarantee of ATS passage, an interview or a job offer, and different employers use different systems. Use the guidance as a checklist, and always read the underlying report rather than relying on a single number.'],
      ['Disclaimer of warranties', 'The service is provided "as is" and "as available". We do not guarantee interviews, job offers, shortlisting, uninterrupted availability or error-free operation. Keep an exported copy of important resumes, because we are not responsible for a draft you never saved or exported.'],
      ['Limitation of liability', 'To the maximum extent permitted by law, ResumeMakery is not liable for indirect, incidental or consequential damages, including lost opportunities or lost data. Because the service is free, our total liability for any claim arising from your use of the service is limited to ₹0.'],
      ['Termination', 'You may delete your account at any time from Settings. We may suspend or terminate accounts that violate these Terms. On termination we delete your data in line with the Privacy Policy, and your licence to use the templates ends except for resumes you have already created and sent.'],
      ['Governing law', 'These Terms are governed by the laws of India. Courts in New Delhi have exclusive jurisdiction over any dispute arising from these Terms or your use of ResumeMakery.'],
      ['Contact', 'Legal questions: legal@resumemakery.com. Product support: support@resumemakery.com. Privacy and data requests: privacy@resumemakery.com. We usually reply within 2–3 working days.'],
    ], steps: [], faqs: [] },
  '/contact': { title: 'Contact ResumeMakery', description: 'Contact ResumeMakery about the resume builder, privacy or product support.', kicker: 'CONTACT', h1: 'Contact ResumeMakery', intro: 'Get in touch about product support, privacy questions or issues using the resume builder. We usually reply within 2–3 working days. Last updated: 25 December 2026.',
    sections: [
      ['Email is how to reach us', 'ResumeMakery is an online service and email is the way to contact us. There is no phone support. Write to the address that matches your question and include enough detail for us to help: your registered email address, the page or feature involved, and what you were trying to do when the problem appeared.'],
      ['Product support', 'For bugs, import problems, PDF download issues or anything that stops the builder working, email support@resumemakery.com. Include your registered email, the browser you use, and a screenshot of the problem. If the issue is with an uploaded file, attaching the file with personal details blurred speeds things up a lot.'],
      ['Account help', 'For sign-in problems, account access, exporting your data or deleting your account, email support@resumemakery.com. If you cannot sign in, use the email address you registered with so we can identify the account. Never send us your password or any one-time code.'],
      ['Privacy and data requests', 'For access, correction, export or deletion of your personal data, email privacy@resumemakery.com. We acknowledge privacy requests within 7 days and resolve them within 30 days, as required by Indian law. You can also export or delete your data yourself from Settings in the app.'],
      ['Legal questions', 'For terms, licences, copyright or other legal matters, email legal@resumemakery.com. For press, partnership or business enquiries, email hello@resumemakery.com.'],
      ['Feedback and ideas', 'Tell us what is missing: a template you need, a field that does not fit your profession, a guide that should exist, or a correction to our content. Email hello@resumemakery.com. We read every message, although we cannot reply to feature requests individually or promise a date. If you found a mistake in a guide or a template, tell us the page address and the sentence that is wrong so we can fix exactly that.'],
      ['Before you write', 'Many questions are answered in the FAQ: how to download a PDF, how to import an old resume, and which template to choose for an ATS portal. Two quick fixes solve most problems: review every imported field before applying, and choose a single-column template for strict ATS portals. If the editor looks broken, try a hard refresh or a different browser first — most display problems are local to the browser, not your account.'],
      ['What email cannot do', 'We cannot review your resume by email — that is what the builder and the ATS checker are for. We cannot guarantee a job outcome, contact an employer on your behalf, or recover a draft that was never saved or exported. If a draft is lost, check whether you were signed in: guest drafts live only in the browser session.'],
    ], steps: [], faqs: [] },
  '/cookies': { title: 'Cookie Policy | ResumeMakery', description: 'Cookie and analytics information for ResumeMakery.', kicker: 'COOKIES', h1: 'ResumeMakery Cookie Policy', intro: 'Information about cookies, authentication storage and aggregate analytics used to operate and understand ResumeMakery.', sections: [['Analytics and service storage', 'The policy describes authentication and service storage plus aggregate traffic measurement.']], steps: [], faqs: [] },
  '/disclaimer': { title: 'Disclaimer | ResumeMakery', description: 'Important limitations and disclaimers for ResumeMakery and ATS guidance.', kicker: 'DISCLAIMER', h1: 'ResumeMakery Disclaimer', intro: 'ResumeMakery helps users prepare and evaluate resumes, but no tool can guarantee ATS passage, interviews or hiring outcomes. Last updated: 25 December 2026.',
    sections: [
      ['No employment guarantee', 'ResumeMakery helps you present your experience clearly. It cannot guarantee interviews, job offers, shortlisting, salary outcomes or any hiring result. Hiring decisions are made by employers, and many factors outside any resume tool — the number of applicants, internal candidates, budgets, timing — affect the outcome.'],
      ['ATS scores are guidance, not a verdict', 'Job-description matching and resume readiness checks are diagnostic guidance. They compare the terms in a job description with the text of your resume and highlight what is covered, what is missing and where evidence is thin. Different employers use different applicant-tracking systems, and no template, keyword or score can guarantee that a resume will pass a particular employer\'s system.'],
      ['Accuracy of scores and guidance', 'Scores depend on what you enter and on the job description you paste. An incomplete, outdated or paraphrased job description produces incomplete guidance, and a score can change when either side changes. Always read the underlying report — the covered and missing terms, and the specific fixes — rather than relying on a single number.'],
      ['Example content is illustrative', 'Sample summaries, bullet points, skill lists and numbers in templates and examples are illustrations, not facts about you. Replace them with your own experience before applying. Do not submit placeholder text or achievements you cannot support; a recruiter will check.'],
      ['Imports and OCR', 'Text extracted from PDF, DOCX and TXT files, and from photos of printed resumes, may contain mistakes: names, phone numbers, dates and section boundaries are the most common errors. Always review every imported field before you apply. Extraction runs in your browser where possible, but no parser is perfect.'],
      ['AI suggestions', 'If you enable the optional AI rewrite feature, the generated text is produced by a service you configure yourself and may be inaccurate, generic or out of date. Review every suggestion and remain responsible for what you submit.'],
      ['External links', 'ResumeMakery links to third-party sites, such as employer career pages and official guidance, for convenience. We are not responsible for the content, availability or privacy practices of those sites, and their own terms apply when you visit them.'],
      ['Availability and your exports', 'We aim for high uptime, but the service may be interrupted for maintenance or by factors outside our control. Keep an exported copy of important resumes. We are not liable for a draft you never saved or exported, or for delays caused by an interruption.'],
      ['Not professional advice', 'ResumeMakery provides general guidance on preparing a resume. It is not legal, immigration, medical or professional advice. Requirements for regulated professions, government jobs and visas change; verify them with the relevant authority before you apply.'],
    ], steps: [], faqs: [] },
  '/eula': { title: 'EULA | ResumeMakery', description: 'End-user licence terms for ResumeMakery.', kicker: 'END-USER LICENCE', h1: 'ResumeMakery End-User Licence Agreement', intro: 'Licence terms for accessing and using ResumeMakery software and related resume-building features. Last updated: 25 December 2026.',
    sections: [
      ['Licence grant', 'ResumeMakery grants you a personal, non-exclusive, non-transferable, revocable licence to use the ResumeMakery web application and its templates to create resumes for yourself, or for a person who has asked you to help them. The licence is free of charge and covers the current version of the service.'],
      ['What you may do', 'You may create unlimited resumes, switch between all 50 templates, import an existing resume, compare it with a job description, and download clean PDFs with no watermark. You may send the resumes you create to any employer, recruiter or admissions office, and you may use the service on any device or browser.'],
      ['Restrictions', 'You may not copy, modify, reverse-engineer, decompile or redistribute the ResumeMakery software or template library. You may not offer the templates for sale, include them in another product, or use the service to build a competing resume product. You may not remove copyright or other notices, or circumvent security features, rate limits or access controls.'],
      ['Your resume content', 'Your resume content remains yours. This licence covers the software and templates only; it does not transfer any ownership of the text, facts or achievements you enter. You may export or delete your content at any time.'],
      ['Ownership', 'The ResumeMakery software, template designs, example text and brand remain the property of ResumeMakery. Nothing in this agreement transfers ownership of the software or templates to you, and no licence is granted except as expressly stated in section 1.'],
      ['Updates', 'We may update the software, add or retire templates, and change features. This licence covers the version of the service available at the time you use it; retired templates remain usable in resumes you have already created.'],
      ['Term and termination', 'This licence lasts while you use the service and ends automatically if you breach these terms. On termination you must stop using the software and templates, except for resumes you have already created and sent. Deleting your account also ends this licence.'],
      ['No warranty', 'The software is provided "as is", free of charge, without warranty of any kind, including any warranty of merchantability, fitness for a particular purpose or non-infringement. We do not warrant that the service will be uninterrupted or error-free.'],
      ['Limitation of liability', 'To the maximum extent permitted by law, ResumeMakery is not liable for indirect, incidental or consequential damages arising from your use of the software. Because the service is free, our total liability for any claim is limited to ₹0.'],
      ['Governing law', 'This agreement is governed by the laws of India. Courts in New Delhi have exclusive jurisdiction over any dispute arising from it.'],
    ], steps: [], faqs: [] },
};

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
}
function replaceMetaName(html, name, value) {
  const re = new RegExp(`<meta\\s+name=["']${name}["']\\s+content=["'][^"']*["']\\s*\\/?>`, 'i');
  const tag = `<meta name="${name}" content="${escapeHtml(value)}" />`;
  return re.test(html) ? html.replace(re, tag) : html.replace('</head>', `  ${tag}\n</head>`);
}
function replaceMetaProperty(html, property, value) {
  const re = new RegExp(`<meta\\s+property=["']${property}["']\\s+content=["'][^"']*["']\\s*\\/?>`, 'i');
  const tag = `<meta property="${property}" content="${escapeHtml(value)}" />`;
  return re.test(html) ? html.replace(re, tag) : html.replace('</head>', `  ${tag}\n</head>`);
}
// hreflang — regional alternates, one set per page family. Byte-identical to
// the blocks in the static Model B pages (public/guides/resume-format-*.html,
// public/resume-builder-*.html) and to the India guide's static head.
// Only /resume-builder carries the builder set here: the SPA shell
// (index.html) is shared by every SPA route, so injecting there would leak
// hreflang onto the homepage and all 16 prerendered routes. seo.ts runtime
// injection was NOT used: prerender builds dist HTML without executing JS,
// so a JS-injected block would not appear in dist (and adding it in both
// places would duplicate the links in the live DOM).
const hreflang = {
  '/resume-builder':
    '<link rel="alternate" hreflang="en-IN" href="https://www.resumemakery.com/resume-builder" /><link rel="alternate" hreflang="en-US" href="https://www.resumemakery.com/resume-builder-usa" /><link rel="alternate" hreflang="en-GB" href="https://www.resumemakery.com/resume-builder-uk" /><link rel="alternate" hreflang="x-default" href="https://www.resumemakery.com/" />',
};
const relatedToolRoutes = [
  '/resume-builder',
  '/ats-resume-checker',
  '/job-description-resume-match',
  '/ats-keyword-checker',
  '/resume-score-checker',
  '/resume-editor',
  '/resume-templates',
  '/resume-for-freshers',
];
function relatedLinks(route) {
  return Object.entries(pages)
    .filter(([path]) => path !== route && relatedToolRoutes.includes(path))
    .map(([path, page]) => `<a href="${path}">${escapeHtml(page.kicker.toLowerCase())}</a>`)
    .join(' · ');
}
function staticBlock(route, page, extra = '') {
  const quick = page.answer ? `<h2>Quick answer</h2><p>${escapeHtml(page.answer)}</p>` : '';
  const sections = (page.sections || []).map(([title, body]) => `<section><h2>${escapeHtml(title)}</h2><p>${escapeHtml(body)}</p></section>`).join('');
  const steps = page.steps?.length ? `<section><h2>How it works</h2><ol>${page.steps.map((step) => `<li>${escapeHtml(step)}</li>`).join('')}</ol></section>` : '';
  const faqs = page.faqs?.length ? `<section><h2>Frequently asked questions</h2>${page.faqs.map(([q,a]) => `<h3>${escapeHtml(q)}</h3><p>${escapeHtml(a)}</p>`).join('')}</section>` : '';
  const related = relatedLinks(route);
  return `<div id="seo-content" style="font-family:'Segoe UI',system-ui,sans-serif;color:#1c2434;max-width:880px;margin:0 auto;padding:32px 20px;">
    <p style="font-weight:700;color:#0f2148;letter-spacing:.4px;">${escapeHtml(page.kicker)}</p>
    <h1>${escapeHtml(page.h1)}</h1>
    <p>${escapeHtml(page.intro)}</p>
    ${page.byline ? `<p class="seo-byline" style="font-size:14px;color:#5b6470;margin:10px 0 0">${escapeHtml(page.byline)}</p>` : ''}
    ${quick}${sections}${steps}${faqs}${extra}
    ${related ? `<section><h2>Related ResumeMakery tools</h2><p>${related}</p></section>` : ''}
  </div>`;
}
function structuredData(route, page) {
  const url = `${ORIGIN}${route}`;
  const graph = [
    {
      '@type': 'WebPage', '@id': `${url}#webpage`, url, name: page.title, description: page.description,
      isPartOf: { '@id': WEBSITE_ID }, about: { '@id': ORG_ID }, inLanguage: 'en-IN',
    },
    {
      '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`, itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'ResumeMakery', item: `${ORIGIN}/` },
        { '@type': 'ListItem', position: 2, name: page.h1, item: url },
      ],
    },
  ];
  if (page.faqs?.length) {
    graph.push({
      '@type': 'FAQPage', '@id': `${url}#faq`, mainEntity: page.faqs.map(([q,a]) => ({
        '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a },
      })),
    });
  }
  return `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })}</script>`;
}

if (!fs.existsSync(rootFile)) throw new Error('dist/index.html not found; run after Vite build');
let rootHtml = fs.readFileSync(rootFile, 'utf8');
rootHtml = rootHtml
  .replaceAll('www.resumemakery.com/#/privacy', 'www.resumemakery.com/privacy')
  .replaceAll('href="./manifest.webmanifest"', 'href="/manifest.webmanifest"')
  .replace(
    'No third-party analytics cookies, no advertising trackers, no fingerprinting.',
    'Google Analytics 4 is used for aggregate traffic measurement. No resume content is sent to Google Analytics; no advertising trackers or fingerprinting.',
  );
fs.writeFileSync(rootFile, rootHtml);

for (const [route, page] of Object.entries(pages)) {
  const url = `${ORIGIN}${route}`;
  let html = rootHtml;
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(page.title)}</title>`);
  html = replaceMetaName(html, 'description', page.description);
  html = replaceMetaName(html, 'robots', 'index, follow');
  html = replaceMetaName(html, 'twitter:title', page.title);
  html = replaceMetaName(html, 'twitter:description', page.description);
  html = replaceMetaName(html, 'twitter:image:alt', 'ResumeMakery free ATS resume builder');
  html = replaceMetaProperty(html, 'og:title', page.title);
  html = replaceMetaProperty(html, 'og:description', page.description);
  html = replaceMetaProperty(html, 'og:url', url);
  html = replaceMetaProperty(html, 'og:locale', 'en_IN');
  html = replaceMetaProperty(html, 'og:image:alt', 'ResumeMakery free ATS resume builder');
  html = html.replace(/<link\s+rel=["']canonical["']\s+href=["'][^"']*["']\s*\/?>/i, `<link rel="canonical" href="${url}" />`);
  if (hreflang[route]) {
    html = html.replace(/(<link rel="canonical" href="[^"]+" \/>)/i, `$1${hreflang[route]}`);
  }
  // India pages carry lang="en-IN" (the India guide already does in its
  // static HTML). The prerendered /resume-builder file is route-scoped, so
  // this swap touches only that file, never the shared SPA shell.
  if (route === '/resume-builder') {
    html = html.replace('<html lang="en">', '<html lang="en-IN">');
  }
  html = html.replace(/<div id="seo-content"[\s\S]*?<div id="root"><\/div>/i, `${staticBlock(route, page, route === '/resume-templates' ? hubHtml : '')}\n    <div id="root"></div>`);
  html = html.replace('</head>', `  ${structuredData(route, page)}\n</head>`);

  const folder = path.join(dist, route.slice(1));
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(path.join(folder, 'index.html'), html);
}

console.log(`✓ SEO prerender: ${Object.keys(pages).length} clean public routes + answer/schema metadata`);
