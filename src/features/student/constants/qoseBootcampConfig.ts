import { BOOTCAMP_CONFIG } from './bootcampConfig';
import type { BootcampConfig, BootcampPhase, BootcampRoom } from './bootcampStructure';
import type { QuizQuestion } from '@/features/student/data/courses/types';

const trueFalse = (trueStatement: string, falseStatement: string): QuizQuestion[] => [
  {
    id: 'q1',
    question: trueStatement,
    options: ['True', 'False'],
    correctIndex: 0,
    explanation: 'This statement matches the room objective.',
  },
  {
    id: 'q2',
    question: falseStatement,
    options: ['True', 'False'],
    correctIndex: 1,
    explanation: 'This statement contradicts the room objective.',
  },
];

interface RoomContent {
  id: string;
  title: string;
  overview: string;
  objective: string;
  context: string;
  practice: string;
  trueStatement: string;
  falseStatement: string;
}

type ModuleRoomContent = RoomContent & { moduleId: number; moduleTitle: string };

const withModule = (
  moduleId: number,
  moduleTitle: string,
  rooms: RoomContent[],
): ModuleRoomContent[] => rooms.map((room) => ({ ...room, moduleId, moduleTitle }));

const makeRoom = (content: ModuleRoomContent): BootcampRoom => ({
  id: content.id,
  title: content.title,
  overview: content.overview,
  moduleId: content.moduleId,
  moduleTitle: content.moduleTitle,
  estimatedMinutes: 25,
  steps: [
    {
      title: 'Objective',
      instruction: `**Goal.** ${content.objective}\n\nWrite down the objective in your notes before you begin. Every action in this room must support it.`,
      image: null,
    },
    {
      title: 'Context',
      instruction: `**Why it matters.** ${content.context}\n\n> Keep all activity inside the authorised QOSE lab environment.`,
      image: null,
    },
    {
      title: 'Practice',
      instruction: `**Do the work.** ${content.practice}\n\nRecord commands, observations and evidence as you go. Your notes become the raw material for the capstone report.`,
      image: null,
    },
    {
      title: 'Knowledge check',
      instruction: `Answer both statements before completing the room. The quiz is graded on the server and a pass is required.\n\n${content.overview}`,
      image: null,
      quiz: trueFalse(content.trueStatement, content.falseStatement),
    },
  ],
});

const phase = (id: string, title: string, codename: string, rooms: ModuleRoomContent[]): BootcampPhase => ({
  id,
  title,
  codename,
  rooms: rooms.map(makeRoom),
});

const MODULE_1: RoomContent[] = [
  {
    id: '101',
    title: 'Engagement scoping & rules of engagement',
    overview: 'Define scope, authorisation and rules of engagement for a small target environment.',
    objective: 'Produce a scope statement that lists in-scope assets, explicit exclusions and the agreed testing window.',
    context: 'A professional assessment is defined by its boundaries. Without written scope, even a well-intentioned test becomes unauthorised access. Rules of engagement also define emergency contacts, allowed techniques and stop conditions.',
    practice: 'Read the Week-1 scenario brief. Mark each asset as in scope, out of scope or uncertain, and write one sentence justifying each decision. Identify the escalation contact for an accidental impact.',
    trueStatement: 'Work outside the agreed scope is not authorised even when a vulnerability is visible.',
    falseStatement: 'A verbal go-ahead from one team member is sufficient to test every system in the organisation.',
  },
  {
    id: '102',
    title: 'Target identification & enumeration',
    overview: 'Identify the target environment and enumerate its exposed services and applications.',
    objective: 'Build a verified inventory of hosts, ports and services for the in-scope target.',
    context: 'Enumeration replaces guesses with facts. Accurate inventory drives prioritisation and prevents wasted effort on services that are not reachable.',
    practice: 'Run a conservative service scan against the lab target, save the output and annotate each open port with the service and version you observed. Do not scan excluded hosts.',
    trueStatement: 'Enumeration should record only what is needed to build an accurate target inventory.',
    falseStatement: 'Scanning every discovered IP is required once a single domain is in scope.',
  },
  {
    id: '103',
    title: 'Attack-surface mapping',
    overview: 'Map the Week-1 target attack surface and document the evidence.',
    objective: 'Turn the inventory into an attack-surface map showing services, applications and trust boundaries.',
    context: 'An attack surface map explains where an adversary could interact with the system. It is the bridge between raw scan output and a test plan.',
    practice: 'Group your enumerated services by function, mark likely trust boundaries and note one realistic attack hypothesis for each group. Capture screenshots of the evidence.',
    trueStatement: 'An attack surface map includes services, applications and trust boundaries.',
    falseStatement: 'A map is complete once the web homepage has been visited.',
  },
  {
    id: '104',
    title: 'Challenge: Scope discipline',
    overview: 'Identify the one out-of-scope action among decoys and justify the decision.',
    objective: 'Demonstrate disciplined judgement when a tempting target sits just outside the agreed scope.',
    context: 'Real engagements include decoys and adjacent systems. The ability to stop is a professional skill, not a missed opportunity.',
    practice: 'Review the challenge brief, list every proposed action, then mark the single action that must not be taken and quote the scope clause that forbids it.',
    trueStatement: 'When a target looks tempting but is out of scope, the right action is to document and stop.',
    falseStatement: 'Out-of-scope systems can be tested quietly if they are on the same subnet.',
  },
];

