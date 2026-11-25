export type CourseCategoryId =
  | 'terminal'
  | 'networking'
  | 'programming'
  | 'web-security'
  | 'wireless'
  | 'tools';

export type SkillLevel = 'beginner' | 'intermediate' | 'advanced';

export interface CourseCategoryMeta {
  id: CourseCategoryId;
  name: string;
  description: string;
}

export interface CourseLessonMeta {
  id: string;
  title: string;
  image?: string | null;
  hasQuiz?: boolean;
  hasTerminal?: boolean;
  terminalTitle?: string;
  hasCodePlayground?: boolean;
}

export interface CourseMeta {
  id: string;
  title: string;
  categoryId: CourseCategoryId;
  description: string;
  overview: string;
  estimatedMinutes: number;
  cpCost: number;
  skillLevel: SkillLevel;
  learningObjectives: string[];
  prerequisites?: string[];
  popular?: boolean;
  lessonCount?: number;
  lessons: CourseLessonMeta[];
}

export const COURSE_CATEGORIES_META: CourseCategoryMeta[] = [
  {
    "id": "terminal",
    "name": "Terminal",
    "description": "Master the command line, the hacker's primary interface."
  },
  {
    "id": "networking",
    "name": "Networking",
    "description": "Understand how data moves across networks and the internet."
  },
  {
    "id": "programming",
    "name": "Programming",
    "description": "Learn to write code that automates, exploits, and defends."
  },
  {
    "id": "web-security",
    "name": "Web Security",
    "description": "Explore how web technologies work and how to secure them."
  },
  {
    "id": "wireless",
    "name": "Wireless Security",
    "description": "Understand wireless networks and their unique attack surface."
  },
  {
    "id": "tools",
    "name": "Tools",
    "description": "Get hands-on with the essential tools of the trade."
  }
];

