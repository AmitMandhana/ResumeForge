// ================================================================
// LATEX TEMPLATE ENGINE
// Converts AI-generated JSON into LaTeX that EXACTLY matches
// the master resume template. The design is permanently locked.
// Only content is injected. Zero layout changes ever.
// ================================================================

// The master LaTeX template with content placeholders.
// Preamble, geometry, fonts, colors — all identical to master.tex.
const MASTER_TEMPLATE = String.raw`\documentclass[a4paper,10pt]{article}
\usepackage[empty]{fullpage}
\usepackage{titlesec}
\usepackage{marvosym}
\usepackage{enumitem}
\usepackage[hidelinks]{hyperref}
\usepackage{fancyhdr}
\usepackage{fontawesome5}
\usepackage{xcolor}
\usepackage{geometry}
\usepackage{multicol}
\usepackage{parskip}
\usepackage{MnSymbol,bbding,pifont}

\geometry{top=0.35in, left=0.6in, right=0.6in, bottom=0.3in}
\definecolor{darkblue}{RGB}{0,0,139}

% Page style
\pagestyle{fancy}
\fancyhf{}
\renewcommand{\headrulewidth}{0pt}
\renewcommand{\footrulewidth}{0pt}

% Section formatting
\titleformat{\section}{\color{darkblue}\scshape\large\raggedright}{}{0em}{}[\titlerule]
\titlespacing{\section}{0pt}{6pt}{6pt}

% Item spacing
\setlist[itemize]{leftmargin=*, itemsep=3pt, parsep=0pt, topsep=4pt}

% Slightly more vertical space between lines
\linespread{1.02}

\begin{document}
\small

\begin{center}
  {\LARGE \textbf{\textcolor{darkblue}{<<NAME>>}}} \\

  \vspace{6pt}
  <<CONTACT_LINE>>
\end{center}

<<EDUCATION_SECTION>>

<<EXPERIENCE_SECTION>>

<<PROJECTS_SECTION>>

<<SKILLS_SECTION>>

<<ACHIEVEMENTS_SECTION>>

<<LEADERSHIP_SECTION>>

\end{document}`;