const MODULE_2: RoomContent[] = [
  {
    id: '201',
    title: 'Passive recon & OSINT',
    overview: 'Gather passive intelligence on a fictional organisation without touching its systems.',
    objective: 'Collect public information about the fictional target and record each source.',
    context: 'Passive reconnaissance leaves no direct trace on the target. Public records, DNS data and published material often reveal more than an aggressive scan.',
    practice: 'Use only public sources permitted by the lab brief. Build a profile of the organisation, its technologies and personnel roles, citing where each fact came from.',
    trueStatement: 'Passive reconnaissance can be performed without sending packets to the target.',
    falseStatement: 'OSINT always requires direct interaction with the target’s production servers.',
  },
  {
    id: '202',
    title: 'DNS & subdomain enumeration',
    overview: 'Enumerate domains and subdomains, then resolve them to IP addresses.',
    objective: 'Discover subdomains and map them to addresses using permitted DNS techniques.',
    context: 'Subdomains frequently expose staging, administrative or forgotten services that are absent from the main website.',
    practice: 'Run the lab-provided wordlist against the target zone, verify each result by resolution and record which records are authoritative.',
    trueStatement: 'Subdomain discovery can reveal services that are not linked from the main site.',
    falseStatement: 'DNS records never expose infrastructure details.',
  },
  {
    id: '203',
    title: 'Nmap service & HTTP enumeration',
    overview: 'Enumerate services and HTTP endpoints with Nmap and supporting tools.',
    objective: 'Identify service versions and HTTP endpoints and explain what each reveals.',
    context: 'Version and endpoint data let you match observed services to known weaknesses and avoid blind exploitation.',
    practice: 'Perform a service-version scan, inspect the discovered HTTP paths and save annotated output for each finding.',
    trueStatement: 'Service version detection helps match discovered services to known weaknesses.',
    falseStatement: 'Aggressive scans should be the first step against every production asset.',
  },
  {
    id: '204',
    title: 'Challenge: Blind map',
    overview: 'Build the attack surface from a single seed with no hints.',
    objective: 'Produce a defensible attack-surface map starting from one known identifier.',
    context: 'Real assessments rarely arrive with a complete inventory. You must expand from a seed while tracking confidence and provenance.',
    practice: 'Start from the provided seed, enumerate outward, and label each discovered asset with the source and a confidence level. Do not guess assets you cannot verify.',
    trueStatement: 'A blind map should still record sources and confidence levels for each finding.',
    falseStatement: 'If no hints are provided, mapping cannot begin.',
  },
];

