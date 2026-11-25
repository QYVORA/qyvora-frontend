export interface LearningStepMeta {
  title: string;
  image: string | null;
  quiz?: boolean;
}

export interface LearningRoomMeta {
  id: string;
  title: string;
  overview?: string;
  moduleId?: number;
  moduleTitle?: string;
  estimatedMinutes?: number;
  steps: LearningStepMeta[];
}

export interface LearningPhaseMeta {
  id: string;
  title: string;
  codename: string;
  color?: string;
  rooms: LearningRoomMeta[];
}

export interface LearningConfigMeta {
  id: string;
  title: string;
  phases: LearningPhaseMeta[];
}

export const HPB_LEARNING_STRUCTURE: LearningConfigMeta = {
  "id": "hpb",
  "title": "Hacker Protocol Bootcamp",
  "phases": [
    {
      "id": "phase1",
      "title": "Hacker Mindset",
      "codename": "PHASE 1",
      "color": "#06B66F",
      "rooms": [
        {
          "id": "room1",
          "title": "Introduction to Offensive Security",
          "overview": "Offensive security is the practice of thinking and acting like an attacker: with permission, to find weaknesses before real adversaries do. This room explains what the field is, why it exists, and how QYVORA fits into it.",
          "estimatedMinutes": 20,
          "steps": [
            {
              "title": "What is Offensive Security?",
              "image": null,
              "quiz": true
            },
            {
              "title": "The Testing Process",
              "image": null,
              "quiz": true
            },
            {
              "title": "Why Companies Hire Hackers",
              "image": null
            },
            {
              "title": "QYVORA Training Approach",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "room2",
          "title": "The Hacker Mindset",
          "overview": "The most important tool you will ever develop is not a piece of software. It is how you think. This room breaks down the cognitive traits that separate effective operators from people who just run tools.",
          "estimatedMinutes": 18,
          "steps": [
            {
              "title": "Think Like an Attacker",
              "image": null,
              "quiz": true
            },
            {
              "title": "Curiosity and Observation",
              "image": null
            },
            {
              "title": "Persistence and Patience",
              "image": null,
              "quiz": true
            },
            {
              "title": "Document Everything",
              "image": null
            },
            {
              "title": "Learn Continuously",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "room3",
          "title": "Ethics & Legal Boundaries",
          "overview": "Operating without authorisation is a criminal offence in every jurisdiction. This room covers the legal framework, the concept of scope, and responsible disclosure: the non-negotiable foundations of professional offensive security.",
          "estimatedMinutes": 22,
          "steps": [
            {
              "title": "The Law is Clear",
              "image": null,
              "quiz": true
            },
            {
              "title": "Understanding Scope",
              "image": null,
              "quiz": true
            },
            {
              "title": "Professional Ethics",
              "image": null
            },
            {
              "title": "Responsible Disclosure",
              "image": null,
              "quiz": true
            },
            {
              "title": "When Things Go Wrong",
              "image": null,
              "quiz": true
            }
          ]
        }
      ]
    },
    {
      "id": "phase2",
      "title": "Linux Foundations",
      "codename": "PHASE 2",
      "color": "#60A5FA",
      "rooms": [
        {
          "id": "room1",
          "title": "Linux Basics & Navigation",
          "overview": "To become an Qyvora Hacker, you must first master the environment where we live: the Linux terminal. This isn't just about typing commands; it's about learning the language of the machine. In this room, you will transition from a curious observer to a skilled operator, building the 'muscle memory' required for high-stakes engagements.",
          "estimatedMinutes": 35,
          "steps": [
            {
              "title": "Why Learn Linux?",
              "image": null,
              "quiz": true
            },
            {
              "title": "Basic Commands",
              "image": null,
              "quiz": true
            },
            {
              "title": "File System Structure",
              "image": null
            },
            {
              "title": "Working with Files",
              "image": null,
              "quiz": true
            },
            {
              "title": "Getting Help",
              "image": null
            },
            {
              "title": "Pipes and Redirection",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "room2",
          "title": "Users, Groups & Permissions",
          "overview": "Identity is the cornerstone of security. In this room, you'll learn how Linux identifies who is a friend and who is a potential intruder. By mastering user accounts, shadow files, and privilege escalation pathways, you will learn to navigate the Qyvora network like a ghost in the machine.",
          "estimatedMinutes": 30,
          "steps": [
            {
              "title": "Users and Groups",
              "image": null,
              "quiz": true
            },
            {
              "title": "File Permissions",
              "image": null,
              "quiz": true
            },
            {
              "title": "Sudo and Root Access",
              "image": null
            },
            {
              "title": "Finding SUID Binaries",
              "image": null,
              "quiz": true
            },
            {
              "title": "Important Security Files",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "room3",
          "title": "Processes & Networking",
          "overview": "A system is a living organism, constantly exchanging data and running background tasks. To train like a hacker is to understand the heartbeat of the machine. In this room, you will learn to monitor every process and every open door in the target environment, identifying targets and evading detection.",
          "estimatedMinutes": 35,
          "steps": [
            {
              "title": "Understanding Processes",
              "image": null,
              "quiz": true
            },
            {
              "title": "Managing Processes",
              "image": null
            },
            {
              "title": "Network Basics",
              "image": null,
              "quiz": true
            },
            {
              "title": "Active Network Connections",
              "image": null,
              "quiz": true
            },
            {
              "title": "Downloading Files",
              "image": null
            },
            {
              "title": "Basic Firewall Check",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "room4",
          "title": "Scripting Fundamentals",
          "overview": "A hacker who cannot script is like a soldier who cannot aim. Automation is what separates the average user from the Qyvora elite. In this room, you will learn to build your own custom tools, automating the boring tasks so you can focus on the critical breakthroughs. Train like a hacker, automate like a pro.",
          "estimatedMinutes": 40,
          "steps": [
            {
              "title": "Why Learn Scripting?",
              "image": null,
              "quiz": true
            },
            {
              "title": "Your First Bash Script",
              "image": null
            },
            {
              "title": "Variables",
              "image": null,
              "quiz": true
            },
            {
              "title": "Loops",
              "image": null
            },
            {
              "title": "Conditionals",
              "image": null,
              "quiz": true
            },
            {
              "title": "Practical Scripts",
              "image": null,
              "quiz": true
            }
          ]
        }
      ]
    },
    {
      "id": "phase3",
      "title": "Networking",
      "codename": "PHASE 3",
      "color": "#A78BFA",
      "rooms": [
        {
          "id": "room1",
          "title": "TCP/IP & OSI Model",
          "overview": "Every attack and defense in the Qyvora arsenal starts with a fundamental truth: data must move. To become an elite operative, you must look past the screen and see the raw streams of bits traveling through the OSI layers. This room builds the theoretical framework you need to map digital terrain and identify the protocols that underpin everything you will compromise.",
          "estimatedMinutes": 35,
          "steps": [
            {
              "title": "How Data Travels",
              "image": null
            },
            {
              "title": "The OSI Model (Simplified)",
              "image": null,
              "quiz": true
            },
            {
              "title": "IP Addresses",
              "image": null,
              "quiz": true
            },
            {
              "title": "TCP vs UDP",
              "image": null
            },
            {
              "title": "Subnets and CIDR",
              "image": null,
              "quiz": true
            },
            {
              "title": "Three-Way Handshake",
              "image": null
            }
          ]
        },
        {
          "id": "room2",
          "title": "DNS, HTTP & Common Protocols",
          "overview": "The web isn't just a collection of pages; it's a massive, interconnected network of protocols that were never built for security. In this room, you will learn to exploit the 'phonebook' of the internet (DNS) and the 'backbone' of the web (HTTP), uncovering the hidden paths and misconfigurations that lead to total system compromise.",
          "estimatedMinutes": 35,
          "steps": [
            {
              "title": "DNS - The Internet Phonebook",
              "image": null,
              "quiz": true
            },
            {
              "title": "HTTP Basics",
              "image": null
            },
            {
              "title": "HTTPS and SSL/TLS",
              "image": null,
              "quiz": true
            },
            {
              "title": "FTP and SSH",
              "image": null
            },
            {
              "title": "SMTP and Email",
              "image": null,
              "quiz": true
            },
            {
              "title": "Common Protocol Ports",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "room3",
          "title": "Network Scanning & Enumeration",
          "overview": "Enumeration is the most critical phase of any engagement. If you don't find it, you can't hack it. In this room, you will master Nmap from first principles, learning to bypass filters and map complex networks like a professional Qyvora operative.",
          "estimatedMinutes": 40,
          "steps": [
            {
              "title": "Introduction to Nmap",
              "image": null,
              "quiz": true
            },
            {
              "title": "Scan Types",
              "image": null
            },
            {
              "title": "Timing and Performance",
              "image": null,
              "quiz": true
            },
            {
              "title": "Nmap Scripts (NSE)",
              "image": null
            },
            {
              "title": "Output and Reporting",
              "image": null,
              "quiz": true
            },
            {
              "title": "Practical Scanning Strategies",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "room4",
          "title": "Packet Analysis",
          "overview": "A hacker who cannot read traffic is blind. Packet analysis is the art of seeing through the noise and identifying the exact data that flows through the Qyvora network. In this room, you will master Wireshark and Tshark, learning to extract credentials, analyze protocols, and reconstruct entire conversations from raw network captures.",
          "estimatedMinutes": 35,
          "steps": [
            {
              "title": "What is Packet Analysis?",
              "image": null,
              "quiz": true
            },
            {
              "title": "Capturing Traffic",
              "image": null
            },
            {
              "title": "Reading Packets",
              "image": null,
              "quiz": true
            },
            {
              "title": "Finding Credentials",
              "image": null
            },
            {
              "title": "Protocol Analysis",
              "image": null,
              "quiz": true
            },
            {
              "title": "Practical Analysis",
              "image": null,
              "quiz": true
            }
          ]
        }
      ]
    },
    {
      "id": "phase4",
      "title": "Web & Backend Systems",
      "codename": "PHASE 4",
      "color": "#F59E0B",
      "rooms": [
        {
          "id": "room1",
          "title": "How the Web Works",
          "overview": "Before you can dismantle a web application, you must understand the invisible architecture that supports it. To train like a hacker is to see the web not as a collection of pages, but as a series of stateless HTTP requests and responses. In this room, you will learn to intercept, read, and manipulate the raw data that flows between the browser and the Qyvora backend.",
          "estimatedMinutes": 35,
          "steps": [
            {
              "title": "Client-Server Model",
              "image": null
            },
            {
              "title": "HTTP Methods",
              "image": null,
              "quiz": true
            },
            {
              "title": "Cookies and Sessions",
              "image": null
            },
            {
              "title": "Headers",
              "image": null,
              "quiz": true
            },
            {
              "title": "Status Codes",
              "image": null
            },
            {
              "title": "Web Proxies",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "room2",
          "title": "OWASP Top 10 Overview",
          "overview": "The OWASP Top 10 is the definitive list of the most critical web security risks. As an Qyvora operative, you must know these categories by heart. This room takes you beyond the definitions, showing you how to detect and demonstrate the impact of each vulnerability using professional tools and techniques.",
          "estimatedMinutes": 35,
          "steps": [
            {
              "title": "What is OWASP Top 10?",
              "image": null
            },
            {
              "title": "#1 - Broken Access Control",
              "image": null,
              "quiz": true
            },
            {
              "title": "#2 - Cryptographic Failures",
              "image": null
            },
            {
              "title": "#3 - Injection",
              "image": null,
              "quiz": true
            },
            {
              "title": "#4 - Insecure Design",
              "image": null
            },
            {
              "title": "Testing Approach",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "room3",
          "title": "SQL Injection",
          "overview": "SQL Injection (SQLi) is the 'Skeleton Key' of web exploitation. It allows an Qyvora operative to step past the front door and talk directly to the database. In this room, you will learn to dismantle queries from the inside out, bypassing authentication and extracting the crown jewels of the Qyvora target: the user credentials.",
          "estimatedMinutes": 45,
          "steps": [
            {
              "title": "How SQL Injection Works",
              "image": null,
              "quiz": true
            },
            {
              "title": "Finding SQL Injection",
              "image": null
            },
            {
              "title": "Bypassing Login",
              "image": null,
              "quiz": true
            },
            {
              "title": "Extracting Data",
              "image": null
            },
            {
              "title": "Using SQLMap",
              "image": null,
              "quiz": true
            },
            {
              "title": "Prevention",
              "image": null
            }
          ]
        },
        {
          "id": "room4",
          "title": "XSS & CSRF",
          "overview": "The browser is the most dangerous environment in the digital world. In this room, you will master client-side exploitation, learning how to execute your own code in the context of other users' browsers (XSS) and trick them into performing actions they never intended (CSRF). To train like a hacker is to weaponize the very trust that the web is built on.",
          "estimatedMinutes": 35,
          "steps": [
            {
              "title": "What is XSS?",
              "image": null,
              "quiz": true
            },
            {
              "title": "Types of XSS",
              "image": null
            },
            {
              "title": "Finding XSS",
              "image": null,
              "quiz": true
            },
            {
              "title": "What is CSRF?",
              "image": null
            },
            {
              "title": "CSRF Examples",
              "image": null,
              "quiz": true
            },
            {
              "title": "Prevention",
              "image": null
            }
          ]
        },
        {
          "id": "room5",
          "title": "Authentication Attacks",
          "overview": "Authentication is the front door of every application, and it is often left unlocked. To become an Qyvora operative, you must learn to pick that lock without leaving a scratch. This room covers brute force, session attacks, token analysis, and the full range of authentication weaknesses that separate a hardened target from a compromised one.",
          "estimatedMinutes": 30,
          "steps": [
            {
              "title": "Weak Passwords",
              "image": null,
              "quiz": true
            },
            {
              "title": "Brute Force Attacks",
              "image": null
            },
            {
              "title": "Session Hijacking",
              "image": null,
              "quiz": true
            },
            {
              "title": "Password Reset Flaws",
              "image": null
            },
            {
              "title": "Multi-Factor Authentication (MFA)",
              "image": null,
              "quiz": true
            },
            {
              "title": "JWT Attacks",
              "image": null
            }
          ]
        }
      ]
    },
    {
      "id": "phase5",
      "title": "Social Engineering",
      "codename": "PHASE 5",
      "color": "#EF4444",
      "rooms": [
        {
          "id": "room1",
          "title": "Phishing & Pretexting",
          "overview": "The most sophisticated firewall in the world is useless if a user is tricked into opening the gate. In this room, you will master the art of 'Human Hacking,' learning the psychological triggers and technical spoofing methods used by Qyvora operatives to bypass digital defenses. To train like a hacker is to understand that the human brain is the most vulnerable OS on the network.",
          "estimatedMinutes": 35,
          "steps": [
            {
              "title": "What is Social Engineering?",
              "image": null
            },
            {
              "title": "Phishing Basics",
              "image": null,
              "quiz": true
            },
            {
              "title": "Creating Phishing Pages",
              "image": null
            },
            {
              "title": "Pretexting",
              "image": null,
              "quiz": true
            },
            {
              "title": "Vishing (Voice Phishing)",
              "image": null
            },
            {
              "title": "Defense Against Social Engineering",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "room2",
          "title": "OSINT Fundamentals",
          "overview": "Before you ever touch a keyboard on a target system, you must know it better than its own owners. Open Source Intelligence (OSINT) is the art of gathering the pieces of a puzzle from the public domain. In this room, you will learn to use the internet as your primary reconnaissance tool, harvesting data from search engines, social media, and hidden databases to build a complete profile of the Qyvora target.",
          "estimatedMinutes": 35,
          "steps": [
            {
              "title": "What is OSINT?",
              "image": null
            },
            {
              "title": "Google Dorking",
              "image": null,
              "quiz": true
            },
            {
              "title": "Email and People Search",
              "image": null
            },
            {
              "title": "Domain and IP Intelligence",
              "image": null,
              "quiz": true
            },
            {
              "title": "Social Media Intelligence",
              "image": null
            },
            {
              "title": "Putting It All Together",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "room3",
          "title": "Physical Security",
          "overview": "Physical access is the ultimate bypass. All the digital firewalls in the world are useless if an Qyvora operative can simply walk into the server room and plug in a USB. In this room, you will learn the techniques of physical intrusion, from tailgating and badge cloning to the art of the social engineer's 'walk-through.' To become a hacker is to understand that the lock on the door is just another protocol to be cracked.",
          "estimatedMinutes": 30,
          "steps": [
            {
              "title": "Why Physical Security Matters",
              "image": null
            },
            {
              "title": "Tailgating and Piggybacking",
              "image": null,
              "quiz": true
            },
            {
              "title": "Badge Cloning",
              "image": null
            },
            {
              "title": "Lock Picking Basics",
              "image": null,
              "quiz": true
            },
            {
              "title": "USB Drop Attacks",
              "image": null
            },
            {
              "title": "Physical Security Best Practices",
              "image": null,
              "quiz": true
            }
          ]
        }
      ]
    }
  ]
};

export const QOSE_LEARNING_STRUCTURE: LearningConfigMeta = {
  "id": "qose",
  "title": "QYVORA Offensive Security Engineer Bootcamp",
  "phases": [
    {
      "id": "phase1",
      "title": "Entering the Profession",
      "codename": "QOSE-P01",
      "rooms": [
        {
          "id": "101",
          "title": "Engagement scoping & rules of engagement",
          "overview": "Define scope, authorisation and rules of engagement for a small target environment.",
          "moduleId": 1,
          "moduleTitle": "Week 1 — Offensive Security Methodology",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "102",
          "title": "Target identification & enumeration",
          "overview": "Identify the target environment and enumerate its exposed services and applications.",
          "moduleId": 1,
          "moduleTitle": "Week 1 — Offensive Security Methodology",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "103",
          "title": "Attack-surface mapping",
          "overview": "Map the Week-1 target attack surface and document the evidence.",
          "moduleId": 1,
          "moduleTitle": "Week 1 — Offensive Security Methodology",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "104",
          "title": "Challenge: Scope discipline",
          "overview": "Identify the one out-of-scope action among decoys and justify the decision.",
          "moduleId": 1,
          "moduleTitle": "Week 1 — Offensive Security Methodology",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "201",
          "title": "Passive recon & OSINT",
          "overview": "Gather passive intelligence on a fictional organisation without touching its systems.",
          "moduleId": 2,
          "moduleTitle": "Week 2 — Professional Reconnaissance",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "202",
          "title": "DNS & subdomain enumeration",
          "overview": "Enumerate domains and subdomains, then resolve them to IP addresses.",
          "moduleId": 2,
          "moduleTitle": "Week 2 — Professional Reconnaissance",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "203",
          "title": "Nmap service & HTTP enumeration",
          "overview": "Enumerate services and HTTP endpoints with Nmap and supporting tools.",
          "moduleId": 2,
          "moduleTitle": "Week 2 — Professional Reconnaissance",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "204",
          "title": "Challenge: Blind map",
          "overview": "Build the attack surface from a single seed with no hints.",
          "moduleId": 2,
          "moduleTitle": "Week 2 — Professional Reconnaissance",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        }
      ]
    },
    {
      "id": "phase2",
      "title": "Security Foundations",
      "codename": "QOSE-P02",
      "rooms": [
        {
          "id": "301",
          "title": "Burp Suite interception & parameter tampering",
          "overview": "Intercept requests, modify parameters and inspect cookies in Burp Suite.",
          "moduleId": 3,
          "moduleTitle": "Week 3 — Web Application Security I",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "302",
          "title": "Session & authentication analysis",
          "overview": "Map authentication behaviour and analyse session handling.",
          "moduleId": 3,
          "moduleTitle": "Week 3 — Web Application Security I",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "303",
          "title": "Access-control / IDOR discovery",
          "overview": "Find access-control and IDOR weaknesses in the lab application.",
          "moduleId": 3,
          "moduleTitle": "Week 3 — Web Application Security I",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "304",
          "title": "Challenge: Unfamiliar app",
          "overview": "Map a new application with no guidance and record its functionality and auth model.",
          "moduleId": 3,
          "moduleTitle": "Week 3 — Web Application Security I",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "401",
          "title": "SQL injection validation",
          "overview": "Discover and validate SQL injection in the lab and capture evidence.",
          "moduleId": 4,
          "moduleTitle": "Week 4 — Web Application Security II",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "402",
          "title": "XSS & CSRF",
          "overview": "Validate cross-site scripting and cross-site request forgery findings.",
          "moduleId": 4,
          "moduleTitle": "Week 4 — Web Application Security II",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "403",
          "title": "Business-logic & access-control failure",
          "overview": "Identify an application whose logic is wrong even though it works as coded.",
          "moduleId": 4,
          "moduleTitle": "Week 4 — Web Application Security II",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "404",
          "title": "Challenge: Logic first",
          "overview": "Exploit a logic flaw and document the finding and remediation.",
          "moduleId": 4,
          "moduleTitle": "Week 4 — Web Application Security II",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        }
      ]
    },
    {
      "id": "phase3",
      "title": "Offensive Security Foundations",
      "codename": "QOSE-P03",
      "rooms": [
        {
          "id": "501",
          "title": "SSRF",
          "overview": "Validate server-side request forgery against an API-backed application.",
          "moduleId": 5,
          "moduleTitle": "Week 5 — Advanced Web & API Security",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "502",
          "title": "Command injection",
          "overview": "Discover and validate command injection in a controlled lab.",
          "moduleId": 5,
          "moduleTitle": "Week 5 — Advanced Web & API Security",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "503",
          "title": "JWT & API auth bypass",
          "overview": "Analyse JWT handling and API authorisation weaknesses.",
          "moduleId": 5,
          "moduleTitle": "Week 5 — Advanced Web & API Security",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "504",
          "title": "Challenge: Triaged target",
          "overview": "Rank several vulnerabilities and justify which to attack first.",
          "moduleId": 5,
          "moduleTitle": "Week 5 — Advanced Web & API Security",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "601",
          "title": "Service enumeration (SMB/FTP/SSH)",
          "overview": "Enumerate common internal services and record exposed versions and shares.",
          "moduleId": 6,
          "moduleTitle": "Week 6 — Network Security",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "602",
          "title": "SNMP & DNS enumeration",
          "overview": "Enumerate SNMP and DNS information on the simulated network.",
          "moduleId": 6,
          "moduleTitle": "Week 6 — Network Security",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "603",
          "title": "Traffic analysis with Wireshark/Netcat",
          "overview": "Capture and analyse network traffic to understand what is happening on the wire.",
          "moduleId": 6,
          "moduleTitle": "Week 6 — Network Security",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "604",
          "title": "Challenge: Segmented network",
          "overview": "Find the reachable path across network segments.",
          "moduleId": 6,
          "moduleTitle": "Week 6 — Network Security",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        }
      ]
    },
    {
      "id": "phase4",
      "title": "Core Technical Domains",
      "codename": "QOSE-P04",
      "rooms": [
        {
          "id": "701",
          "title": "Linux privilege escalation",
          "overview": "Enumerate permissions, SUID/SGID, capabilities, cron and writable paths to escalate on Linux.",
          "moduleId": 7,
          "moduleTitle": "Week 7 — Linux + Windows Security",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "702",
          "title": "Windows local privilege escalation",
          "overview": "Enumerate users, services, PowerShell and registry concepts to escalate on Windows.",
          "moduleId": 7,
          "moduleTitle": "Week 7 — Linux + Windows Security",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "703",
          "title": "Two-host evidence chain",
          "overview": "Document an evidence chain across both operating systems.",
          "moduleId": 7,
          "moduleTitle": "Week 7 — Linux + Windows Security",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "704",
          "title": "Challenge: Two OS, one objective",
          "overview": "Escalate privileges on both hosts to reach the objective.",
          "moduleId": 7,
          "moduleTitle": "Week 7 — Linux + Windows Security",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "801",
          "title": "AP & client discovery",
          "overview": "Discover access points and clients in the isolated wireless lab.",
          "moduleId": 8,
          "moduleTitle": "Week 8 — Wireless Security",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "802",
          "title": "Capture & analyse WLAN traffic",
          "overview": "Capture and analyse wireless traffic within the controlled lab.",
          "moduleId": 8,
          "moduleTitle": "Week 8 — Wireless Security",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "803",
          "title": "Configuration & authentication assessment",
          "overview": "Assess wireless configuration and authentication weaknesses.",
          "moduleId": 8,
          "moduleTitle": "Week 8 — Wireless Security",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "804",
          "title": "Challenge: Assess the WLAN",
          "overview": "Produce a constrained wireless assessment entirely within the lab.",
          "moduleId": 8,
          "moduleTitle": "Week 8 — Wireless Security",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        }
      ]
    },
    {
      "id": "phase5",
      "title": "Advanced Offensive Operations",
      "codename": "QOSE-P05",
      "rooms": [
        {
          "id": "901",
          "title": "Domain enumeration",
          "overview": "Enumerate users, groups and computers in a small Active Directory environment.",
          "moduleId": 9,
          "moduleTitle": "Week 9 — Active Directory, Part 1: Foundations",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "902",
          "title": "LDAP & SMB enumeration",
          "overview": "Enumerate the domain over LDAP and SMB and record relationships.",
          "moduleId": 9,
          "moduleTitle": "Week 9 — Active Directory, Part 1: Foundations",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "903",
          "title": "BloodHound mapping",
          "overview": "Collect and map domain relationships with BloodHound.",
          "moduleId": 9,
          "moduleTitle": "Week 9 — Active Directory, Part 1: Foundations",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "904",
          "title": "Challenge: Path to Domain",
          "overview": "Find a privilege path from a standard user to the domain.",
          "moduleId": 9,
          "moduleTitle": "Week 9 — Active Directory, Part 1: Foundations",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "1001",
          "title": "Kerberos & NTLM concepts in the lab",
          "overview": "Practise Kerberos and NTLM concepts against the lab domain.",
          "moduleId": 10,
          "moduleTitle": "Week 10 — Active Directory, Part 2 + Enterprise Attack Paths",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "1002",
          "title": "GPO & credential exposure",
          "overview": "Identify Group Policy and credential-exposure weaknesses.",
          "moduleId": 10,
          "moduleTitle": "Week 10 — Active Directory, Part 2 + Enterprise Attack Paths",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "1003",
          "title": "Lateral movement path",
          "overview": "Move laterally through the environment toward the objective.",
          "moduleId": 10,
          "moduleTitle": "Week 10 — Active Directory, Part 2 + Enterprise Attack Paths",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "1004",
          "title": "Challenge: Undisclosed path",
          "overview": "Discover the full enterprise attack path without being given the route.",
          "moduleId": 10,
          "moduleTitle": "Week 10 — Active Directory, Part 2 + Enterprise Attack Paths",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        }
      ]
    },
    {
      "id": "phase6",
      "title": "Career Acceleration",
      "codename": "QOSE-P06",
      "rooms": [
        {
          "id": "1101",
          "title": "Python HTTP/directory enumerator",
          "overview": "Build a Python enumerator for HTTP endpoints and directories.",
          "moduleId": 11,
          "moduleTitle": "Week 11 — Offensive Security Automation",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "1102",
          "title": "Bash evidence collector",
          "overview": "Automate evidence collection with a Bash pipeline.",
          "moduleId": 11,
          "moduleTitle": "Week 11 — Offensive Security Automation",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "1103",
          "title": "Report generator",
          "overview": "Generate a simple assessment-report from collected findings.",
          "moduleId": 11,
          "moduleTitle": "Week 11 — Offensive Security Automation",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "1104",
          "title": "Challenge: Automate the boring",
          "overview": "Replace a manual task with a working script.",
          "moduleId": 11,
          "moduleTitle": "Week 11 — Offensive Security Automation",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "1201",
          "title": "Specialisation track introductions",
          "overview": "Introduction to reverse engineering, mobile, cloud and exploit development tracks.",
          "moduleId": 12,
          "moduleTitle": "Week 12 — Advanced Security Exposure + Capstone",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "1202",
          "title": "Capstone engagement: recon to report",
          "overview": "Conduct the capstone engagement from recon and attack surface to evidence.",
          "moduleId": 12,
          "moduleTitle": "Week 12 — Advanced Security Exposure + Capstone",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        },
        {
          "id": "1203",
          "title": "Capstone report & technical presentation",
          "overview": "Produce the full engagement report and deliver the technical presentation.",
          "moduleId": 12,
          "moduleTitle": "Week 12 — Advanced Security Exposure + Capstone",
          "estimatedMinutes": 25,
          "steps": [
            {
              "title": "Objective",
              "image": null
            },
            {
              "title": "Context",
              "image": null
            },
            {
              "title": "Practice",
              "image": null
            },
            {
              "title": "Knowledge check",
              "image": null,
              "quiz": true
            }
          ]
        }
      ]
    }
  ]
};

export type BootcampStep = LearningStepMeta;
export type BootcampRoom = LearningRoomMeta;
export type BootcampPhase = LearningPhaseMeta;
export type BootcampConfig = LearningConfigMeta;

export const BOOTCAMP_CONFIG = HPB_LEARNING_STRUCTURE;
export const QOSE_BOOTCAMP_CONFIG = QOSE_LEARNING_STRUCTURE;

export const getLearningStructure = (bootcampId: string | undefined): LearningConfigMeta =>
  String(bootcampId || '').trim().toLowerCase() === 'qose'
    ? QOSE_LEARNING_STRUCTURE
    : HPB_LEARNING_STRUCTURE;

export const getBootcampConfig = getLearningStructure;
