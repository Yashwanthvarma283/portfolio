import { makeCutoutSvg, makeMacroBlueprintSvg } from '../lib/kerbVisuals';
import { pad2 } from '../lib/kerbMotion';

const TONES = ['ink', 'ember', 'navy', 'teal', 'khaki', 'chalk', 'red'];
const HEXES = ['#141516', '#EC6A2C', '#F6F6F4', '#1B2537', '#2F5A5E'];

function projVisuals(p, i = 0, toneOverride) {
  const tone = toneOverride || TONES[i % TONES.length];
  const front =
    p.image && p.image.trim()
      ? p.image
      : makeCutoutSvg(
          {
            index: p.index || pad2(i + 1),
            title: p.name,
            subtitle: p.word || 'PROJECT',
            badge: p.badge || (p.tech || []).slice(0, 2).join(' · '),
            tags: p.tech || [],
            detail: p.solved || p.pitch,
            tone,
            stamp: 'SHIPPED',
          },
          'front'
        );
  const back = makeCutoutSvg(
    {
      index: p.index || pad2(i + 1),
      title: p.name,
      subtitle: 'ARCHITECTURE & STACK',
      badge: p.badge || 'SOURCE + LIVE DEMO',
      tags: p.tech || [],
      detail: p.solved || p.pitch,
      tone,
      stamp: p.live ? 'LIVE DEMO READY' : 'GITHUB REPO',
    },
    'back'
  );
  return { front, back };
}

function credVisuals(c, i = 0) {
  const tone = TONES[(i + 1) % TONES.length];
  const front =
    c.image && c.image.trim()
      ? c.image
      : makeCutoutSvg(
          {
            index: c.year || '2025',
            title: c.shortTitle || c.title,
            subtitle: c.type || 'CREDENTIAL',
            badge: c.issuer,
            tags: [c.issuer, c.year, c.type || 'VERIFIED', 'HONOUR'],
            detail: `${c.title} — Issued by ${c.issuer} (${c.year}).`,
            tone,
            stamp: c.type || 'VERIFIED',
          },
          'front'
        );
  const back = makeCutoutSvg(
    {
      index: c.year || '2025',
      title: c.shortTitle || c.title,
      subtitle: 'VERIFIED CREDENTIAL',
      badge: c.issuer,
      tags: [c.issuer, `YEAR · ${c.year}`, `TYPE · ${c.type || 'CERT'}`, 'VERIFIED'],
      detail: c.title,
      tone,
      stamp: 'AUTHENTICATED',
    },
    'back'
  );
  return { front, back };
}

function expVisuals(e, i = 0) {
  const tone = TONES[i % TONES.length];
  const front = makeCutoutSvg(
    {
      index: pad2(i + 1),
      title: e.company,
      subtitle: e.type || 'EXPERIENCE',
      badge: `${e.role} · ${e.period}`,
      tags: e.tools || [],
      detail: (e.bullets || [])[0] || e.role,
      tone,
      stamp: e.period,
    },
    'front'
  );
  const back = makeCutoutSvg(
    {
      index: pad2(i + 1),
      title: e.role,
      subtitle: e.company,
      badge: e.period,
      tags: e.tools || [],
      detail: (e.bullets || []).join(' '),
      tone,
      stamp: 'EXPERIENCE RECORD',
    },
    'back'
  );
  return { front, back };
}