const MODULE_3: RoomContent[] = [
  {
    id: '301',
    title: 'Burp Suite interception & parameter tampering',
    overview: 'Intercept requests, modify parameters and inspect cookies in Burp Suite.',
    objective: 'Observe a request/response pair and safely alter a parameter to learn how the application responds.',
    context: 'Proxy interception shows what the browser actually sends. Parameters and cookies are the primary inputs an attacker can influence.',
    practice: 'Configure the lab browser proxy, intercept a request, change one parameter and compare the response with the original. Keep a copy of both requests.',
    trueStatement: 'Intercepting a request lets you observe and modify parameters before they reach the server.',
    falseStatement: 'Changing a parameter in the browser never affects the server-side decision.',
  },
  {
    id: '302',
    title: 'Session & authentication analysis',
    overview: 'Map authentication behaviour and analyse session handling.',
    objective: 'Describe how the lab application authenticates users and maintains session state.',
    context: 'Authentication proves identity; authorisation decides access. Session handling binds the two across requests and is a frequent source of flaws.',
    practice: 'Log in, capture the session cookie, log out and repeat. Record how the cookie changes and whether it is invalidated after logout.',
    trueStatement: 'Session identifiers should be unpredictable and invalidated after logout.',
    falseStatement: 'A cookie that looks random is automatically safe.',
  },
  {
    id: '303',
    title: 'Access-control / IDOR discovery',
    overview: 'Find access-control and IDOR weaknesses in the lab application.',
    objective: 'Test whether object identifiers are authorised against the current user.',
    context: 'Insecure direct object references occur when a server trusts a client-supplied identifier without checking the requester’s rights.',
    practice: 'Using two lab accounts where provided, change an object identifier and record whether access is denied. Never access real user data outside the lab.',
    trueStatement: 'Changing an object identifier can reveal missing authorisation checks.',
    falseStatement: 'IDOR only affects hidden administrator pages.',
  },
  {
    id: '304',
    title: 'Challenge: Unfamiliar app',
    overview: 'Map a new application with no guidance and record its functionality and auth model.',
    objective: 'Independently enumerate an unfamiliar application and document its core workflow.',
    context: 'Tool familiarity is less valuable than a repeatable method for understanding an unknown application.',
    practice: 'Browse the application as a normal user, list every endpoint you discover and sketch the authentication and authorisation model before testing anything.',
    trueStatement: 'Mapping an unfamiliar app should start with its intended functionality.',
    falseStatement: 'You should start by attacking endpoints you have not discovered.',
  },
];

const MODULE_4: RoomContent[] = [
  {
    id: '401',
    title: 'SQL injection validation',
    overview: 'Discover and validate SQL injection in the lab and capture evidence.',
    objective: 'Confirm a SQL injection weakness safely and document the evidence without extracting unrelated data.',
    context: 'SQL injection arises when untrusted input is treated as query structure. Parameterised queries keep data separate from code.',
    practice: 'Submit a benign probe in the lab form, observe the response difference and record the exact input and output. Stop once impact is demonstrated.',
    trueStatement: 'Parameterised queries are the primary defence against SQL injection.',
    falseStatement: 'Input length limits alone prevent SQL injection.',
  },
  {
    id: '402',
    title: 'XSS & CSRF',
    overview: 'Validate cross-site scripting and cross-site request forgery findings.',
    objective: 'Distinguish reflected/stored XSS from CSRF and explain the defence for each.',
    context: 'XSS executes attacker script in a victim’s browser; CSRF makes a browser submit an unwanted request. They require different controls.',
    practice: 'In the lab, submit a harmless marker to a reflected input and observe where it appears. Then inspect a state-changing form for anti-CSRF tokens.',
    trueStatement: 'Output encoding and CSP help reduce XSS impact.',
    falseStatement: 'CSRF tokens are only needed on GET requests.',
  },
  {
    id: '403',
    title: 'Business-logic & access-control failure',
    overview: 'Identify an application whose logic is wrong even though it works as coded.',
    objective: 'Find one workflow that can be abused without relying on a classic injection flaw.',
    context: 'Logic flaws arise when valid operations are performed in an unintended order or by the wrong user. Automated scanners rarely detect them.',
    practice: 'Walk through a multi-step lab workflow, then repeat a step out of order or with a different account and document the result.',
    trueStatement: 'Business logic flaws can exist even when input validation is correct.',
    falseStatement: 'A workflow that works as coded cannot have a logic flaw.',
  },
  {
    id: '404',
    title: 'Challenge: Logic first',
    overview: 'Exploit a logic flaw and document the finding and remediation.',
    objective: 'Validate a logic weakness and write a concise finding with a remediation suggestion.',
    context: 'Clients value precise explanations of business impact more than tool output. A logic finding must explain intended versus actual behaviour.',
    practice: 'Choose the challenge target, demonstrate the flaw once, and write a finding with steps, impact and a concrete fix.',
    trueStatement: 'Documenting the intended workflow helps identify logic abuse.',
    falseStatement: 'Logic flaws are always found by automated scanners.',
  },
];