export const COURSES_META: CourseMeta[] = [
  {
    "id": "linux-terminal-101",
    "title": "Linux Terminal 101",
    "categoryId": "terminal",
    "description": "Learn to navigate, control, and exploit the Linux command line. No prior experience needed, start from scratch and gain real terminal skills.",
    "overview": "The terminal is the hacker’s cockpit. This course teaches you to navigate the filesystem, manipulate files, manage processes, and chain commands together. Every lesson uses real commands you’d run on any Linux system.",
    "estimatedMinutes": 70,
    "cpCost": 75,
    "skillLevel": "beginner",
    "learningObjectives": [
      "Navigate the Linux filesystem using cd, ls, and pwd",
      "Create, read, update, and delete files and directories",
      "Understand file permissions and ownership",
      "Use pipes, redirects, and command chaining"
    ],
    "popular": true,
    "lessons": [
      {
        "id": "lt-1",
        "title": "What is the Terminal?",
        "image": null,
        "hasQuiz": true,
        "hasTerminal": true,
        "terminalTitle": "lesson-terminal"
      },
      {
        "id": "lt-2",
        "title": "Navigating the Filesystem",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "lt-3",
        "title": "Working with Files",
        "image": null,
        "hasQuiz": true,
        "hasTerminal": true,
        "terminalTitle": "lesson-terminal"
      },
      {
        "id": "lt-4",
        "title": "File Permissions",
        "image": null,
        "hasQuiz": true,
        "hasTerminal": true,
        "terminalTitle": "lesson-terminal"
      },
      {
        "id": "lt-5",
        "title": "Pipes and Redirection",
        "image": null,
        "hasQuiz": true,
        "hasTerminal": true,
        "terminalTitle": "lesson-terminal"
      },
      {
        "id": "lt-6",
        "title": "Process Management",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "lt-7",
        "title": "Archiving & Compression",
        "image": null,
        "hasQuiz": true,
        "hasTerminal": true,
        "terminalTitle": "lesson-terminal"
      },
      {
        "id": "lt-8",
        "title": "Text Editors & File Viewing",
        "image": null,
        "hasQuiz": true,
        "hasTerminal": true,
        "terminalTitle": "lesson-terminal"
      },
      {
        "id": "lt-9",
        "title": "SSH & Remote Connections",
        "image": null,
        "hasQuiz": true,
        "hasTerminal": true,
        "terminalTitle": "lesson-terminal"
      },
      {
        "id": "lt-10",
        "title": "Finding Things: Files & Commands",
        "image": null,
        "hasQuiz": true,
        "hasTerminal": true,
        "terminalTitle": "lesson-terminal"
      },
      {
        "id": "lt-11",
        "title": "Environment Variables & Shell Configuration",
        "image": null,
        "hasQuiz": true,
        "hasTerminal": true,
        "terminalTitle": "lesson-terminal"
      },
      {
        "id": "lt-12",
        "title": "Disk Usage & System Management",
        "image": null,
        "hasQuiz": true,
        "hasTerminal": true,
        "terminalTitle": "lesson-terminal"
      }
    ]
  },
  {
    "id": "windows-cmd-101",
    "title": "Windows CMD 101",
    "categoryId": "terminal",
    "description": "Master the Windows Command Prompt and PowerShell. Essential for any hacker targeting Windows environments.",
    "overview": "Windows is everywhere, in enterprises, government, and home networks. This course teaches you to navigate Windows from the command line, manage files, inspect network configurations, and automate tasks.",
    "estimatedMinutes": 50,
    "cpCost": 50,
    "skillLevel": "beginner",
    "learningObjectives": [
      "Navigate Windows directories with CMD and PowerShell",
      "Manage files, users, and processes from the command line",
      "Inspect network configuration (ipconfig, netstat)",
      "Write basic batch and PowerShell scripts"
    ],
    "lessons": [
      {
        "id": "wc-1",
        "title": "Command Prompt vs PowerShell",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "wc-2",
        "title": "Navigation & File Management",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "wc-3",
        "title": "System Information",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "wc-4",
        "title": "Network Commands",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "wc-5",
        "title": "Scripting Basics",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "wc-6",
        "title": "PowerShell Deep Dive",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "wc-7",
        "title": "Windows Service & Process Management",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "wc-8",
        "title": "Registry & System Configuration",
        "image": null,
        "hasQuiz": true
      }
    ]
  },
  {
    "id": "networking-101",
    "title": "Networking 101",
    "categoryId": "networking",
    "description": "Understand how computers communicate. Learn IP addresses, ports, protocols, and how data travels across the internet.",
    "overview": "Every hack begins with a network connection. This course breaks down TCP/IP, DNS, HTTP, and how packets flow. No networking background required, we start from the absolute basics.",
    "estimatedMinutes": 60,
    "cpCost": 100,
    "skillLevel": "beginner",
    "learningObjectives": [
      "Explain how data is broken into packets and routed across networks",
      "Understand IP addresses, subnets, ports, and the OSI model",
      "Describe how DNS resolves domain names to IP addresses",
      "Use tools like ping, traceroute, and nslookup to inspect network paths"
    ],
    "prerequisites": [
      "linux-terminal-101"
    ],
    "popular": true,
    "lessons": [
      {
        "id": "net-1",
        "title": "What is a Network?",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "net-2",
        "title": "The OSI Model",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "net-3",
        "title": "TCP/IP & UDP",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "net-4",
        "title": "DNS Explained",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "net-5",
        "title": "HTTP & HTTPS",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "net-6",
        "title": "Troubleshooting Tools",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "net-7",
        "title": "Subnetting & CIDR",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "net-8",
        "title": "DHCP & NAT",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "net-9",
        "title": "Network Security Basics",
        "image": null,
        "hasQuiz": true
      }
    ]
  },
  {
    "id": "python-for-hackers-101",
    "title": "Python for Hackers 101",
    "categoryId": "programming",
    "description": "Learn Python from scratch with a security-focused mindset. Write scripts that scan, scrape, and exploit.",
    "overview": "Python is the most versatile language in security. This course teaches you the fundamentals: variables, loops, functions, and libraries, through the lens of real hacking tools and techniques.",
    "estimatedMinutes": 85,
    "cpCost": 100,
    "skillLevel": "beginner",
    "learningObjectives": [
      "Write Python scripts using variables, conditionals, and loops",
      "Work with strings, lists, and dictionaries for data handling",
      "Use the requests and socket libraries for network tasks",
      "Build a simple port scanner and HTTP request tool"
    ],
    "popular": true,
    "lessons": [
      {
        "id": "py-1",
        "title": "Your First Python Script",
        "image": null,
        "hasQuiz": true,
        "hasCodePlayground": true
      },
      {
        "id": "py-2",
        "title": "Strings & Data Types",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "py-3",
        "title": "Lists & Dictionaries",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "py-4",
        "title": "Conditionals & Loops",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "py-5",
        "title": "Functions & Modules",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "py-6",
        "title": "Building a Port Scanner",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "py-7",
        "title": "File I/O & Error Handling",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "py-8",
        "title": "Web Scraping & HTTP Requests",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "py-9",
        "title": "Working with APIs & JSON",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "py-10",
        "title": "Building a Password Generator",
        "image": null,
        "hasQuiz": true
      }
    ]
  },
  {
    "id": "git-github-101",
    "title": "Git & GitHub 101",
    "categoryId": "programming",
    "description": "Version control every hacker needs. Learn Git fundamentals and collaborate on GitHub like a pro.",
    "overview": "Every serious project uses Git. This course teaches you to track changes, branch, merge, and collaborate on GitHub. You’ll learn the commands that power open-source and professional security tools.",
    "estimatedMinutes": 55,
    "cpCost": 75,
    "skillLevel": "beginner",
    "learningObjectives": [
      "Initialize a Git repository and track changes with commits",
      "Create, switch, and merge branches",
      "Push and pull from GitHub repositories",
      "Collaborate using pull requests and forks"
    ],
    "lessons": [
      {
        "id": "git-1",
        "title": "What is Version Control?",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "git-2",
        "title": "Your First Repository",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "git-3",
        "title": "Branching & Merging",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "git-4",
        "title": "Working with GitHub",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "git-5",
        "title": "Pull Requests & Collaboration",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "git-6",
        "title": ".gitignore & Project Configuration",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "git-7",
        "title": "Rebasing & History Management",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "git-8",
        "title": "Collaboration Workflows & Open Source",
        "image": null,
        "hasQuiz": true
      }
    ]
  },
  {
    "id": "web-technologies-101",
    "title": "Web Technologies 101",
    "categoryId": "web-security",
    "description": "How the web works under the hood. HTTP, cookies, sessions, APIs, the foundation of every web attack.",
    "overview": "Before you can break web apps, you need to understand how they’re built. This course covers HTTP requests and responses, HTML forms, cookies, sessions, REST APIs, and the browser security model.",
    "estimatedMinutes": 55,
    "cpCost": 75,
    "skillLevel": "beginner",
    "learningObjectives": [
      "Understand HTTP methods, status codes, and headers",
      "Explain how cookies and sessions maintain state",
      "Describe how browsers enforce the Same-Origin Policy",
      "Identify the components of a URL and a REST API request"
    ],
    "prerequisites": [
      "networking-101"
    ],
    "lessons": [
      {
        "id": "web-1",
        "title": "How the Web Works",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "web-2",
        "title": "HTTP Deep Dive",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "web-3",
        "title": "HTML & Forms",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "web-4",
        "title": "Sessions & Authentication",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "web-5",
        "title": "REST APIs",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "web-6",
        "title": "CORS & Same-Origin Policy",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "web-7",
        "title": "Browser Storage & Client-Side Security",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "web-8",
        "title": "Browser Security Features",
        "image": null,
        "hasQuiz": true
      }
    ]
  },
  {
    "id": "web-recon-101",
    "title": "Web Reconnaissance 101",
    "categoryId": "web-security",
    "description": "Gather intelligence on web targets. Learn subdomain enumeration, directory brute-forcing, and fingerprinting.",
    "overview": "Reconnaissance is 80% of hacking. This course teaches you to discover subdomains, identify technologies, find hidden directories, and map out a target’s attack surface using free tools.",
    "estimatedMinutes": 55,
    "cpCost": 75,
    "skillLevel": "intermediate",
    "learningObjectives": [
      "Use tools like Sublist3r and Amass for subdomain enumeration",
      "Perform directory brute-forcing with ffuf and dirb",
      "Fingerprint web technologies using WhatWeb and Wappalyzer",
      "Map out a target’s attack surface from reconnaissance data"
    ],
    "prerequisites": [
      "web-technologies-101"
    ],
    "popular": true,
    "lessons": [
      {
        "id": "recon-1",
        "title": "What is Reconnaissance?",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "recon-2",
        "title": "WHOIS & DNS Enumeration",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "recon-3",
        "title": "Subdomain Enumeration",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "recon-4",
        "title": "Directory Brute-Forcing",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "recon-5",
        "title": "Technology Fingerprinting",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "recon-6",
        "title": "Building a Recon Report",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "recon-7",
        "title": "Google Hacking & Advanced Dorking",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "recon-8",
        "title": "Automating Recon with Scripts",
        "image": null,
        "hasQuiz": true
      }
    ]
  },
  {
    "id": "burp-suite-101",
    "title": "Burp Suite 101",
    "categoryId": "tools",
    "description": "The industry standard for web application security testing. Learn to intercept, modify, and replay HTTP traffic.",
    "overview": "Burp Suite is the Swiss Army knife of web security testing. This course teaches you to set up the proxy, intercept requests, use Repeater and Intruder, and analyze web traffic like a professional penetration tester.",
    "estimatedMinutes": 65,
    "cpCost": 100,
    "skillLevel": "intermediate",
    "learningObjectives": [
      "Configure Burp Suite as an intercepting proxy",
      "Intercept, inspect, and modify HTTP requests in real time",
      "Use Repeater to manually craft and resend requests",
      "Use Intruder to automate parameter fuzzing and brute-force attacks"
    ],
    "prerequisites": [
      "web-technologies-101"
    ],
    "lessons": [
      {
        "id": "burp-1",
        "title": "What is Burp Suite?",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "burp-2",
        "title": "Setting Up the Proxy",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "burp-3",
        "title": "Intercepting Requests",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "burp-4",
        "title": "Repeater Tool",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "burp-5",
        "title": "Intruder Tool",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "burp-6",
        "title": "Practical Exercise",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "burp-7",
        "title": "Burp Collaborator & Out-of-Band Testing",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "burp-8",
        "title": "Burp Extensions & BApp Store",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "burp-9",
        "title": "Advanced Burp Techniques",
        "image": null,
        "hasQuiz": true
      }
    ]
  },
  {
    "id": "sql-injection-101",
    "title": "SQL Injection 101",
    "categoryId": "web-security",
    "description": "The most infamous web vulnerability. Learn to find, exploit, and prevent SQL injection attacks.",
    "overview": "SQL injection has been the #1 web vulnerability for two decades. This course teaches you how databases work, how SQL queries are constructed, and how attackers inject malicious SQL to extract data, bypass auth, and compromise systems.",
    "estimatedMinutes": 85,
    "cpCost": 100,
    "skillLevel": "intermediate",
    "learningObjectives": [
      "Understand how SQL databases store and retrieve data",
      "Identify SQL injection points in web applications",
      "Exploit SQLi to bypass authentication and extract data",
      "Apply parameterized queries and prepared statements as defenses"
    ],
    "prerequisites": [
      "web-technologies-101"
    ],
    "popular": true,
    "lessons": [
      {
        "id": "sql-1",
        "title": "What is SQL?",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "sql-2",
        "title": "SELECT & WHERE",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "sql-3",
        "title": "SQL Injection Discovery",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "sql-4",
        "title": "Bypassing Authentication",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "sql-5",
        "title": "Extracting Data with UNION",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "sql-6",
        "title": "Prevention & Mitigation",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "sql-7",
        "title": "Blind SQL Injection",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "sql-8",
        "title": "NoSQL Injection",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "sql-9",
        "title": "Second-Order SQL Injection",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "sql-10",
        "title": "SQL Injection Automation with sqlmap",
        "image": null,
        "hasQuiz": true
      }
    ]
  },
  {
    "id": "wifi-fundamentals-101",
    "title": "Wi-Fi Fundamentals 101",
    "categoryId": "wireless",
    "description": "Understand wireless networks from the radio waves up. Learn about encryption, authentication, and common attacks.",
    "overview": "Wireless networks are everywhere and often the weakest link. This course covers how Wi-Fi works, the difference between 2.4 GHz and 5 GHz, WPA2/WPA3 encryption, and the basics of wireless reconnaissance and attacks.",
    "estimatedMinutes": 55,
    "cpCost": 75,
    "skillLevel": "beginner",
    "learningObjectives": [
      "Explain how Wi-Fi uses radio frequencies to transmit data",
      "Understand the difference between 2.4 GHz and 5 GHz bands",
      "Describe WPA2 and WPA3 encryption mechanisms",
      "Identify common wireless attack vectors and mitigations"
    ],
    "lessons": [
      {
        "id": "wf-1",
        "title": "How Wi-Fi Works",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "wf-2",
        "title": "2.4 GHz vs 5 GHz",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "wf-3",
        "title": "WPA2 & WPA3",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "wf-4",
        "title": "Wireless Reconnaissance",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "wf-5",
        "title": "Security Best Practices",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "wf-6",
        "title": "Deauthentication Attacks & Capture",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "wf-7",
        "title": "PMKID Attack & WPA3",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "wf-8",
        "title": "Cracking Wi-Fi Passwords",
        "image": null,
        "hasQuiz": true
      }
    ]
  },
  {
    "id": "nmap-101",
    "title": "Nmap 101",
    "categoryId": "tools",
    "description": "The network mapper every hacker must master. Learn to scan hosts, discover services, and fingerprint operating systems.",
    "overview": "Nmap is the most widely used network discovery tool in security. This course teaches you to scan networks, detect open ports, identify running services, and fingerprint operating systems, the essential first step in any network assessment.",
    "estimatedMinutes": 60,
    "cpCost": 75,
    "skillLevel": "beginner",
    "learningObjectives": [
      "Perform basic and advanced scans with Nmap",
      "Detect open ports and identify running services",
      "Fingerprint operating systems remotely",
      "Write NSE scripts for automated reconnaissance"
    ],
    "prerequisites": [
      "networking-101"
    ],
    "popular": true,
    "lessons": [
      {
        "id": "nm-1",
        "title": "What is Nmap?",
        "image": null,
        "hasQuiz": true,
        "hasTerminal": true,
        "terminalTitle": "lesson-terminal"
      },
      {
        "id": "nm-2",
        "title": "Basic Scanning",
        "image": null,
        "hasQuiz": true,
        "hasTerminal": true,
        "terminalTitle": "lesson-terminal"
      },
      {
        "id": "nm-3",
        "title": "Port Discovery",
        "image": null,
        "hasQuiz": true,
        "hasTerminal": true,
        "terminalTitle": "lesson-terminal"
      },
      {
        "id": "nm-4",
        "title": "Service Version Detection",
        "image": null,
        "hasQuiz": true,
        "hasTerminal": true,
        "terminalTitle": "lesson-terminal"
      },
      {
        "id": "nm-5",
        "title": "OS Fingerprinting",
        "image": null,
        "hasQuiz": true,
        "hasTerminal": true,
        "terminalTitle": "lesson-terminal"
      },
      {
        "id": "nm-6",
        "title": "NSE Scripts",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "nm-7",
        "title": "Advanced Scan Types",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "nm-8",
        "title": "Performance & Firewall Evasion",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "nm-9",
        "title": "Output Formats & Automation",
        "image": null,
        "hasQuiz": true
      }
    ]
  },
  {
    "id": "wireshark-101",
    "title": "Wireshark 101",
    "categoryId": "tools",
    "description": "See every packet on the wire. Learn to capture, filter, and analyze network traffic like a forensics expert.",
    "overview": "Wireshark lets you see exactly what’s happening on a network. This course teaches you to capture live traffic, apply display and capture filters, follow TCP streams, and identify malicious patterns in packet captures.",
    "estimatedMinutes": 65,
    "cpCost": 75,
    "skillLevel": "intermediate",
    "learningObjectives": [
      "Capture live network traffic with Wireshark",
      "Apply display filters to isolate specific protocols and hosts",
      "Follow TCP streams to reconstruct conversations",
      "Identify common malicious traffic patterns in packet captures"
    ],
    "prerequisites": [
      "networking-101"
    ],
    "lessons": [
      {
        "id": "ws-1",
        "title": "What is Wireshark?",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "ws-2",
        "title": "Capturing Traffic",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "ws-3",
        "title": "Display Filters",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "ws-4",
        "title": "Following Streams",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "ws-5",
        "title": "Analyzing HTTP Traffic",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "ws-6",
        "title": "Identifying Malicious Traffic",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "ws-7",
        "title": "TShark: Command-Line Wireshark",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "ws-8",
        "title": "TLS Decryption & Advanced Analysis",
        "image": null,
        "hasQuiz": true
      },
      {
        "id": "ws-9",
        "title": "Forensic Analysis & Custom Filters",
        "image": null,
        "hasQuiz": true
      }
    ]
  }
];

export const getCourseMetaById = (id: string): CourseMeta | undefined =>
  COURSES_META.find((course) => course.id === id);

export const getCategoryMetaById = (id: string): CourseCategoryMeta | undefined =>
  COURSE_CATEGORIES_META.find((category) => category.id === id);

export type Course = CourseMeta;
export type Lesson = CourseLessonMeta;
export type CourseCategory = CourseCategoryMeta;

export const COURSES = COURSES_META;
export const COURSE_CATEGORIES = COURSE_CATEGORIES_META;

export const getCourseById = getCourseMetaById;
export const getCategoryById = getCategoryMetaById;
export const getCoursesByCategory = (categoryId: string): CourseMeta[] =>
  COURSES_META.filter((course) => course.categoryId === categoryId);