// ----------------------------------------------------------------
// Escape user-supplied text for LaTeX special characters.
// Only call on content values — NEVER on LaTeX command strings.
// ----------------------------------------------------------------
function esc(text) {
  if (text === null || text === undefined) return '';
  const map = {
    '\\': '\\textbackslash{}',
    '&': '\\&',
    '%': '\\%',
    '$': '\\$',
    '#': '\\#',
    _: '\\_',
    '{': '\\{',
    '}': '\\}',
    '~': '\\textasciitilde{}',
    '^': '\\textasciicircum{}',
  };
  return String(text).replace(/[\\&%$#_{}~^]/g, (ch) => map[ch] || ch);
}

// ----------------------------------------------------------------
// Contact line — matches master template icon + link format
// ----------------------------------------------------------------
function buildContactLine(info) {
  if (!info) return '';
  const parts = [];
  if (info.phone) parts.push(String.raw`\faPhone~${esc(info.phone)}`);
  if (info.email) parts.push(String.raw`\faEnvelope~\underline{\href{mailto:${info.email}}{Email}}`);
  if (info.github_url) parts.push(String.raw`\faGithub~\underline{\href{${info.github_url}}{Github}}`);
  if (info.linkedin_url) parts.push(String.raw`\faLinkedin~\underline{\href{${info.linkedin_url}}{LinkedIn}}`);
  if (info.leetcode_url) parts.push(String.raw`\faCode~\underline{\href{${info.leetcode_url}}{LeetCode}}`);
  if (info.codechef_url) parts.push(String.raw`\faCode~\underline{\href{${info.codechef_url}}{CodeChef}}`);
  if (info.certifications_url) parts.push(String.raw`\faCertificate~\underline{\href{${info.certifications_url}}{Certifications}}`);
  if (info.portfolio_url) parts.push(String.raw`\faGlobe~\underline{\href{${info.portfolio_url}}{Portfolio}}`);
  return parts.join(' \\quad\n  ');
}

// ----------------------------------------------------------------
// Education section
// Supports:
//   - Standard: Institution — Degree ~~~~Grade \hfill Year [\\coursework]
//   - Two schools on one line: SchoolA – Grade \textbar{} SchoolB – Grade
// ----------------------------------------------------------------
function buildEducationSection(education) {
  if (!education || education.length === 0) return '';
  const items = education.map((edu) => {
    // Two schools on one line
    if (edu.school_b_name) {
      const a = `\\textbf{${esc(edu.institution)}${edu.year ? ` (${esc(edu.year.split('–')[0] || edu.year)})` : ''}} -- \\textbf{\\textit{${esc(edu.grade || '')}}}`;
      const b = `\\textbf{${esc(edu.school_b_name)}${edu.school_b_year ? ` (${esc(edu.school_b_year)})` : ''}} -- \\textbf{\\textit{${esc(edu.school_b_grade || '')}}}`;
      return `  \\item ${a} \\textbar{} ${b}`;
    }
    // Standard entry
    let line = `  \\item \\textbf{${esc(edu.institution)}} --- \\textbf{${esc(edu.degree)}}`;
    if (edu.grade) line += ` ~~~~\\textit{\\textbf{${esc(edu.grade)}}}`;
    if (edu.year) line += `\\hfill \\textit{${esc(edu.year)}}`;
    if (edu.coursework) line += ` \\\\\n  \\textit{${esc(edu.coursework)}}`;
    return line;
  });
  return `\\section*{Education}\n\\begin{itemize}\n${items.join('\n  \n')}\n\\end{itemize}`;
}

// ----------------------------------------------------------------
// Experience section
// Format: \item \textbf{Title, Company} \hfill [\textit{Period}]\\
//         \textit{Technologies}
//         \begin{itemize}[label=$\circ$] ... \end{itemize}
// ----------------------------------------------------------------
function buildExperienceSection(experience) {
  if (!experience || experience.length === 0) return '';

  const items = experience.map((exp) => {
    let item = `  \\item \\textbf{${esc(exp.title)}, ${esc(exp.company)}}`;
    if (exp.period) item += ` \\hfill \\textit{${esc(exp.period)}}`;
    item += ` \\hfill \\\\\n`;
    if (exp.technologies) item += `  \\textit{${esc(exp.technologies)}}\n`;
    if (exp.bullets && exp.bullets.length > 0) {
      item += `  \\begin{itemize}[label=$\\circ$]\n`;
      item += exp.bullets.map((b) => `    \\item ${esc(b)}`).join('\n');
      item += `\n  \\end{itemize}`;
    }
    return item;
  });

  return [
    '% ===========Experience===========',
    '\\section*{Experience}',
    '\\begin{itemize}',
    '',
    items.join('\n\n'),
    '',
    '\\end{itemize}',
  ].join('\n');
}

// ----------------------------------------------------------------
// Projects section
// Format: \item \textbf{Name} ~~\href{live}{\faExternalLink*} ~~\href{gh}{\faGithub}\\
//         \textit{Technologies}
//         \begin{itemize}[label=$\circ$] ... \end{itemize}
// ----------------------------------------------------------------
function buildProjectsSection(projects) {
  if (!projects || projects.length === 0) return '';

  const items = projects.map((proj) => {
    let header = `\\item \\textbf{${esc(proj.name)}}`;
    if (proj.live_url) header += ` ~~\\href{${proj.live_url}}{\\faExternalLink*}`;
    if (proj.github_url) header += ` ~~\\href{${proj.github_url}}{\\faGithub}`;
    let item = header + `\\\\\n`;
    if (proj.technologies) item += `\\textit{${esc(proj.technologies)}}\n`;
    if (proj.bullets && proj.bullets.length > 0) {
      item += `\\begin{itemize}[label=$\\circ$]\n`;
      item += proj.bullets.map((b) => `    \\item ${esc(b)}`).join('\n');
      item += `\n\\end{itemize}`;
    }
    return item;
  });

  return [
    '% ===========Projects===========',
    '\\section*{Projects}',
    '\\begin{itemize}',
    '',
    items.join('\n\n'),
    '',
    '\\end{itemize}',
  ].join('\n');
}

// ----------------------------------------------------------------
// Skills section
// Format: \item \textbf{Category:} items
// ----------------------------------------------------------------
function buildSkillsSection(skills) {
  if (!skills || skills.length === 0) return '';
  const items = skills.map((s) => `\\item \\textbf{${esc(s.category)}:} ${esc(s.items)}`);
  return [
    '% ===========Skills===========',
    '\\section*{Skills}',
    '\\begin{itemize}',
    '',
    items.join('\n\n'),
    '',
    '\\end{itemize}',
  ].join('\n');
}

// ----------------------------------------------------------------
// Achievements section — plain bullet list
// ----------------------------------------------------------------
function buildAchievementsSection(achievements) {
  if (!achievements || achievements.length === 0) return '';
  const items = achievements.map((a) => `\\item ${esc(a)}`);
  return [
    '% ===========Achievements and Certifications===========',
    '\\section*{Achievements and Certifications}',
    '\\begin{itemize}',
    '',
    items.join('\n\n'),
    '',
    '\\end{itemize}',
  ].join('\n');
}

// ----------------------------------------------------------------
// Leadership / Positions of Responsibility section
// Format: \item \textbf{Role, Organization}
//         \begin{itemize}[label=$\circ$] ... \end{itemize}
// ----------------------------------------------------------------
function buildLeadershipSection(leadership) {
  if (!leadership || leadership.length === 0) return '';

  const items = leadership.map((l) => {
    let item = `\\item \\textbf{${esc(l.role)}, ${esc(l.organization)}}`;
    if (l.bullets && l.bullets.length > 0) {
      item += `\n\\begin{itemize}[label=$\\circ$]\n`;
      item += l.bullets.map((b) => `    \\item ${esc(b)}`).join('\n');
      item += `\n\\end{itemize}`;
    }
    return item;
  });

  return [
    '% ===========Positions of Responsibility===========',
    '\\section*{Positions of Responsibility}',
    '\\begin{itemize}',
    '',
    items.join('\n\n'),
    '',
    '\\end{itemize}',
  ].join('\n');
}

// ----------------------------------------------------------------
// Main export: generate complete LaTeX from AI JSON
// ----------------------------------------------------------------
export function generateLatex(resumeData) {
  const { personal_info, education, experience, projects, skills, achievements, leadership } = resumeData;

  let latex = MASTER_TEMPLATE;

  latex = latex.replace('<<NAME>>', esc(personal_info?.name || 'YOUR NAME'));
  latex = latex.replace('<<CONTACT_LINE>>', buildContactLine(personal_info));
  latex = latex.replace('<<EDUCATION_SECTION>>', buildEducationSection(education));
  latex = latex.replace('<<EXPERIENCE_SECTION>>', buildExperienceSection(experience));
  latex = latex.replace('<<PROJECTS_SECTION>>', buildProjectsSection(projects));
  latex = latex.replace('<<SKILLS_SECTION>>', buildSkillsSection(skills));
  latex = latex.replace('<<ACHIEVEMENTS_SECTION>>', buildAchievementsSection(achievements));
  latex = latex.replace('<<LEADERSHIP_SECTION>>', buildLeadershipSection(leadership));

  // Remove any unfilled placeholders (sections with no data)
  latex = latex.replace(/<<[A-Z_]+>>/g, '');

  // Collapse multiple consecutive blank lines into at most two
  latex = latex.replace(/\n{4,}/g, '\n\n\n');

  return latex;
}