const MODULE_5: RoomContent[] = [
  {
    id: '501',
    title: 'SSRF',
    overview: 'Validate server-side request forgery against an API-backed application.',
    objective: 'Identify a URL-fetching feature and explain how unvalidated destinations create risk.',
    context: 'SSRF turns the server into a proxy for attacker-chosen requests, potentially reaching internal services that are not externally exposed.',
    practice: 'Use the lab’s allowlisted callback host to confirm that the server fetches a supplied URL. Record whether internal addresses are rejected.',
    trueStatement: 'SSRF occurs when a server fetches a URL influenced by the user without validation.',
    falseStatement: 'SSRF only affects client-side JavaScript.',
  },
  {
    id: '502',
    title: 'Command injection',
    overview: 'Discover and validate command injection in a controlled lab.',
    objective: 'Recognise when user input reaches a shell and demonstrate impact with a harmless lab command.',
    context: 'Command injection occurs when input is concatenated into a command string. Safe APIs and strict input handling prevent it.',
    practice: 'Submit a harmless command separator in the lab input, observe whether output changes, and record the exact parameter responsible.',
    trueStatement: 'Avoiding shell interpolation and using safe APIs reduces command injection risk.',
    falseStatement: 'Escaping quotes is a complete defence against command injection.',
  },
  {
    id: '503',
    title: 'JWT & API auth bypass',
    overview: 'Analyse JWT handling and API authorisation weaknesses.',
    objective: 'Inspect a token, identify its claims and test whether the API enforces them.',
    context: 'Decoding a JWT is not verification. Signature checks and claim validation must happen on every request.',
    practice: 'Decode the lab token, list its claims, then test whether changing a claim without a valid signature is accepted. Record the API response.',
    trueStatement: 'JWT signatures should be verified and claims checked on every request.',
    falseStatement: 'Decoding a JWT proves the claims are trustworthy.',
  },
  {
    id: '504',
    title: 'Challenge: Triaged target',
    overview: 'Rank several vulnerabilities and justify which to attack first.',
    objective: 'Prioritise findings using impact, exploitability and exposure.',
    context: 'A triaged target forces realistic decisions: not every finding deserves immediate attention.',
    practice: 'List each lab finding, score it for impact and exposure, then write a short justification for your top choice.',
    trueStatement: 'Triage should consider impact, exploitability and exposure.',
    falseStatement: 'Findings should always be ranked by the order they were discovered.',
  },
];

const MODULE_6: RoomContent[] = [
  {
    id: '601',
    title: 'Service enumeration (SMB/FTP/SSH)',
    overview: 'Enumerate common internal services and record exposed versions and shares.',
    objective: 'Inventory SMB, FTP and SSH services on the lab network with version and configuration notes.',
    context: 'Internal services often expose useful version banners and misconfigured shares. Enumeration must be authorised and contained.',
    practice: 'Scan only the lab subnet, record banners and list any anonymous shares you discover. Note which findings need further validation.',
    trueStatement: 'Service banners can help identify versions and likely misconfigurations.',
    falseStatement: 'A closed port proves the host has no vulnerabilities.',
  },
  {
    id: '602',
    title: 'SNMP & DNS enumeration',
    overview: 'Enumerate SNMP and DNS information on the simulated network.',
    objective: 'Extract permitted SNMP and DNS information and explain what it reveals.',
    context: 'Default community strings and permissive zone transfers can leak hostnames, users and network topology.',
    practice: 'Query the lab SNMP service with the supplied community string and perform an allowed zone transfer. Save the output as evidence.',
    trueStatement: 'SNMP with default community strings can leak network information.',
    falseStatement: 'DNS is only used to map names to addresses and never reveals other data.',
  },
  {
    id: '603',
    title: 'Traffic analysis with Wireshark/Netcat',
    overview: 'Capture and analyse network traffic to understand what is happening on the wire.',
    objective: 'Capture lab traffic and identify protocols, endpoints and any cleartext values.',
    context: 'Packet analysis confirms what protocols actually do, rather than what documentation claims.',
    practice: 'Start a capture on the lab interface, generate the prescribed traffic and filter by protocol. Annotate one interesting packet.',
    trueStatement: 'Packet captures can reveal protocols and cleartext credentials.',
    falseStatement: 'Capturing traffic on a shared segment never exposes other users’ data.',
  },
  {
    id: '604',
    title: 'Challenge: Segmented network',
    overview: 'Find the reachable path across network segments.',
    objective: 'Determine which lab segment can be reached and document the path.',
    context: 'Segmentation limits reachability. A firewall result is one observation, not proof that no alternative path exists.',
    practice: 'Map each segment from the provided host, test allowed pathways only, and record the route that succeeds.',
    trueStatement: 'Segmentation should limit reachability between trust zones.',
    falseStatement: 'A firewall rule that blocks you proves no path exists at all.',
  },
];