export function buildCrossRefModules(data, projects, credentials, experience, skills, capstones, collab) {
  const allProjects = [...projects, ...capstones];

  return {
    // Day 2 Volt: Sticky Slanted (-2.5deg) Stacking Cards
    voltStack: {
      id: 'volt-stack',
      eyebrow: 'DAY 02 · VOLT SLANTED STACKING DECK',
      heading: 'FLAGSHIP ARCHITECTURE STACK.',
      sublabel: 'SCROLL TO STACK · SLANTED −2.5° → 0° · SOURCE + LIVE DEMO',
      cards: projects.slice(0, 5).map((p, i) => ({
        n: p.index || pad2(i + 1),
        name: p.name,
        part: p.badge || 'PRODUCTION SYSTEM',
        text: p.solved || p.pitch,
        tech: p.tech || ['Java 21', 'Spring Boot 3', 'React 19', 'PostgreSQL'],
        stat: [99.4, 60, 9.4, 24, 100][i % 5],
        suffix: ['% UPTIME', ' FPS UI', ' CGPA CORE', ' MS API', '% OPEN SOURCE'][i % 5],
        label: `VERIFIED ARCHITECTURE · ${(p.tech || []).slice(0, 3).join(' · ')}`,
        badge: p.word || 'SHIPPED',
        github: p.repos?.[0]?.url || data.github,
        demo: p.live || p.repos?.[0]?.url,
      })),
    },

    // Day 18 Cairnline: Print-Out Deployment & Repository Ledger
    departureBoard: {
      id: 'departures',
      eyebrow: 'DAY 18 · CAIRNLINE DEPLOYMENT & REPO LEDGER',
      heading: 'SHIPPED PROJECTS, GITHUB REPOS & LIVE DEMOS',
      filters: ['ALL', 'BACKEND / JAVA', 'FULL-STACK', 'CREATIVE / 3D', 'CS CAPSTONE'],
      rows: [
        ...projects.map((p, i) => ({
          code: `PRJ-${p.index || pad2(i + 1)}`,
          year: '2025–2026',
          cat:
            i === 0
              ? 'BACKEND / JAVA'
              : i === 1 || i === 5
              ? 'CREATIVE / 3D'
              : 'FULL-STACK',
          title: p.name,
          sub: p.pitch,
          stack: (p.tech || []).slice(0, 4),
          status: p.live ? 'LIVE DEMO' : 'GITHUB REPO',
          dots: 11 + (i % 2),
          metric: p.live ? 'PROD LIVE' : 'OPEN SOURCE',
          github: p.repos?.[0]?.url || data.github,
          live: p.live,
        })),
        ...capstones.map((c, i) => ({
          code: `CAP-0${i + 1}`,
          year: '2025',
          cat: 'CS CAPSTONE',
          title: c.name,
          sub: c.pitch,
          stack: (c.tech || ['TypeScript', 'Compilers', 'Automata']).slice(0, 4),
          status: 'CAPSTONE',
          dots: 11,
          metric: 'VERIFIED AST',
          github: c.repo || data.github,
          live: c.repo,
        })),
      ],
    },

    // Day 11 Iron Temple: Split-Flap Collaboration & Interview Board
    flapBoard: {
      id: 'flapboard',
      eyebrow: 'DAY 11 · IRON TEMPLE SPLIT-FLAP MATRIX',
      heading: 'COLLABORATION & INTERVIEW BOARD',
      sub: 'MECHANICAL SPLIT-FLAP GLYPH SCRAMBLE · CLICK ANY SLOT TO INSPECT & RESERVE',
      ticketLabel: 'DIRECT DISPATCH TICKET',
      days: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'],
      times: ['10:00', '14:00', '18:00', '21:00'],
      defaultPick: { day: 3, time: 1 },
      cells: [
        [0, 0, 'SPRING BOOT API', 3, 'BACKEND ARCHITECTURE', 'JAVA 21 · SPRING 3 · SQL'],
        [1, 0, 'SYSTEM DESIGN', 2, 'TECHNICAL INTERVIEW', 'SCALABLE MICROSERVICES'],
        [2, 0, 'OPEN SOURCE PR', 4, 'COMPILERS & AST', 'TYPESCRIPT · AUTOMATA'],
        [3, 0, 'RECRUITER SYNC', 3, 'SWE / BACKEND ROLES', 'IMMEDIATE ONBOARDING'],
        [4, 0, 'DB SCHEMA LAB', 2, 'POSTGRESQL & ORACLE', 'INDEXING · JPA · ACID'],
        [0, 1, '60FPS WEB UI', 3, 'CREATIVE FRONTEND', 'REACT 19 · GSAP · LENIS'],
        [2, 1, 'VAPI VOICE AI', 2, 'CONVERSATIONAL AGENTS', 'LLM · WEBRTC · REALTIME'],
        [3, 1, 'FULL-STACK DEMO', 4, 'LIVE CODE WALKTHROUGH', 'END-TO-END ARCHITECTURE'],
        [5, 1, 'HACKATHON SQUAD', 3, 'NATIONAL FINALS BUILD', '36-HR RAPID PROTOTYPING'],
        [1, 2, '3D TELEMETRY', 2, 'THREE.JS & WEBGL', 'SHADER & SVG PIPELINES'],
        [4, 2, 'HR CULTURE SYNC', 4, 'PEOPLE & LEADERSHIP', '9.4 CGPA · BEST STUDENT'],
        [6, 2, 'COFFEE & CODE', 5, 'OPEN COLLABORATION', 'ANY WILD IDEA · PING ME'],
        [2, 3, 'NIGHT BUILD LAB', 2, 'EXPERIMENTAL R&D', 'AI + COMPILER TOOLING'],
        [5, 3, 'SPRINT REVIEW', 3, 'PRODUCTION DEPLOY', 'VERCEL · RENDER · DOCKER'],
      ],
    },

    // Day 15 Nova-X: 2.4x Optical Magnifying Loupe Inspector
    padLoupe: {
      id: 'loupe',
      eyebrow: 'DAY 15 · NOVA-X 2.4× OPTICAL ARCHITECTURE LOUPE',
      title: 'MAGNIFY THE ARCHITECTURE.',
      boardTitle: 'LAYERED SPRING BOOT 3 + REACT 19 + AI TOPOLOGY',
      body: 'Hover or drag the 2.4× optical lens across the schematic board—or click any numbered inspection stop below—to examine how controllers, JWT guards, relational schemas, and 60fps UI pipelines interlock.',
      stops: [
        {
          x: 0.28,
          y: 0.34,
          t: 'SPRING BOOT 3 & JAVA 21 SERVICE CORE',
          d: 'Strict Controller → Service → Repository separation with DTO validation, transactional boundaries, and clean RESTful contracts.',
        },
        {
          x: 0.72,
          y: 0.32,
          t: 'STATELESS JWT + RBAC SECURITY GUARD',
          d: 'Role-Based Access Control (Admin, Donor, Hospital, User) with encrypted token verification and zero session leakage.',
        },
        {
          x: 0.52,
          y: 0.66,
          t: 'POSTGRESQL + ORACLE SQL + 60FPS REACT CLIENT',
          d: 'Normalized relational schemas paired with GSAP ScrollTrigger, Lenis smooth scroll, and Vapi conversational AI.',
        },
      ],
    },

    // Day 5 Ember: Half-Circle Needle Gauge & Rotating Drum
    roastDial: {
      id: 'dial',
      eyebrow: 'DAY 05 · EMBER PRECISION COMPETENCY DIAL',
      title: 'CALIBRATED FOR IMPACT.',
      stops: [
        {
          name: 'ACADEMIC EXCELLENCE',
          sub: `${data.education?.institution || 'SIMATS'} · ${data.education?.period || '2023–2027'}`,
          notes: `${data.education?.degree || 'B.E. Computer Science'} with a ${data.education?.cgpa || '9.4'}/10 CGPA and awarded Best Student 2025 by the Tamil Thai Foundation.`,
          time: '9.4 / 10 CGPA',
          temp: 'TOP DISTINCTION',
          best: 'BEST STUDENT AWARD 2025',
        },
        {
          name: 'INDUSTRY INTERNSHIP',
          sub: `${experience[0]?.company || 'Cognifyz Technologies'} · ${experience[0]?.period || '2025'}`,
          notes:
            (experience[0]?.bullets || []).join(' ') ||
            'Engineered full-stack web modules with Spring Boot, SQL, and RBAC authentication during intensive industry internship.',
          time: 'FULL-STACK INTERN',
          temp: 'SPRING BOOT + SQL',
          best: 'VERIFIED DELIVERY',
        },
        {
          name: 'COGNIZANT TECHNOVERSE',
          sub: 'Cognizant Technoverse 2026',
          notes:
            'Led system architecture and rapid full-stack delivery at Cognizant Technoverse 2026 (GlobalChain / ChainOps 3D supply-chain simulator).',
          time: 'TEAM ALGORITHMIC',
          temp: 'NETWORKX + 3D',
          best: 'SYSTEM ARCHITECTURE',
        },
        {
          name: 'PRODUCTION OWNERSHIP',
          sub: '6+ Live Systems & 2 CS Capstones',
          notes:
            'From healthcare organ/blood matching (eDonorNet) to cloud compiler microservices (CodeCompiler AI) and F1 circuit telemetry.',
          time: '8+ REPOS SHIPPED',
          temp: 'JAVA · REACT · AI',
          best: 'DAY-ONE READY',
        },
      ],
    },

    // Day 16 Kanak: Interactive 5-Card Spread Fan Deck
    festiveFan: {
      id: 'fan-deck',
      eyebrow: 'DAY 16 · KANAK INTERACTIVE 5-CARD FAN DECK',
      title: 'HONOURS, CERTS & FLAGSHIPS',
      offer: 'HOVER THE DECK TO SPREAD THE 5-CARD HAND · CLICK ANY CARD TO VERIFY',
      cards: [
        ...credentials.slice(0, 3).map((c, i) => ({
          code: `0${i + 1}`,
          name: c.shortTitle || c.title,
          sub: c.issuer,
          price: `${c.year} · ${c.type || 'VERIFIED'}`,
          tags: [c.issuer, c.year, 'VERIFIED'],
          href: c.link || data.linkedin,
        })),
        ...projects.slice(0, 2).map((p, i) => ({
          code: `P0${i + 1}`,
          name: p.name,
          sub: p.badge,
          price: 'LIVE + GITHUB',
          tags: (p.tech || []).slice(0, 3),
          href: p.live || p.repos?.[0]?.url || data.github,
        })),
      ],
    },

    // Day 11 Iron Temple: 3D Perspective Pinned Experience & Leadership Pile
    programmePile: {
      id: 'programme-pile',
      eyebrow: 'DAY 11 · IRON TEMPLE 3D PERSPECTIVE PILE',
      title: 'EXPERIENCE & LEADERSHIP PILE',
      tag: 'SCROLL TO STACK · 3D ROTATE-X (−10°) STEEL BEZEL CARDS',
      items: [
        ...experience.map((e) => ({
          name: e.role,
          note: (e.bullets || []).join(' '),
          weeks: e.period,
          sessions: e.company,
          focus: (e.tools || ['Java', 'Spring Boot', 'SQL', 'React']).join(' · '),
        })),
        {
          name: 'Best Student Award & 9.4 CGPA',
          note: `${data.education?.degree} at ${data.education?.institution} (${data.education?.location}). Recognised for top academic and engineering distinction.`,
          weeks: data.education?.period || '2023 – 2027',
          sessions: data.education?.institution || 'SIMATS Engineering',
          focus: '9.4 CGPA · Tamil Thai Foundation Best Student Honour',
        },
      ],
    },

    // Day 1 Watch Brand: Asymmetric Bento Grid + Roman-Numeral Catalogue Specsheet
    watchBento: {
      id: 'watch-bento',
      eyebrow: 'DAY 01 · MERIDIAN PRIVILEGE BENTO & SPECSHEET',
      heading: 'AWARDS, CULTURE FIT & KEY FIGURES',
      tiles: [
        {
          title: credentials[0]?.title || 'Best Student Award 2025',
          text: `Issued by ${credentials[0]?.issuer || 'Tamil Thai Foundation'} for top academic & technical leadership.`,
          tags: ['BEST STUDENT', '2025', 'EXCELLENCE'],
        },
        {
          title: 'Cognizant Technoverse Hackathon 2026',
          text: 'Architected GlobalChain 3D Supply Chain & NetworkX resilience platform as Lead Systems Architect.',
          tags: ['COGNIZANT', 'TECHNOVERSE', '2026'],
        },
        {
          title: 'Oracle Certified SQL Professional',
          text: 'Verified mastery in relational database design, complex joins, indexing, and query optimization.',
          tags: ['ORACLE', 'SQL', 'CERTIFIED'],
        },
      ],
      perks: [
        {
          mark: 'I',
          title: '9.4 / 10 Academic Distinction',
          text: `${data.education?.degree} at ${data.education?.institution} with consistent first-class honours across core CS subjects.`,
        },
        {
          mark: 'II',
          title: 'Cognifyz Industry Internship',
          text: 'Shipped production-grade Spring Boot + SQL modules with role-based access control and clean REST APIs.',
        },
        {
          mark: 'III',
          title: 'Embedded & IoT · ADPList Appreciation',
          text: 'Certified in Embedded Systems & IoT (Enthu Tech) and recognized with an ADPList Appreciation certificate.',
        },
      ],
      figuresEyebrow: 'DAY 01 · ROMAN CATALOGUE SPECSHEET',
      figuresHeading: 'AUDITED BY THE NUMBERS.',
      figures: [
        {
          n: 'I',
          value: data.education?.cgpa || '9.4',
          suffix: ' / 10',
          label: 'CUMULATIVE GPA',
          note: `${data.education?.degree} at ${data.education?.institution}, Chennai (${data.education?.period}).`,
        },
        {
          n: 'II',
          value: String(projects.length + capstones.length),
          suffix: '+ BUILDS',
          label: 'SHIPPED SYSTEMS',
          note: 'Full-stack applications, decoupled cloud compilers, 3D telemetry dashboards, and CS capstones.',
        },
        {
          n: 'III',
          value: String(credentials.length),
          suffix: ' HONOURS',
          label: 'AWARDS & CERTIFICATIONS',
          note: 'Includes Tamil Thai Foundation Best Student Award, Oracle SQL, Embedded & IoT, and ADPList Appreciation.',
        },
        {
          n: 'IV',
          value: String(experience.length),
          suffix: ' MILESTONES',
          label: 'EXPERIENCE & HACKATHONS',
          note: 'Cognifyz Full-Stack Internship + Cognizant Technoverse Hackathon (GlobalChain 3D).',
        },
      ],
    },

    // Day 11 Iron Temple: Interactive Barbell Stack Loader
    loadBar: {
      id: 'load-bar',
      eyebrow: 'DAY 11 · IRON TEMPLE BARBELL STACK BENCHMARK',
      title: 'LOAD THE ENGINEERING BAR.',
      sub: 'Scroll or click any plate pair on the floor legend to slam weighted engineering domains onto the bar sleeves and flex the shaft.',
      plates: [
        { kg: 25, label: 'JAVA 21 & SPRING BOOT 3', thick: 34, dia: 240, color: '#EC6A2C' },
        { kg: 20, label: 'POSTGRESQL & ORACLE SQL', thick: 28, dia: 220, color: '#E3EDF9' },
        { kg: 15, label: 'REACT 19 + GSAP 60FPS', thick: 24, dia: 196, color: '#A49A74' },
        { kg: 10, label: 'COMPILERS & AUTOMATA', thick: 20, dia: 174, color: '#0E3A4C' },
        { kg: 5, label: 'THREE.JS & VAPI AI', thick: 16, dia: 152, color: '#E3262D' },
      ],
    },

    // Day 18 Cairnline: "Scroll Down, Climb Up" Career & Academic Ascent
    climb: {
      id: 'climb',
      eyebrow: 'DAY 18 · CAIRNLINE ELEVATION ASCENT',
      heading: 'MY JOURNEY · CLIMB TO THE SUMMIT',
      camps: [
        {
          name: 'BASE CAMP · CS ENGINEERING ENROLMENT',
          alt: '1,800 M',
          day: '2023',
          temp: 'SIMATS CHENNAI',
          org: data.education?.institution || 'Saveetha School of Engineering (SIMATS)',
          note: 'Started B.E. in Computer Science & Engineering with a focus on Data Structures, OOP, and Relational Databases.',
        },
        {
          name: 'CAMP II · CORE BACKEND & SQL MASTERY',
          alt: '2,950 M',
          day: '2024',
          temp: 'ORACLE + CISCO',
          org: 'Oracle SQL & Cisco Cybersecurity Certifications',
          note: 'Earned Oracle Certified Professional (SQL) and Cisco Cybersecurity credentials while building full-stack Java apps.',
        },
        {
          name: 'CAMP III · FULL-STACK INTERNSHIP & HONOUR',
          alt: '4,100 M',
          day: '2025',
          temp: 'BEST STUDENT',
          org: 'Cognifyz Technologies & Tamil Thai Foundation',
          note: 'Completed Full-Stack Development Internship (Spring Boot + SQL) and received the Best Student Award 2025.',
        },
        {
          name: 'CAMP IV · COGNIZANT TECHNOVERSE',
          alt: '4,880 M',
          day: '2026',
          temp: 'TECHNOVERSE',
          org: 'Cognizant Technoverse Hackathon 2026',
          note: 'Led system architecture for GlobalChain / ChainOps (3D cascading supply-chain disruption simulator).',
        },
        {
          name: 'SUMMIT · PRODUCTION SWE & AI BUILDER',
          alt: '5,364 M',
          day: '2026–2027',
          temp: `${data.education?.cgpa || '9.4'} CGPA`,
          org: `${data.name} · ${data.role}`,
          note: '8+ shipped repositories across Spring Boot microservices, cloud compilers, F1 telemetry, and conversational AI.',
        },
      ],
    },

    // Day 25 Tidemark: 110-Point Morphing SVG Waveform + Ruled Ledger
    tidemarkLevels: {
      id: 'levels',
      eyebrow: 'DAY 25 · TIDEMARK 110-PT MORPHING WAVEFORM',
      title: 'THE ARCHITECTURE GROWS WITH YOU.',
      copy: 'Click any engineering tier on the right ledger to morph the real-time mathematical waveform from foundational APIs up to autonomous multi-service orchestration.',
      items: [
        {
          n: 'I',
          name: 'Clean Relational & REST Foundations',
          line: 'Normalized PostgreSQL/Oracle schemas, strict DTO contracts, and stateless JWT + RBAC authentication guards.',
          does: 'JAVA 21 · SPRING BOOT 3',
        },
        {
          n: 'II',
          name: 'Decoupled Cloud Microservices',
          line: 'Isolated execution sandboxes and multi-service backend engines (eDonorNet, CodeCompiler AI, View Expenses).',
          does: 'DOCKER · REST · JPA',
        },
        {
          n: 'III',
          name: '60fps Telemetry & 3D WebGL Interfaces',
          line: 'Scroll-scrubbed GSAP timelines, normalized SVG F1 circuits, and interactive Three.js supply-chain globes.',
          does: 'REACT 19 · GSAP · THREE.JS',
        },
        {
          n: 'IV',
          name: 'Conversational AI & Compiler Tooling',
          line: 'Real-time Vapi voice agent orchestration, AST/CFG compiler visualizations, and formal automata engines.',
          does: 'VAPI AI · AST · AUTOMATA',
        },
      ],
    },

    // Day 4 Circuit Square: Light-Spill Domain Directory
    circuitDirectory: {
      id: 'directory',
      eyebrow: 'DAY 04 · CIRCUIT SQUARE DOMAIN DIRECTORY',
      heading: 'FOUR ENGINEERING WINGS.',
      sub: 'HOVER ANY FLOOR TO SPILL LIGHT ACROSS THE ROW & INSPECT THE ACTIVE REPOSITORY COUNT.',
      rows: [
        {
          no: 'WING 01',
          title: 'Enterprise Java & Spring Boot',
          note: 'Layered MVC backends, Spring Data JPA, JWT security, PostgreSQL & Oracle SQL.',
          light: 'EMBER CORE',
          count: 'eDonorNet · Cognifyz · View Expenses',
          tags: ['JAVA 21', 'SPRING BOOT 3', 'POSTGRESQL'],
          href: projects[0]?.live || data.github,
        },
        {
          no: 'WING 02',
          title: '60fps Interactive Web & 3D Telemetry',
          note: 'GSAP ScrollTrigger, Lenis smooth scroll, Three.js globes, and F1 SVG telemetry.',
          light: 'SKY OPTIC',
          count: 'F1 Paddock · ChainOps 3D · Portfolio',
          tags: ['REACT 19', 'GSAP', 'THREE.JS'],
          href: projects[1]?.live || data.github,
        },
        {
          no: 'WING 03',
          title: 'Cloud Compilers & CS Capstones',
          note: 'Multi-language execution engines, DFA/NFA/PDA automata simulators, and AST visualizers.',
          light: 'KHAKI LAB',
          count: 'CodeCompiler AI · Automata Lab · Compile Craft',
          tags: ['TYPESCRIPT', 'COMPILERS', 'AUTOMATA'],
          href: projects[2]?.live || data.github,
        },
        {
          no: 'WING 04',
          title: 'Verified Credentials & Hackathons',
          note: 'Best Student Award 2025, Oracle SQL, Embedded & IoT, ADPList Appreciation, Cognizant Technoverse.',
          light: 'TEAL VAULT',
          count: `${credentials.length} Verified Honours`,
          tags: ['9.4 CGPA', 'ORACLE SQL', 'BEST STUDENT'],
          href: data.linkedin,
        },
      ],
    },

    // Day 18 Cairnline: Giant Rotating Orbital Project Arc
    trekArc: {
      id: 'trek-arc',
      eyebrow: 'DAY 18 · CAIRNLINE ORBITAL PROJECT ARC',
      heading: 'SPIN THE PROJECT ORBIT.',
      lede: 'Click any orb on the right-hand orbital ring to rotate the archive and inspect live deployment telemetry.',
      items: allProjects.slice(0, 6).map((p, i) => ({
        n: p.name,
        r: p.badge || (p.tech || []).slice(0, 2).join(' · '),
        days: `BUILD 0${i + 1}`,
        lvl: (p.tech || ['FULL-STACK'])[0],
        alt: p.live ? 'LIVE DEPLOY' : 'GITHUB REPO',
        lede: p.solved || p.pitch,
        stack: p.tech || ['Java', 'React', 'SQL'],
        href: p.live || p.repos?.[0]?.url || p.repo || data.github,
      })),
    },

    // Day 17 Pulp Fresh + Day 14 Coral Bay: Ruled Chronological Step Ledger (Schooling to SIMATS)
    journey: {
      id: 'journey',
      eyebrow: 'MY JOURNEY · SCHOOLING TO SIMATS',
      heading: 'FROM SCHOOLING\nTO SIMATS.',
      steps:
        Array.isArray(data.journey) && data.journey.length
          ? data.journey
          : [
              {
                id: 'schooling',
                word: 'SCHOOLING',
                title: 'Secondary Schooling (Class X)',
                institution: 'Telangana State Board (SSC)',
                period: '10 / 10 CGPA',
                badge: '10 CGPA',
                stamp: 'STEP 01 · 10 CGPA',
                summary: 'Achieved a perfect 10 / 10 CGPA under the Telangana State Board with strong STEM fundamentals.',
                note: 'Completed Secondary Schooling under the Telangana State Board (SSC) with a perfect 10 CGPA—building early discipline in Mathematics, Science, and analytical problem-solving.',
                tags: ['Telangana State Board', '10 CGPA', 'Mathematics & Science'],
              },
              {
                id: 'intermediate',
                word: '12TH BOARD',
                title: 'Higher Secondary (Class XII · MPC)',
                institution: 'Telangana State Board (Intermediate)',
                period: '966 / 1000',
                badge: '966 / 1000',
                stamp: 'STEP 02 · 966 / 1000',
                summary: 'Scored 966 / 1000 (96.6%) in Telangana State Board MPC—Mathematics, Physics & Chemistry.',
                note: 'Completed 12th Board (Intermediate MPC) under the Telangana State Board with a 966 / 1000 score, sharpening quantitative speed and analytical foundations ahead of Computer Science engineering.',
                tags: ['Telangana State Board', '966 / 1000', 'MPC Stream'],
              },
              {
                id: 'simats',
                word: 'SIMATS CSE',
                title: data.education?.degree || 'B.E. Computer Science & Engineering',
                institution: `${data.education?.institution || 'Saveetha School of Engineering (SIMATS)'}, ${data.education?.location || 'Chennai'}`,
                period: data.education?.period || '2023 – 2027',
                badge: `${data.education?.cgpa || '9.4'} CGPA`,
                stamp: `STEP 03 · ${data.education?.cgpa || '9.4'} CGPA`,
                summary: `Maintaining a ${data.education?.cgpa || '9.4'} / 10 CGPA across Data Structures, OOP, DBMS, Operating Systems, and Compilers.`,
                note: 'Transitioned from school fundamentals to full-stack & backend systems engineering at SIMATS—shipping Java 21, Spring Boot 3, PostgreSQL, and React applications.',
                tags: ['SIMATS', `${data.education?.cgpa || '9.4'} CGPA`, 'Java 21', 'DBMS & DSA'],
              },
              {
                id: 'industry-honours',
                word: 'CAREER READY',
                title: 'Internship, Hackathons & Honours',
                institution: 'Cognifyz · Cognizant Technoverse · Tamil Thai Foundation',
                period: '2025 – 2026',
                badge: 'BEST STUDENT',
                stamp: 'STEP 04 · VERIFIED',
                summary: 'Delivered production Spring Boot APIs, built at Cognizant Technoverse, and won Best Student 2025.',
                note: 'Applied classroom mastery in real industry environments: Cognifyz Full-Stack Internship, Oracle SQL certification, Cognizant Technoverse Hackathon, ADPList Appreciation, and Best Student Award 2025.',
                tags: ['Cognifyz Intern', 'Oracle SQL', 'Best Student 2025'],
              },
            ],
    },

    // Day 1 Meridian Watch Brand: Expanding Certificate Case Row
    certificates: {
      id: 'certificates',
      eyebrow: 'VERIFIED ACCREDITATIONS · CERTIFICATES',
      heading: 'CERTIFICATES.',
      filters: ['ALL', 'DATABASE', 'FULL-STACK', 'AI & IOT'],
      items: credentials
        .filter((c) => (c.type || '').toUpperCase() !== 'AWARD')
        .map((c) => {
          const titleLower = `${c.title} ${c.shortTitle || ''} ${c.issuer || ''}`.toLowerCase();
          let category = 'FULL-STACK';
          let skills = ['Software Engineering', 'Clean Architecture', 'Verified'];
          if (titleLower.includes('sql') || titleLower.includes('oracle') || titleLower.includes('database')) {
            category = 'DATABASE';
            skills = ['Oracle SQL', 'Relational Schemas', 'Query Optimization'];
          } else if (titleLower.includes('ai') || titleLower.includes('iot') || titleLower.includes('embedded')) {
            category = 'AI & IOT';
            skills = titleLower.includes('iot')
              ? ['Embedded Systems', 'IoT Protocols', 'Hardware Interfacing']
              : ['Applied AI', 'Model Workflows', 'Python'];
          } else {
            skills = ['Spring Boot', 'REST APIs', 'Full-Stack Web'];
          }
          return {
            ...c,
            category,
            skills,
          };
        }),
    },

    // Day 16 Kanak Hallmark + Reviews: Seal Crest & Animated Highlight Honour & Certificate Cards
    achievements: {
      id: 'achievements',
      eyebrow: 'HONOURS, CERTIFICATIONS & RECOGNITION',
      heading: 'ACHIEVEMENTS\n& CERTIFICATES.',
      sub: 'Academic awards, verified certifications (Oracle SQL, Embedded Systems & IoT, ADPList Appreciation), and hackathon builds.',
      ringText: `BEST STUDENT 2025 · ${data.education?.cgpa || '9.4'} CGPA · ORACLE SQL · ADPLIST · `,
      sealTop: 'SIMATS CGPA',
      sealValue: data.education?.cgpa || '9.4',
      sealBottom: 'BEST STUDENT',
      filters: ['ALL', 'HONOURS', 'CERTIFICATIONS'],
      items:
        Array.isArray(data.achievements) && data.achievements.length
          ? data.achievements
          : [
              {
                id: 'ach-best-student',
                roman: 'I',
                category: 'HONOURS',
                title: credentials[0]?.title || 'Best Student Award 2025',
                badge: 'HONOUR · 2025',
                year: credentials[0]?.year || '2025',
                issuer: credentials[0]?.issuer || 'Tamil Thai Foundation for Academic Excellence',
                desc: 'Awarded Best Student Award 2025 for outstanding academic consistency, technical leadership, and campus contribution.',
                highlight: 'Best Student Award 2025',
                link: credentials[0]?.link || data.linkedin,
                linkLabel: 'VERIFY ON LINKEDIN ↗',
              },
              {
                id: 'ach-cgpa',
                roman: 'II',
                category: 'HONOURS',
                title: `${data.education?.cgpa || '9.4'} / 10.0 Cumulative CGPA`,
                badge: 'ACADEMIC DISTINCTION',
                year: data.education?.period || '2023 – 2027',
                issuer: data.education?.institution || 'Saveetha School of Engineering (SIMATS)',
                desc: `Sustained a ${data.education?.cgpa || '9.4'} / 10 cumulative CGPA across core Computer Science coursework in DSA, DBMS, OOP, and Compiler Design.`,
                highlight: `${data.education?.cgpa || '9.4'} / 10 cumulative CGPA`,
                link: data.linkedin,
                linkLabel: 'VERIFY ON LINKEDIN ↗',
              },
              {
                id: 'ach-technoverse',
                roman: 'III',
                category: 'HONOURS',
                title: 'Cognizant Technoverse Hackathon',
                badge: 'NATIONAL HACKATHON · 2026',
                year: '2026',
                issuer: 'Cognizant · Team Algorithmic',
                desc: 'Lead Systems Architect for GlobalChain / ChainOps, a NetworkX & 3D Three.js cascading supply-chain disruption simulator.',
                highlight: 'GlobalChain / ChainOps',
                link: data.github,
                linkLabel: 'VIEW ON GITHUB ↗',
              },
              {
                id: 'ach-oracle-sql',
                roman: 'IV',
                category: 'CERTIFICATIONS',
                title: 'Oracle SQL Certification',
                badge: 'CERTIFIED · ORACLE',
                year: '2025',
                issuer: 'Oracle Database Management Professional',
                desc: 'Verified Oracle SQL certification covering relational schema design, query optimization, joins, and transactional integrity.',
                highlight: 'Oracle SQL certification',
                link: data.linkedin,
                linkLabel: 'SEE CERTIFICATE ON LINKEDIN ↗',
              },
              {
                id: 'ach-embedded-iot',
                roman: 'V',
                category: 'CERTIFICATIONS',
                title: 'Embedded Systems & IoT',
                badge: 'CERTIFIED · HARDWARE & IOT',
                year: '2024',
                issuer: 'Enthu Technology Solutions',
                desc: 'Completed hands-on Embedded Systems & IoT certification spanning microcontroller interfacing, sensors, and connected hardware.',
                highlight: 'Embedded Systems & IoT certification',
                link: data.linkedin,
                linkLabel: 'SEE CERTIFICATE ON LINKEDIN ↗',
              },
              {
                id: 'ach-adplist',
                roman: 'VI',
                category: 'CERTIFICATIONS',
                title: 'ADPList Appreciation Certificate',
                badge: 'APPRECIATION · ADPLIST',
                year: '2025',
                issuer: 'ADPList',
                desc: 'Recognized with an ADPList Appreciation certificate for active mentorship sessions, peer learning, and community contribution.',
                highlight: 'ADPList Appreciation certificate',
                link: data.linkedin,
                linkLabel: 'SEE CERTIFICATE ON LINKEDIN ↗',
              },
            ],
      metrics: [
        { value: `${data.education?.cgpa || '9.4'} / 10`, label: 'SIMATS B.E. CSE CGPA' },
        { value: '2025', label: 'BEST STUDENT AWARD' },
        { value: 'ORACLE', label: 'SQL CERTIFIED' },
        { value: 'ADPLIST', label: 'APPRECIATION & IOT CERT' },
      ],
    },
  };
}