const MODULE_7: RoomContent[] = [
  {
    id: '701',
    title: 'Linux privilege escalation',
    overview: 'Enumerate permissions, SUID/SGID, capabilities, cron and writable paths to escalate on Linux.',
    objective: 'Identify at least one realistic local escalation path on the Linux lab host.',
    context: 'Privilege escalation is usually a configuration problem: overly permissive files, elevated binaries or scheduled tasks.',
    practice: 'Run the lab enumeration checklist, record SUID binaries and writable cron paths, and validate one path with the provided lab user.',
    trueStatement: 'SUID binaries, capabilities and writable cron paths are common privesc checks.',
    falseStatement: 'A standard user can always read /etc/shadow.',
  },
  {
    id: '702',
    title: 'Windows local privilege escalation',
    overview: 'Enumerate users, services, PowerShell and registry concepts to escalate on Windows.',
    objective: 'Identify a local Windows escalation path and explain the permission that enables it.',
    context: 'Windows escalation often involves service permissions, tokens or registry entries rather than file modes.',
    practice: 'Use the lab account to enumerate services and groups, then validate the provided escalation path and capture evidence.',
    trueStatement: 'Service permissions and token privileges can create escalation paths.',
    falseStatement: 'Windows does not use access tokens.',
  },
  {
    id: '703',
    title: 'Two-host evidence chain',
    overview: 'Document an evidence chain across both operating systems.',
    objective: 'Produce a timeline linking initial access to administrative access on both lab hosts.',
    context: 'A report must show how each step enabled the next. Isolated screenshots without a chain are weak evidence.',
    practice: 'Write a timeline with timestamps, commands and outcomes for each host, then identify the step where privilege changed.',
    trueStatement: 'Evidence should link each step from initial access to administrative access.',
    falseStatement: 'Screenshots alone are sufficient evidence for every step.',
  },
  {
    id: '704',
    title: 'Challenge: Two OS, one objective',
    overview: 'Escalate privileges on both hosts to reach the objective.',
    objective: 'Complete the two-host escalation challenge and report the distinct techniques used.',
    context: 'The same goal often requires different mechanisms on Linux and Windows.',
    practice: 'Complete both hosts, then write a comparison of the escalation mechanisms and what they reveal about each platform.',
    trueStatement: 'The same objective may require different techniques on Linux and Windows.',
    falseStatement: 'Linux and Windows privilege escalation use identical mechanisms.',
  },
];

const MODULE_8: RoomContent[] = [
  {
    id: '801',
    title: 'AP & client discovery',
    overview: 'Discover access points and clients in the isolated wireless lab.',
    objective: 'Inventory access points and associated clients using monitor mode in the lab.',
    context: 'Wireless assessments begin with the radio environment: which networks exist and which clients are connected.',
    practice: 'Put the lab adapter into monitor mode, capture beacons and record SSIDs, channels and client counts.',
    trueStatement: 'Wireless discovery includes access points and associated clients.',
    falseStatement: 'Only the SSID matters in a wireless assessment.',
  },
  {
    id: '802',
    title: 'Capture & analyse WLAN traffic',
    overview: 'Capture and analyse wireless traffic within the controlled lab.',
    objective: 'Capture management frames and identify the authentication exchange used by the lab network.',
    context: 'Management frames reveal how clients and access points negotiate authentication without touching any production network.',
    practice: 'Capture the lab handshake, filter for management frames and annotate the steps in the exchange.',
    trueStatement: 'Monitor mode is typically required to capture wireless frames.',
    falseStatement: 'A standard managed interface can capture all nearby management frames.',
  },
  {
    id: '803',
    title: 'Configuration & authentication assessment',
    overview: 'Assess wireless configuration and authentication weaknesses.',
    objective: 'Identify configuration or authentication weaknesses in the lab WLAN.',
    context: 'Weak authentication modes and outdated encryption remain common findings even when a network is hidden.',
    practice: 'Review the captured frames, identify the security suite in use and list any weaknesses permitted by the lab scope.',
    trueStatement: 'Weak authentication and outdated encryption are common WLAN findings.',
    falseStatement: 'A hidden SSID provides strong security by itself.',
  },
  {
    id: '804',
    title: 'Challenge: Assess the WLAN',
    overview: 'Produce a constrained wireless assessment entirely within the lab.',
    objective: 'Complete a short wireless assessment and write a finding with remediation.',
    context: 'Wireless testing must stay inside the authorised lab. Nearby public networks are never valid practice targets.',
    practice: 'Follow the lab scope, perform the permitted capture and analysis, and write one finding with a concrete remediation.',
    trueStatement: 'A wireless assessment should stay within the authorised lab environment.',
    falseStatement: 'Testing nearby public Wi-Fi is acceptable practice.',
  },
];

const MODULE_9: RoomContent[] = [
  {
    id: '901',
    title: 'Domain enumeration',
    overview: 'Enumerate users, groups and computers in a small Active Directory environment.',
    objective: 'Inventory domain objects and identify interesting group memberships.',
    context: 'Active Directory stores identity and trust relationships. Enumeration reveals how those relationships could be abused.',
    practice: 'From the lab user account, enumerate users, groups and computers with the supplied tools and save the output.',
    trueStatement: 'Domain enumeration identifies users, groups and computers.',
    falseStatement: 'Active Directory has no concept of trust relationships.',
  },
  {
    id: '902',
    title: 'LDAP & SMB enumeration',
    overview: 'Enumerate the domain over LDAP and SMB and record relationships.',
    objective: 'Query LDAP and SMB within the lab and document what each protocol exposes.',
    context: 'LDAP exposes directory objects; SMB exposes shares and session information. Both are legitimate enumeration channels in an authorized test.',
    practice: 'Run the provided LDAP query set, list accessible shares and note any relationships between users and hosts.',
    trueStatement: 'LDAP queries can reveal domain objects when access is permitted.',
    falseStatement: 'SMB never exposes share information.',
  },
  {
    id: '903',
    title: 'BloodHound mapping',
    overview: 'Collect and map domain relationships with BloodHound.',
    objective: 'Ingest lab data into BloodHound and identify one potential privilege path.',
    context: 'Graph analysis makes implicit relationships visible, such as a user with lateral access to a privileged host.',
    practice: 'Run the collector in the lab, ingest the data and examine one short path. Record the edges that make it possible.',
    trueStatement: 'BloodHound visualises relationships and potential privilege paths.',
    falseStatement: 'BloodHound creates new admin accounts in the domain.',
  },
  {
    id: '904',
    title: 'Challenge: Path to Domain',
    overview: 'Find a privilege path from a standard user to the domain.',
    objective: 'Discover and document a privilege path using only lab-provided access.',
    context: 'Domain compromise often chains ordinary permissions rather than relying on a single dramatic exploit.',
    practice: 'Map the environment, select a short path and validate each step in the lab. Stop when the objective is reached.',
    trueStatement: 'Attack paths often combine group membership, privileges and trust.',
    falseStatement: 'Domain compromise always requires a zero-day exploit.',
  },
];