export function buildProfileConfig(personaId, data) {
  const id = personaId || 'visitor';
  const projects = data.projects || [];
  const credentials = data.credentials || [];
  const experience = data.experience || [];
  const skills = data.skills || [];
  const capstones = data.capstones || [];
  const collab = data.collabInterests || [];

  const crossRef = buildCrossRefModules(
    data,
    projects,
    credentials,
    experience,
    skills,
    capstones,
    collab
  );

  // Shared hero split words: "YASHWANTH" (left) + "VARMA" (right)
  const wordTop = 'Racharla';
  const wordLeft = (data.firstName || 'YASHWANTH').toUpperCase();
  const wordRight = 'VARMA';

  const heroEyebrow = [
    'SAVEETHA SCHOOL OF ENGINEERING · CLASS OF 2027',
    'B.E. COMPUTER SCIENCE · SIMATS · 2027',
    'BACKEND ENGINEER · CHENNAI, INDIA',
  ];

  const heroLede = 'Backend engineer building scalable systems with Java, Spring Boot & PostgreSQL. 9.4 CGPA';

  // ── 1. HR PROFILE ──────────────────────────────────────────────────────────
  if (id === 'hr') {
    const internshipIds = new Set(['cognifyz', 'eduversity', 'tradeworksai']);
    const defaultInternships = [
      {
        id: 'tradeworksai',
        role: 'Mobile App Developer Intern',
        company: 'TradeworksAI',
        type: 'Remote · US-Based Startup',
        period: 'Internship',
        tools: ['Flutter', 'Dart', 'Google Cloud', 'Codemagic', 'CI/CD', 'Mobile Development'],
        bullets: [
          'Building the mobile products of a US-based startup, shipping to both Android and iOS from a single Flutter codebase.',
          'Developed TradeworksOne, the organization’s official mobile app, and built TradeworksSelect, the contractor partner app.',
          'Set up CI/CD build pipelines with Codemagic and managed iOS releases through App Store Connect.',
          'Worked with Google Cloud services to support app functionality.',
        ],
      },
      {
        id: 'eduversity',
        role: 'Artificial Intelligence Intern',
        company: 'Edu-versity',
        type: 'Remote',
        period: '2024',
        tools: ['Artificial Intelligence', 'Machine Learning', 'Python'],
        bullets: [
          'Completed hands-on Artificial Intelligence internship training, applying core AI and machine learning workflows to structured problem statements.',
          'Built and evaluated foundational ML pipelines and Python-based prototypes leading to the Edu-versity AI Internship Certificate.',
        ],
      },
      {
        id: 'cognifyz',
        role: 'Full Stack Development Intern',
        company: 'Cognifyz Technologies',
        type: 'Remote',
        period: 'May 2025 – June 2025',
        tools: ['Spring Boot', 'JDBC', 'Thymeleaf', 'REST APIs', 'RBAC'],
        bullets: [
          'Built full-stack web applications using Spring Boot, JDBC, and Thymeleaf, implementing a clean layered architecture across controller, service, and repository layers.',
          'Designed and implemented RESTful APIs for application modules, enabling efficient communication between frontend and backend services.',
          'Implemented secure user authentication and role-based access control, improving application security and user management.',
        ],
      },
    ];

    const hrInternships = defaultInternships.map((def) => {
      const saved = experience.find(
        (e) => e.id === def.id || (e.company || '').toLowerCase().includes(def.company.toLowerCase().split(' ')[0])
      );
      if (!saved || !internshipIds.has(def.id)) return def;
      return {
        ...def,
        ...saved,
        id: def.id,
      };
    });

    const hrCards = hrInternships.map((e, i) => {
      const v = expVisuals(e, i);
      return {
        id: e.id,
        type: 'INTERNSHIP',
        name: e.company,
        company: e.company,
        role: e.role,
        mode: e.type || 'Remote',
        period: e.period,
        sub: `${e.role} · ${e.period}`,
        word: e.company.split(' ')[0].toUpperCase(),
        tag: 'INTERNSHIP',
        bullets: e.bullets || [],
        tags: e.tools || [],
        note: (e.bullets || []).join(' '),
        meta: e.period,
        hex: HEXES[i % HEXES.length],
        front: v.front,
        back: v.back,
        href: '#lineup',
      };
    });

    return {
      ...crossRef,
      id: 'hr',
      label: 'HR & People Desk',
      sections: [
        'hero',
        'lineup',
        'journey',
        'achievements',
        'join',
      ],
      nav: [
        { href: '#lineup', label: 'Experience' },
        { href: '#journey', label: 'My Journey' },
        { href: '#achievements', label: 'Achievements' },
        { href: '#join', label: 'Mail Me' },
      ],
      hero: {
        wordTop,
        wordLeft,
        wordRight,
        tag: `${data.education?.institution || 'SIMATS'} · ${data.education?.period || '2023–2027'}`,
        eyebrow: heroEyebrow,
        lede: heroLede,
        cards: hrCards,
        ctaHref: data.resumeUrl || '/resume.pdf',
        ctaLabel: 'Resume',
      },
      lineup: {
        ghost: 'INTERNSHIPS · EXPERIENCE',
        tag: 'VERIFIED INTERNSHIP',
        ctaLabel: 'Inspect Record',
        items: hrCards,
      },
      clock: {
        eyebrow: `${data.education?.institution} · ${data.education?.degree} · Graduating 2027`,
        heading: 'Academic & Career Track',
        units: [
          { label: 'CGPA (×10)', value: Math.round(parseFloat(data.education?.cgpa || '9.4') * 10), digits: 2 },
          { label: 'Internships', value: experience.length, digits: 2 },
          { label: 'Awards & Certs', value: credentials.length, digits: 2 },
          { label: 'Cohort Year', value: 27, digits: 2 },
        ],
        note: `${data.summary}`,
      },
      print: {
        eyebrow: 'My Journey · 4 Career Milestones',
        heading: 'Built\nstep by step',
        boardTop: 'JOURNEY',
        boardMid: '9.4 CGPA',
        boardBot: `${(data.education?.institution || 'SIMATS').toUpperCase()} · CHENNAI`,
        garmentImg: hrCards[0]?.front,
        steps: [
          {
            t: `${data.education?.degree} (${data.education?.cgpa} CGPA)`,
            s: `${data.education?.institution}, ${data.education?.location} (${data.education?.period}). Top academic distinction.`,
            ink: '#F6F6F4',
            name: 'Academic Excellence',
          },
          {
            t: experience[0]?.role || 'Full Stack Development Intern',
            s: `${experience[0]?.company || 'Cognifyz Technologies'} (${experience[0]?.period || '2025'}): Built layered Spring Boot + SQL web modules with RBAC security.`,
            ink: '#EC6A2C',
            name: 'Industry Internship',
          },
          {
            t: 'Cognizant Technoverse Hackathon',
            s: 'Cognizant Technoverse 2026 (GlobalChain / ChainOps 3D supply-chain disruption simulator).',
            ink: '#8C8260',
            name: 'Hackathon Architecture',
          },
          {
            t: credentials[0]?.title || 'Best Student Award 2025',
            s: `Awarded by ${credentials[0]?.issuer || 'Tamil Thai Foundation for Academic Excellence'}.`,
            ink: '#0E0F11',
            name: 'Best Student Honour',
          },
        ],
      },
      fabric: {
        eyebrow: 'Work Experience · Cognifyz Technologies',
        heading: 'Layered.\nAccountable.',
        image: makeMacroBlueprintSvg('COGNIFYZ INTERNSHIP // WORK ETHIC & DELIVERY', 'MAY 2025 – JUNE 2025 · REMOTE'),
        callouts: [
          { id: 'weight', label: 'Spring Boot', sub: 'Controller · Service · Repo', x: 0.36, y: 0.34, side: 'l' },
          { id: 'rib', label: 'RBAC Auth', sub: 'Secure roles & sessions', x: 0.78, y: 0.28, side: 'r' },
          { id: 'stitch', label: 'REST APIs', sub: 'Clean module contracts', x: 0.52, y: 0.66, side: 'r' },
          { id: 'hood', label: '9.4 CGPA', sub: 'Consistent execution', x: 0.2, y: 0.74, side: 'l' },
        ],
      },
      fit: {
        eyebrow: 'Candidate Evaluation · HR Fit',
        heading: 'Ready from\nday one',
        image: hrCards[0]?.front,
        unit: '%',
        note: 'Verified academic record (9.4 CGPA), completed industry internship, and immediate readiness for 2026/2027 SWE & Backend roles.',
        tabs: [
          {
            key: 'WORK ETHIC',
            rows: [
              { k: 'r1', label: 'Ownership', value: 96 },
              { k: 'r2', label: 'Delivery', value: 95 },
              { k: 'r3', label: 'Teamwork', value: 94 },
            ],
          },
          {
            key: 'ACADEMIC',
            rows: [
              { k: 'r1', label: 'CGPA (9.4)', value: 94 },
              { k: 'r2', label: 'CS Core', value: 95 },
              { k: 'r3', label: 'DBMS / SQL', value: 96 },
            ],
          },
          {
            key: 'EXPERIENCE',
            rows: [
              { k: 'r1', label: 'Spring Boot', value: 92 },
              { k: 'r2', label: 'REST APIs', value: 94 },
              { k: 'r3', label: 'Security', value: 90 },
            ],
          },
          {
            key: 'LEADERSHIP',
            rows: [
              { k: 'r1', label: 'Hackathons', value: 95 },
              { k: 'r2', label: 'Mentoring', value: 90 },
              { k: 'r3', label: 'Communication', value: 94 },
            ],
          },
        ],
      },
      featured: {
        eyebrow: 'Awards & Verified Credentials',
        heading: 'Recognised.\nVerified.',
        cards: hrCards.map((c) => ({
          drop: c.tag,
          name: c.name,
          meta: c.sub,
          stamp: 'VERIFIED',
          img: c.front,
          href: c.href,
        })),
      },
      join: {
        eyebrow: 'HR & People Desk · Direct Mail',
        heading: 'Join the\nline',
        sub: `Reach ${data.name} directly for campus/lateral interviews, internship conversions, or HR verification. One click dispatches to ${data.email}.`,
        btnLabel: 'Send HR Dispatch',
        sentLabel: "Dispatched to Yashwanth ✓",
        ticketLines: [
          'YASHWANTH VARMA · HR DOSSIER',
          '---------------------------',
          'CANDIDATE ...... Yashwanth Varma R',
          `CGPA ........... ${data.education?.cgpa || '9.4'} / 10.0`,
          'INTERNSHIP ..... TradeworksAI',
          'HONOUR ......... BEST STUDENT',
          '---------------------------',
        ],
        queueNum: 0,
        queueSub: 'HR PRIORITY · DIRECT INBOX',
      },
    };
  }

  // ── 2. RECRUITER PROFILE ───────────────────────────────────────────────────
  if (id === 'recruiter') {
    const recProjects = projects.map((p, i) => {
      const v = projVisuals(p, i);
      return {
        ...p,
        front: v.front,
        back: v.back,
        hex: HEXES[i % HEXES.length],
        word: p.word || p.name.split(' ')[0].toUpperCase(),
        note: `${p.pitch} Built with ${(p.tech || []).join(', ')}.`,
        meta: p.badge,
      };
    });

    const shopTiles = [
      ...recProjects.slice(0, 4).map((p) => ({
        name: p.name,
        sub: p.badge,
        meta: 'LIVE DEMO + GITHUB',
        front: p.front,
        back: p.back,
        href: p.live || p.repos?.[0]?.url || data.github,
      })),
      ...credentials.slice(0, 4).map((c, i) => {
        const v = credVisuals(c, i);
        return {
          name: c.shortTitle || c.title,
          sub: `${c.issuer} · ${c.year}`,
          meta: `${c.type || 'CERTIFIED'} · VERIFY`,
          front: v.front,
          back: v.back,
          href: c.link || data.linkedin,
        };
      }),
    ];

    return {
      ...crossRef,
      id: 'recruiter',
      label: 'Recruiter Fast-Scan',
      sections: [
        'hero',
        'lineup',
        'departureBoard',
        'voltStack',
        'circuitDirectory',
        'festiveFan',
        'watchBento',
        'flapBoard',
        'join',
      ],
      nav: [
        { href: '#lineup', label: 'Line-up' },
        { href: '#departures', label: 'Repos & Demos' },
        { href: '#volt-stack', label: 'Case Studies' },
        { href: '#directory', label: 'Domains' },
        { href: '#fan-deck', label: 'Certifications' },
        { href: '#flapboard', label: 'Book Call' },
        { href: '#join', label: 'Mail Me' },
      ],
      hero: {
        wordTop,
        wordLeft,
        wordRight,
        tag: `${data.tagline}`,
        eyebrow: heroEyebrow,
        lede: heroLede,
        cards: recProjects.slice(0, 5),
        ctaHref: '#departures',
        ctaLabel: 'Inspect',
      },
      lineup: {
        ghost: 'PROJECTS · LIVE DEMOS · GITHUB',
        tag: 'PRODUCTION BUILD',
        ctaLabel: 'Open Live Demo',
        items: recProjects.slice(0, 6),
      },
      product: {
        eyebrow: 'Flagship Projects · Live Demos & GitHub',
        items: recProjects.slice(0, 5).map((p) => ({
          id: p.id,
          name: p.name,
          eyebrow: `Project ${p.index} · ${p.badge}`,
          pillMain: (p.tech || []).slice(0, 2).join(' · '),
          pillSub: 'Live + Source',
          hex: p.hex,
          front: p.front,
          back: p.back,
          live: p.live,
          repo: p.repos?.[0]?.url || data.github,
          accordions: [
            ['Engineering Summary', p.solved || p.pitch],
            ['Tech Stack Used', (p.tech || []).join(' · ')],
            [
              'Live Demo & GitHub Links',
              `Live URL: ${p.live || 'Available on GitHub'} | Repository: ${(p.repos || []).map((r) => `${r.label}: ${r.url}`).join(' , ')}`,
            ],
          ],
        })),
        chipsLabel: 'Inspect View',
        chips: [
          { label: 'LIVE', detail: 'Click the primary button below to launch the live deployed application in a new tab.' },
          { label: 'GITHUB', detail: 'Full clean source code, README documentation, and commit history available on GitHub.' },
          { label: 'STACK', detail: 'Java 21, Spring Boot 3, Spring Data JPA, PostgreSQL, JWT, React 19, TypeScript, GSAP.' },
          { label: 'RESUME', detail: 'Download the 1-page ATS-verified PDF resume directly from the top-right menu or footer.' },
        ],
        ctaText: 'Shortlist & Open Live Demo',
        ctaDoneText: 'Shortlisted in Bag ✓',
        alsoHeading: 'More Shipped Work & Capstones',
        also: [
          ...recProjects.slice(1, 5).map((p) => ({
            name: p.name,
            meta: p.badge,
            stars: 5,
            front: p.front,
            back: p.back,
            href: p.live || p.repos?.[0]?.url,
          })),
        ],
      },
      shop: {
        heading: 'Projects &\nCredentials',
        sub: 'Eight verified tiles: 4 flagship repositories + 4 industry certifications & honours. Hover any tile to inspect the spec sheet.',
        tiles: shopTiles,
      },
      fit: {
        eyebrow: 'Technical Skill Match · Recruiter Matrix',
        heading: ' Core stack,\nverified',
        image: recProjects[0]?.front,
        unit: '%',
        note: 'Backed by Oracle SQL Professional Certification, Cognifyz Full-Stack Internship, and 9.4/10 CS CGPA.',
        tabs: skills.slice(0, 4).map((s) => ({
          key: s.category.split(' ')[0].toUpperCase(),
          rows: (s.items || []).slice(0, 3).map((item, idx) => ({
            k: `r${idx}`,
            label: item,
            value: 95 - idx * 3,
          })),
        })),
      },
      clock: {
        eyebrow: 'Recruiter Fast-Scan · Verified Evidence',
        heading: 'By the numbers',
        units: [
          { label: 'CGPA (×10)', value: Math.round(parseFloat(data.education?.cgpa || '9.4') * 10), digits: 2 },
          { label: 'Live Projects', value: projects.length, digits: 2 },
          { label: 'Certifications', value: credentials.length, digits: 2 },
          { label: 'Internships', value: experience.length, digits: 2 },
        ],
        note: `Available for Software Engineer / Backend / Full-Stack roles · ${data.location} · ${data.email}`,
      },
      join: {
        eyebrow: 'Recruiter Line · Direct Interview Dispatch',
        heading: 'Join the\nline',
        sub: `Hiring for SWE, Backend (Java/Spring Boot), or Full-Stack roles? Drop your email below to connect with ${data.name} immediately.`,
        btnLabel: 'Request Resume / Call',
        sentLabel: "Dispatched to Yashwanth ✓",
        ticketLines: [
          'YASHWANTH VARMA · RECRUITER',
          '---------------------------',
          'ROLE ........... SWE / BACKEND',
          'STACK .......... JAVA · SPRING',
          `CGPA ........... ${data.education?.cgpa || '9.4'} / 10.0`,
          'RESUME ......... /RESUME.PDF',
          '---------------------------',
        ],
        queueNum: 0,
        queueSub: 'RECRUITER FAST-TRACK',
      },
    };
  }

  // ── 3. DEVELOPER PROFILE ───────────────────────────────────────────────────
  if (id === 'developer') {
    const devProjects = [
      ...projects.map((p, i) => {
        const v = projVisuals(p, i);
        return {
          ...p,
          front: v.front,
          back: v.back,
          hex: HEXES[i % HEXES.length],
          word: p.word || p.name.split(' ')[0].toUpperCase(),
          note: p.solved || p.pitch,
          meta: (p.tech || []).slice(0, 3).join(' · '),
        };
      }),
      ...capstones.map((c, i) => {
        const v = makeCutoutSvg(
          {
            index: `C${i + 1}`,
            title: c.name,
            subtitle: 'CS CAPSTONE',
            badge: (c.tech || ['TYPESCRIPT', 'COMPILERS']).slice(0, 2).join(' · '),
            tags: c.tech || ['AUTOMATA', 'AST', 'COMPILERS', 'TYPESCRIPT'],
            detail: c.pitch,
            tone: TONES[(i + 3) % TONES.length],
            stamp: 'OPEN SOURCE',
          },
          'front'
        );
        const vb = makeCutoutSvg(
          {
            index: `C${i + 1}`,
            title: c.name,
            subtitle: 'CAPSTONE SOURCE',
            badge: c.repo,
            tags: c.tech || ['AUTOMATA', 'AST', 'COMPILERS', 'TYPESCRIPT'],
            detail: c.pitch,
            tone: TONES[(i + 3) % TONES.length],
            stamp: 'GITHUB REPO',
          },
          'back'
        );
        return {
          id: c.id,
          index: `C${i + 1}`,
          name: c.name,
          word: c.name.split(' ')[0].toUpperCase(),
          badge: (c.tech || ['Compiler / Automata']).slice(0, 2).join(' · '),
          pitch: c.pitch,
          solved: c.pitch,
          tech: c.tech || ['TypeScript', 'Compiler Design', 'Formal Languages'],
          live: c.repo,
          repos: [{ label: 'Source', url: c.repo }],
          front: v,
          back: vb,
          hex: HEXES[(i + 3) % HEXES.length],
          meta: 'CS CAPSTONE · GITHUB',
        };
      }),
    ];

    return {
      ...crossRef,
      id: 'developer',
      label: 'Developer & Architecture Vault',
      sections: [
        'hero',
        'lineup',
        'padLoupe',
        'voltStack',
        'loadBar',
        'tidemarkLevels',
        'flapBoard',
        'shop',
        'join',
      ],
      nav: [
        { href: '#lineup', label: 'Line-up' },
        { href: '#loupe', label: '2.4× Loupe' },
        { href: '#volt-stack', label: 'Tech Stacks' },
        { href: '#load-bar', label: 'Load Bar' },
        { href: '#levels', label: 'Wave Tiers' },
        { href: '#flapboard', label: 'Collab Board' },
        { href: '#shop', label: 'All Repos' },
        { href: '#join', label: 'Mail Me' },
      ],
      hero: {
        wordTop,
        wordLeft,
        wordRight,
        tag: `GITHUB // @${data.githubHandle || 'Yashwanthvarma283'}`,
        eyebrow: heroEyebrow,
        lede: heroLede,
        cards: devProjects.slice(0, 5),
        ctaHref: '#loupe',
        ctaLabel: 'Source',
      },
      lineup: {
        ghost: 'SOURCE CODE · ARCHITECTURE · DEMOS',
        tag: 'OPEN SOURCE & LIVE',
        ctaLabel: 'Inspect Repo',
        items: devProjects.slice(0, 6),
      },
      product: {
        eyebrow: 'Source Code, Tech Stack & Collaboration Explorer',
        items: devProjects.slice(0, 5).map((p) => ({
          id: p.id,
          name: p.name,
          eyebrow: `Repo ${p.index} · ${(p.tech || []).slice(0, 3).join(' · ')}`,
          pillMain: p.badge,
          pillSub: 'Source + Live',
          hex: p.hex,
          front: p.front,
          back: p.back,
          live: p.live,
          repo: p.repos?.[0]?.url || data.github,
          accordions: [
            ['System Architecture & What It Solved', p.solved || p.pitch],
            ['Full Tech Stack', (p.tech || []).join(' · ')],
            [
              'Repositories & Live Deployment',
              `${(p.repos || []).map((r) => `${r.label}: ${r.url}`).join(' | ')} — Live: ${p.live || 'N/A'}`,
            ],
          ],
        })),
        chipsLabel: 'Collab Interest Tabs',
        chips: (collab.length ? collab : [
          { tab: 'Backend & AI', title: 'Distributed Backends', desc: 'Java 21, Spring Boot 3, PostgreSQL, Vapi AI agents.' },
          { tab: 'Open Source', title: 'Compilers & Tooling', desc: 'CodeCompiler AI, Automata Lab Pro, Compile Craft.' },
          { tab: '60fps Web', title: 'GSAP + Three.js', desc: 'Scroll-scrubbed timelines & 3D telemetry.' },
          { tab: 'Hackathons', title: 'Rapid Prototyping', desc: 'National hackathon architecture & full-stack execution.' },
        ]).map((c) => ({
          label: c.tab,
          detail: `${c.title}: ${c.desc} ${c.lookingFor ? `(${c.lookingFor})` : ''}`,
        })),
        ctaText: 'View GitHub Repository',
        ctaDoneText: 'Repo Bookmarked ✓',
        alsoHeading: 'Capstones & Multi-Service Repos',
        also: devProjects.slice(3, 7).map((p) => ({
          name: p.name,
          meta: p.badge,
          stars: 5,
          front: p.front,
          back: p.back,
          href: p.repos?.[0]?.url || p.live,
        })),
      },
      print: {
        eyebrow: 'The Signature · 4-Layer System Architecture',
        heading: 'Pull\nthe stack',
        boardTop: 'SPRING 3',
        boardMid: 'JAVA 21 · SQL',
        boardBot: 'CONTROLLER · SERVICE · JPA · REACT',
        garmentImg: devProjects[0]?.back,
        steps: [
          {
            t: '01 · REST Controller & DTO Contract',
            s: 'Clean request validation, stateless endpoints, and strict separation from domain entities.',
            ink: '#F6F6F4',
            name: 'Controller Layer',
          },
          {
            t: '02 · Domain Service & RBAC Guard',
            s: 'Business rules isolated in service beans with JWT authentication and role-based access control.',
            ink: '#EC6A2C',
            name: 'Service + JWT Layer',
          },
          {
            t: '03 · Spring Data JPA & PostgreSQL',
            s: 'Hibernate ORM mappings, indexed relational queries, and transactional integrity.',
            ink: '#8C8260',
            name: 'Persistence Layer',
          },
          {
            t: '04 · 60fps React + GSAP Client',
            s: 'Hardware-accelerated ScrollTrigger timelines, Lenis smooth scroll, and zero-jank UI.',
            ink: '#0E0F11',
            name: 'Client Engine',
          },
        ],
      },
      fabric: {
        eyebrow: 'Under the Hood · Engineering Callouts',
        heading: 'Clean code.\nNo shortcuts.',
        image: makeMacroBlueprintSvg('SYSTEM ARCHITECTURE // CODE ANATOMY', 'SPRING BOOT 3 · POSTGRESQL · REACT 19 · GSAP'),
        callouts: [
          { id: 'weight', label: 'Java 21 + Spring', sub: 'Layered REST backend', x: 0.36, y: 0.34, side: 'l' },
          { id: 'rib', label: 'JWT + RBAC', sub: 'Stateless auth guard', x: 0.78, y: 0.28, side: 'r' },
          { id: 'stitch', label: 'PostgreSQL', sub: 'Relational JPA schema', x: 0.52, y: 0.66, side: 'r' },
          { id: 'hood', label: '60fps GSAP', sub: 'Lenis + ScrollTrigger', x: 0.2, y: 0.74, side: 'l' },
        ],
      },
      looks: {
        eyebrow: 'Curated Tech Stacks · Stack Fan-Out',
        subSuffix: 'three core pillars, one architecture',
        groups: [
          {
            name: 'Backend & Cloud Core',
            pieces: [
              { id: 'b1', name: 'Java 21 + Spring Boot 3', meta: 'REST APIs · MVC', img: devProjects[0]?.front, look: '-170,-30,-6' },
              { id: 'b2', name: 'PostgreSQL + JPA', meta: 'Hibernate · SQL', img: devProjects[2]?.front || devProjects[0]?.back, look: '40,30,4' },
              { id: 'b3', name: 'JWT + Microservices', meta: 'Auth · Compiler API', img: devProjects[4]?.front || devProjects[0]?.front, look: '250,-90,9' },
            ],
          },
          {
            name: 'Creative Frontend & AI',
            pieces: [
              { id: 'f1', name: 'React 19 + TypeScript', meta: 'Vite · Tailwind', img: devProjects[1]?.front, look: '-190,-60,5' },
              { id: 'f2', name: 'GSAP + Three.js', meta: '60fps Scroll + 3D', img: devProjects[3]?.front, look: '20,40,-4' },
              { id: 'f3', name: 'Vapi AI + Supabase', meta: 'Voice Agent · RLS', img: devProjects[5]?.front || devProjects[1]?.back, look: '230,-70,-8' },
            ],
          },
        ],
      },
      shop: {
        heading: 'All Repos &\nCapstones',
        sub: 'Eight engineering builds & CS capstones. Hover any tile to flip to its architecture spec sheet; click to open GitHub or Live Demo.',
        tiles: devProjects.slice(0, 8).map((p) => ({
          name: p.name,
          sub: (p.tech || []).slice(0, 3).join(' · '),
          meta: p.live ? 'GITHUB + LIVE DEMO' : 'OPEN SOURCE REPO',
          front: p.front,
          back: p.back,
          href: p.repos?.[0]?.url || p.live || data.github,
        })),
      },
      fit: {
        eyebrow: 'Collaboration Interests & Stack Depth',
        heading: 'Open to\nbuild',
        image: devProjects[1]?.front,
        unit: '%',
        note: 'Click any Collaboration Tab above to inspect readiness across Backend/AI, Open Source Compilers, 60fps Web, and Hackathons.',
        tabs: [
          {
            key: 'COLLAB',
            rows: (collab.length ? collab : []).slice(0, 3).map((c, i) => ({
              k: `r${i}`,
              label: c.tab,
              value: c.readiness || 95,
            })),
          },
          {
            key: 'BACKEND',
            rows: [
              { k: 'r0', label: 'Spring Boot 3', value: 96 },
              { k: 'r1', label: 'PostgreSQL / SQL', value: 95 },
              { k: 'r2', label: 'REST + JWT', value: 94 },
            ],
          },
          {
            key: 'FRONTEND',
            rows: [
              { k: 'r0', label: 'React + TS', value: 92 },
              { k: 'r1', label: 'GSAP + Lenis', value: 94 },
              { k: 'r2', label: 'Three.js / SVG', value: 88 },
            ],
          },
          {
            key: 'CS CORE',
            rows: [
              { k: 'r0', label: 'Automata / AST', value: 92 },
              { k: 'r1', label: 'OOP + DSA', value: 94 },
              { k: 'r2', label: 'System Design', value: 90 },
            ],
          },
        ],
      },
      join: {
        eyebrow: 'Developer Collab Line · Let’s Build Together',
        heading: 'Join the\nline',
        sub: `Down to collaborate on a hackathon, open-source compiler/AI tool, or distributed backend? Drop your email or GitHub handle below.`,
        btnLabel: 'Send Collab Ping',
        sentLabel: "Collab Ping Sent ✓",
        ticketLines: [
          'YASHWANTH VARMA · DEV LINE',
          '---------------------------',
          'GITHUB ......... @YASHWANTH283',
          'STACK .......... JAVA · REACT',
          'COLLAB ......... OPEN SOURCE',
          'HACKATHONS ..... READY',
          '---------------------------',
        ],
        queueNum: 0,
        queueSub: 'DEV COLLAB · PR PRIORITY',
      },
    };
  }

  // ── 4. VISITOR (& OWNER FULL SHOWCASE) PROFILE ─────────────────────────────
  const visProjects = projects.map((p, i) => {
    const v = projVisuals(p, i);
    return {
      ...p,
      front: v.front,
      back: v.back,
      hex: HEXES[i % HEXES.length],
      word: p.word || p.name.split(' ')[0].toUpperCase(),
      note: p.pitch,
      meta: p.badge,
    };
  });

  const nightSlots = visProjects.slice(0, 6).map((p) => ({
    name: p.name,
    front: p.front,
    back: p.back,
    href: p.live || p.repos?.[0]?.url || data.github,
  }));

  const featuredCards = [
    ...visProjects.map((p) => ({
      drop: `PROJECT ${p.index}`,
      name: p.name,
      meta: p.badge,
      stamp: 'SHIPPED',
      img: p.front,
      href: p.live || p.repos?.[0]?.url,
    })),
    ...credentials.slice(0, 3).map((c, i) => {
      const v = credVisuals(c, i);
      return {
        drop: c.year,
        name: c.shortTitle || c.title,
        meta: c.issuer,
        stamp: c.type || 'HONOUR',
        img: v.front,
        href: c.link || data.linkedin,
      };
    }),
  ];

  return {
    ...crossRef,
    id,
    label: id === 'owner' ? 'Owner Studio & All-28 Reference Vault' : 'Visitor Interactive Showcase',
    sections:
      id === 'owner'
        ? [
            'hero',
            'lineup',
            'trekArc',
            'padLoupe',
            'voltStack',
            'departureBoard',
            'loadBar',
            'programmePile',
            'roastDial',
            'watchBento',
            'festiveFan',
            'tidemarkLevels',
            'circuitDirectory',
            'flapBoard',
            'night',
            'join',
          ]
        : [
            'hero',
            'lineup',
            'trekArc',
            'night',
            'loadBar',
            'festiveFan',
            'tidemarkLevels',
            'climb',
            'join',
          ],
    nav:
      id === 'owner'
        ? [
            { href: '#lineup', label: 'Line-up' },
            { href: '#trek-arc', label: 'Orbit Arc' },
            { href: '#loupe', label: '2.4× Loupe' },
            { href: '#volt-stack', label: 'Volt Stack' },
            { href: '#departures', label: 'Departures' },
            { href: '#load-bar', label: 'Load Bar' },
            { href: '#flapboard', label: 'Flap Board' },
            { href: '#join', label: 'Mail Me' },
          ]
        : [
            { href: '#lineup', label: 'Line-up' },
            { href: '#trek-arc', label: 'Orbit Arc' },
            { href: '#night', label: '3D Vault' },
            { href: '#load-bar', label: 'Power Bar' },
            { href: '#fan-deck', label: 'Card Fan' },
            { href: '#levels', label: 'Wave Lab' },
            { href: '#climb', label: 'The Climb' },
            { href: '#join', label: 'Mail Me' },
          ],
    hero: {
      wordTop,
      wordLeft,
      wordRight,
      tag: 'PORTFOLIO · EDITION 26',
      eyebrow: heroEyebrow,
      lede: heroLede,
      cards: visProjects.slice(0, 5),
      ctaHref: '#lineup',
      ctaLabel: 'Explore',
    },
    night: {
      title: 'CRAZY BUILDS',
      pill: 'Interactive Vault',
      redWord: 'ORIGINALS',
      slots: nightSlots,
      plinthImg: visProjects[0]?.front,
    },
    lineup: {
      ghost: 'SELECTED WORKS · YASHWANTH VARMA',
      tag: 'FEATURED BUILD',
      ctaLabel: 'Launch Project',
      items: visProjects.slice(0, 6),
    },
    product: {
      eyebrow: 'Flagship Showcase · Interactive Preview',
      items: visProjects.slice(0, 5).map((p) => ({
        id: p.id,
        name: p.name,
        eyebrow: `Build ${p.index} · ${p.badge}`,
        pillMain: p.badge,
        pillSub: 'Live Interactive',
        hex: p.hex,
        front: p.front,
        back: p.back,
        live: p.live,
        repo: p.repos?.[0]?.url || data.github,
        accordions: [
          ['What It Is', p.pitch],
          ['How It Works', p.solved || p.pitch],
          ['Tech Stack', (p.tech || []).join(' · ')],
        ],
      })),
      chipsLabel: 'Mode',
      chips: [
        { label: 'LIVE', detail: 'Launch the live interactive application.' },
        { label: 'CODE', detail: 'Inspect the source repository on GitHub.' },
        { label: 'DESIGN', detail: 'Built with 60fps scroll motion and architectural precision.' },
        { label: 'VOICE AI', detail: 'Tap the glowing orb in the bottom-right corner to talk to Yashwanth’s AI voice assistant!' },
      ],
      ctaText: 'Launch Live Experience',
      ctaDoneText: 'Added to Shortlist ✓',
      alsoHeading: 'More Interactive Builds',
      also: visProjects.slice(1, 5).map((p) => ({
        name: p.name,
        meta: p.badge,
        stars: 5,
        front: p.front,
        back: p.back,
        href: p.live || p.repos?.[0]?.url,
      })),
    },
    print: {
      eyebrow: 'The Signature · From Idea to Shipped Product',
      heading: 'Pull\nthe build',
      boardTop: 'SHIP IT',
      boardMid: 'FULL STACK',
      boardBot: 'DESIGN · CODE · DEPLOY · SCALE',
      garmentImg: visProjects[0]?.back,
      steps: [
        { t: '01 · Architecture & Schema', s: 'Relational data models and clean backend service boundaries.', ink: '#F6F6F4', name: 'Blueprint' },
        { t: '02 · Core Engine & APIs', s: 'Java 21, Spring Boot 3, JWT security, and real-time telemetry.', ink: '#EC6A2C', name: 'Backend Engine' },
        { t: '03 · 60fps Motion & UI', s: 'GSAP ScrollTrigger, Lenis smooth scroll, and bespoke interactive visuals.', ink: '#8C8260', name: 'Motion Craft' },
        { t: '04 · Cloud Deployment', s: 'Shipped live on Vercel, Render, and Supabase with zero runtime friction.', ink: '#0E0F11', name: 'Production' },
      ],
    },
    fabric: {
      eyebrow: 'Built Heavy · Full-Stack DNA',
      heading: '9.4 CGPA.\nNo shortcuts.',
      image: makeMacroBlueprintSvg('FULL-STACK CRAFT // YASHWANTH VARMA', 'BACKEND · FRONTEND · AI · MOTION'),
      callouts: [
        { id: 'weight', label: 'Spring Boot 3', sub: 'Enterprise Java 21', x: 0.36, y: 0.34, side: 'l' },
        { id: 'rib', label: 'F1 Telemetry', sub: 'Normalized SVG circuits', x: 0.78, y: 0.28, side: 'r' },
        { id: 'stitch', label: '3D & Motion', sub: 'GSAP + Three.js', x: 0.52, y: 0.66, side: 'r' },
        { id: 'hood', label: 'Vapi Voice AI', sub: 'Live conversational orb', x: 0.2, y: 0.74, side: 'l' },
      ],
    },
    shop: {
      heading: 'The full\nvault',
      sub: 'Projects, hackathons, and honours. Hover any tile to flip to the back spec sheet.',
      tiles: [
        ...visProjects.slice(0, 6).map((p) => ({
          name: p.name,
          sub: p.badge,
          meta: 'LAUNCH PROJECT',
          front: p.front,
          back: p.back,
          href: p.live || p.repos?.[0]?.url,
        })),
        ...credentials.slice(0, 2).map((c, i) => {
          const v = credVisuals(c, i);
          return {
            name: c.shortTitle || c.title,
            sub: c.issuer,
            meta: c.year,
            front: v.front,
            back: v.back,
            href: c.link || data.linkedin,
          };
        }),
      ],
    },
    looks: {
      eyebrow: 'Two Worlds · Stack Fan-Out',
      subSuffix: 'three flagship pieces per world',
      groups: [
        {
          name: 'Interactive Web & Telemetry',
          pieces: [
            { id: 'v1', name: visProjects[1]?.name || 'F1 Paddock', meta: 'Live Circuit Telemetry', img: visProjects[1]?.front || visProjects[0]?.front, look: '-170,-30,-6' },
            { id: 'v2', name: visProjects[5]?.name || 'ChainOps 3D', meta: '3D Supply Globe', img: visProjects[5]?.front || visProjects[0]?.back, look: '40,30,4' },
            { id: 'v3', name: visProjects[3]?.name || 'Persona Portfolio', meta: 'GSAP + Vapi AI', img: visProjects[3]?.front || visProjects[0]?.front, look: '250,-90,9' },
          ],
        },
        {
          name: 'Systems & AI Engines',
          pieces: [
            { id: 's1', name: visProjects[0]?.name || 'eDonorNet', meta: 'Spring Boot 3 + SQL', img: visProjects[0]?.front, look: '-190,-60,5' },
            { id: 's2', name: visProjects[2]?.name || 'CodeCompiler AI', meta: 'Cloud IDE + Compiler', img: visProjects[2]?.front || visProjects[0]?.back, look: '20,40,-4' },
            { id: 's3', name: visProjects[4]?.name || 'View Expenses', meta: 'Shared Room Ledger', img: visProjects[4]?.front || visProjects[0]?.front, look: '230,-70,-8' },
          ],
        },
      ],
    },
    fit: {
      eyebrow: 'Capabilities Matrix',
      heading: 'Crafted,\nby design',
      image: visProjects[0]?.front,
      unit: '%',
      note: 'Switch between categories to see focus areas across Backend, Frontend, AI, and Hackathons.',
      tabs: skills.slice(0, 4).map((s) => ({
        key: s.category.split(' ')[0].toUpperCase(),
        rows: (s.items || []).slice(0, 3).map((item, idx) => ({
          k: `r${idx}`,
          label: item,
          value: 95 - idx * 3,
        })),
      })),
    },
    featured: {
      eyebrow: 'Shipped Drops & Honours',
      heading: 'Built to\nstand out.',
      cards: featuredCards,
    },
    clock: {
      eyebrow: `${data.name} · Live Portfolio Telemetry`,
      heading: 'The numbers so far',
      units: [
        { label: 'CGPA (×10)', value: Math.round(parseFloat(data.education?.cgpa || '9.4') * 10), digits: 2 },
        { label: 'Projects Shipped', value: projects.length + capstones.length, digits: 2 },
        { label: 'Honours & Certs', value: credentials.length, digits: 2 },
        { label: 'Hackathons', value: experience.length, digits: 2 },
      ],
      note: 'Every project is live or open-source. Scroll down to drop a message on the ticket printer.',
    },
    join: {
      eyebrow: 'Direct Dispatch · Mail Me',
      heading: 'Join the\nline',
      sub: `Liked what you saw? Enter your email or message below—one click dispatches directly to ${data.name}'s inbox.`,
      btnLabel: 'Send Dispatch',
      sentLabel: "You're in line ✓",
      ticketLines: [
        'YASHWANTH VARMA · PORTFOLIO',
        '---------------------------',
        `PROFILE ........ ${id.toUpperCase()}`,
        'LOCATION ....... CHENNAI, IN',
        'STATUS ......... OPEN TO WORK',
        'VOICE AI ....... ACTIVE 24/7',
        '---------------------------',
      ],
      queueNum: 0,
      queueSub: 'IN LINE · DIRECT RESPONSE',
    },
  };
}