const MODULE_10: RoomContent[] = [
  {
    id: '1001',
    title: 'Kerberos & NTLM concepts in the lab',
    overview: 'Practise Kerberos and NTLM concepts against the lab domain.',
    objective: 'Explain the difference between ticket-based and challenge-response authentication.',
    context: 'Kerberos and NTLM behave differently, and each has its own abuse patterns in an enterprise environment.',
    practice: 'Observe a lab authentication exchange and label which protocol was used and what artifact was produced.',
    trueStatement: 'Kerberos uses tickets, while NTLM uses challenge-response authentication.',
    falseStatement: 'Kerberos and NTLM are the same protocol.',
  },
  {
    id: '1002',
    title: 'GPO & credential exposure',
    overview: 'Identify Group Policy and credential-exposure weaknesses.',
    objective: 'Find one lab configuration that exposes credentials through policy or preference data.',
    context: 'Group Policy is a powerful management channel; misconfigured preferences can leave reusable credentials behind.',
    practice: 'Inspect the lab policy shares, identify exposed values and document the affected accounts without copying secrets into your notes.',
    trueStatement: 'Group Policy can expose credentials when poorly configured.',
    falseStatement: 'Group Policy objects are never readable by domain users.',
  },
  {
    id: '1003',
    title: 'Lateral movement path',
    overview: 'Move laterally through the environment toward the objective.',
    objective: 'Follow an authorised lateral path and record each hop.',
    context: 'Lateral movement expands access using legitimate credentials and trusted relationships.',
    practice: 'Use only lab-provided accounts, move along the mapped path and record the host, account and technique for each hop.',
    trueStatement: 'Lateral movement should be mapped and authorised within the lab.',
    falseStatement: 'Using captured credentials outside the lab is fine if they work.',
  },
  {
    id: '1004',
    title: 'Challenge: Undisclosed path',
    overview: 'Discover the full enterprise attack path without being given the route.',
    objective: 'Independently map and validate an undisclosed attack path in the lab.',
    context: 'Enterprise assessments rarely hand you the route. Mapping relationships before acting prevents noisy and damaging mistakes.',
    practice: 'Build the path from collected data, validate each edge in order and write the path as a clear sequence of steps.',
    trueStatement: 'Undisclosed paths require mapping relationships before acting.',
    falseStatement: 'You should try every credential on every host until something works.',
  },
];

const MODULE_11: RoomContent[] = [
  {
    id: '1101',
    title: 'Python HTTP/directory enumerator',
    overview: 'Build a Python enumerator for HTTP endpoints and directories.',
    objective: 'Write a small Python script that checks a list of paths and reports status codes.',
    context: 'Automation is useful when a task is repetitive, but uncontrolled concurrency can overload a service and corrupt results.',
    practice: 'Implement timeouts, a modest request rate and clear output. Test only against the lab target.',
    trueStatement: 'An enumerator should handle timeouts and avoid hammering the target.',
    falseStatement: 'Unlimited concurrency always improves accuracy.',
  },
  {
    id: '1102',
    title: 'Bash evidence collector',
    overview: 'Automate evidence collection with a Bash pipeline.',
    objective: 'Create a Bash pipeline that captures command output with timestamps.',
    context: 'Evidence without context is hard to defend. Timestamps and exact commands make findings reproducible.',
    practice: 'Write a script that records the command, timestamp and output for one lab enumeration task, then run it once.',
    trueStatement: 'Evidence collectors should preserve timestamps and command output.',
    falseStatement: 'Evidence collection can skip logging as long as the final answer is right.',
  },
  {
    id: '1103',
    title: 'Report generator',
    overview: 'Generate a simple assessment-report from collected findings.',
    objective: 'Produce a basic report skeleton from structured finding notes.',
    context: 'Generated reports accelerate drafting but still require human verification of accuracy and impact.',
    practice: 'Convert your lab notes into a finding template with summary, evidence, impact and remediation, then review each claim.',
    trueStatement: 'Generated reports still require human review for accuracy.',
    falseStatement: 'Automatically generated findings are always correct.',
  },
  {
    id: '1104',
    title: 'Challenge: Automate the boring',
    overview: 'Replace a manual task with a working script.',
    objective: 'Automate one repetitive lab task and verify the output against a manual run.',
    context: 'A script is only useful when its results can be trusted and repeated.',
    practice: 'Choose a task you repeated in an earlier week, script it, then compare the script output with the original manual result.',
    trueStatement: 'Automation should reduce repetition without removing verification.',
    falseStatement: 'A script is complete once it runs once successfully.',
  },
];

const MODULE_12: RoomContent[] = [
  {
    id: '1201',
    title: 'Specialisation track introductions',
    overview: 'Introduction to reverse engineering, mobile, cloud and exploit development tracks.',
    objective: 'Identify the specialisation tracks and choose one area to explore after the capstone.',
    context: 'The core programme builds a broad foundation. Specialisation tracks let you deepen a chosen area without skipping the capstone.',
    practice: 'Read each track overview and write one sentence on what each requires and how it connects to the core weeks.',
    trueStatement: 'Specialisation tracks are optional deeper paths after the core programme.',
    falseStatement: 'Choosing a track removes the need for a capstone.',
  },
  {
    id: '1202',
    title: 'Capstone engagement: recon to report',
    overview: 'Conduct the capstone engagement from recon and attack surface to evidence.',
    objective: 'Run a complete scoped engagement in the lab from reconnaissance through evidence collection.',
    context: 'The capstone integrates every prior week: scope, recon, enumeration, exploitation, evidence and reporting.',
    practice: 'Follow the capstone brief end to end, keeping a contemporaneous log of scope decisions, actions and evidence.',
    trueStatement: 'The capstone follows the full engagement lifecycle from scope to evidence.',
    falseStatement: 'The capstone can skip scoping because it is a lab.',
  },
  {
    id: '1203',
    title: 'Capstone report & technical presentation',
    overview: 'Produce the full engagement report and deliver the technical presentation.',
    objective: 'Write a professional report and prepare a short technical presentation of your findings.',
    context: 'Communication is part of the job. A technically correct finding is worthless if the client cannot understand and act on it.',
    practice: 'Compile your findings with evidence and remediation, then present the engagement summary in the lab review format.',
    trueStatement: 'A technical presentation should explain method, evidence and remediation.',
    falseStatement: 'A report only needs a list of tool commands.',
  },
];

export const QOSE_BOOTCAMP_CONFIG: BootcampConfig = {
  id: 'qose',
  title: 'QYVORA Offensive Security Engineer Bootcamp',
  phases: [
    phase(
      'phase1',
      'Entering the Profession',
      'QOSE-P01',
      [
        ...withModule(1, 'Week 1 — Offensive Security Methodology', MODULE_1),
        ...withModule(2, 'Week 2 — Professional Reconnaissance', MODULE_2),
      ],
    ),
    phase(
      'phase2',
      'Security Foundations',
      'QOSE-P02',
      [
        ...withModule(3, 'Week 3 — Web Application Security I', MODULE_3),
        ...withModule(4, 'Week 4 — Web Application Security II', MODULE_4),
      ],
    ),
    phase(
      'phase3',
      'Offensive Security Foundations',
      'QOSE-P03',
      [
        ...withModule(5, 'Week 5 — Advanced Web & API Security', MODULE_5),
        ...withModule(6, 'Week 6 — Network Security', MODULE_6),
      ],
    ),
    phase(
      'phase4',
      'Core Technical Domains',
      'QOSE-P04',
      [
        ...withModule(7, 'Week 7 — Linux + Windows Security', MODULE_7),
        ...withModule(8, 'Week 8 — Wireless Security', MODULE_8),
      ],
    ),
    phase(
      'phase5',
      'Advanced Offensive Operations',
      'QOSE-P05',
      [
        ...withModule(9, 'Week 9 — Active Directory, Part 1: Foundations', MODULE_9),
        ...withModule(10, 'Week 10 — Active Directory, Part 2 + Enterprise Attack Paths', MODULE_10),
      ],
    ),
    phase(
      'phase6',
      'Career Acceleration',
      'QOSE-P06',
      [
        ...withModule(11, 'Week 11 — Offensive Security Automation', MODULE_11),
        ...withModule(12, 'Week 12 — Advanced Security Exposure + Capstone', MODULE_12),
      ],
    ),
  ],
};

export const getBootcampConfig = (bootcampId: string | undefined): BootcampConfig =>
  String(bootcampId || '').trim().toLowerCase() === 'qose'
    ? QOSE_BOOTCAMP_CONFIG
    : BOOTCAMP_CONFIG;
