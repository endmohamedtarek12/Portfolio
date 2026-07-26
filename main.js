/* ══════════════════════════════════════════════
   NOC DASHBOARD — MAIN APPLICATION
   ══════════════════════════════════════════════ */

(function () {
  'use strict';

  // ─── DOM REFS ───
  const bootScreen = document.getElementById('bootScreen');
  const cursorGlow = document.getElementById('cursorGlow');
  const globeCanvas = document.getElementById('globeCanvas');
  const terminalInput = document.getElementById('terminalInput');
  const terminalBody = document.getElementById('terminalBody');
  const topologyCanvas = document.getElementById('topologyCanvas');
  const deviceModal = document.getElementById('deviceModal');
  const modalClose = document.getElementById('modalClose');
  const modalIcon = document.getElementById('modalIcon');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');
  const modalTags = document.getElementById('modalTags');
  const mobileToggle = document.getElementById('mobileToggle');
  const nav = document.querySelector('.noc-nav');
  const liveTimeEl = document.getElementById('liveTime');
  const uptimeEl = document.getElementById('uptime');
  const contactForm = document.getElementById('contactForm');

  // ─── BOOT SCREEN ───
  setTimeout(() => {
    bootScreen.classList.add('hide');
    document.body.style.overflow = '';
  }, 4000);
  document.body.style.overflow = 'hidden';

  // ─── CURSOR GLOW ───
  document.addEventListener('mousemove', (e) => {
    cursorGlow.style.left = e.clientX + 'px';
    cursorGlow.style.top = e.clientY + 'px';
  });

  // ─── MOBILE TOGGLE ───
  if (mobileToggle) {
    mobileToggle.addEventListener('click', () => {
      nav.classList.toggle('open');
    });
    document.querySelectorAll('.noc-nav-link').forEach(link => {
      link.addEventListener('click', () => nav.classList.remove('open'));
    });
  }

  // ══════════════════════════════════════════════
  // THREE.JS — ANIMATED GLOBE
  // ══════════════════════════════════════════════
  function initGlobe() {
    if (!globeCanvas || !window.THREE) return;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, globeCanvas.clientWidth / globeCanvas.clientHeight, 0.1, 1000);
    camera.position.z = 4.5;

    const renderer = new THREE.WebGLRenderer({
      canvas: globeCanvas,
      alpha: true,
      antialias: true
    });
    renderer.setSize(globeCanvas.clientWidth, globeCanvas.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Globe sphere
    const geo = new THREE.SphereGeometry(1.8, 48, 48);
    const mat = new THREE.MeshBasicMaterial({
      color: 0x0a1628,
      wireframe: false,
      transparent: true,
      opacity: 0.9,
    });
    const globe = new THREE.Mesh(geo, mat);
    scene.add(globe);

    // Wireframe overlay
    const wireGeo = new THREE.SphereGeometry(1.82, 24, 24);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x00d5ff,
      wireframe: true,
      transparent: true,
      opacity: 0.12,
    });
    const wireGlobe = new THREE.Mesh(wireGeo, wireMat);
    scene.add(wireGlobe);

    // Connection arcs & nodes
    const nodes = [];
    const nodeCount = 40;
    for (let i = 0; i < nodeCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos((Math.random() * 2) - 1);
      const r = 1.85;
      const x = r * Math.sin(phi) * Math.cos(theta);
      const y = r * Math.sin(phi) * Math.sin(theta);
      const z = r * Math.cos(phi);

      const dotGeo = new THREE.SphereGeometry(0.04, 6, 6);
      const dotMat = new THREE.MeshBasicMaterial({ color: 0x00d5ff, transparent: true, opacity: 0.6 });
      const dot = new THREE.Mesh(dotGeo, dotMat);
      dot.position.set(x, y, z);
      scene.add(dot);
      nodes.push(dot.position.clone());
    }

    // Connection lines
    const lineMat = new THREE.LineBasicMaterial({
      color: 0x3b82f6,
      transparent: true,
      opacity: 0.08,
    });
    for (let i = 0; i < nodes.length; i += 2) {
      for (let j = i + 1; j < nodes.length; j += 3) {
        const dist = nodes[i].distanceTo(nodes[j]);
        if (dist < 2.2 && dist > 0.3) {
          const points = [nodes[i], nodes[j]];
          const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
          const line = new THREE.Line(lineGeo, lineMat);
          scene.add(line);
        }
      }
    }

    // Ambient particles
    const particleCount = 400;
    const pGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i++) {
      positions[i] = (Math.random() - 0.5) * 20;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0x00d5ff,
      size: 0.015,
      transparent: true,
      opacity: 0.4,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    function animate() {
      requestAnimationFrame(animate);
      globe.rotation.y += 0.001;
      wireGlobe.rotation.y += 0.001;
      particles.rotation.y += 0.0003;
      renderer.render(scene, camera);
    }
    animate();

    function resizeGlobe() {
      const w = globeCanvas.clientWidth;
      const h = globeCanvas.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    window.addEventListener('resize', resizeGlobe);
  }
  initGlobe();

  // ══════════════════════════════════════════════
  // PARTICLES.JS
  // ══════════════════════════════════════════════
  if (window.particlesJS) {
    particlesJS('particles-js', {
      particles: {
        number: { value: 60, density: { enable: true, value_area: 800 } },
        color: { value: '#00d5ff' },
        shape: { type: 'circle' },
        opacity: { value: 0.2, random: true },
        size: { value: 1.5, random: true },
        line_linked: {
          enable: true,
          distance: 150,
          color: '#3b82f6',
          opacity: 0.08,
          width: 1,
        },
        move: { enable: true, speed: 0.4, direction: 'none', random: true }
      },
      interactivity: {
        detect_on: 'canvas',
        events: { onhover: { enable: true, mode: 'grab' }, onclick: { enable: false } },
        modes: { grab: { distance: 140, line_linked: { opacity: 0.15 } } }
      },
      retina_detect: true,
    });
  }

  // ══════════════════════════════════════════════
  // LENIS — SMOOTH SCROLL
  // ══════════════════════════════════════════════
  let lenis;
  if (window.Lenis) {
    lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenis.on('scroll', () => {
      if (window.ScrollTrigger) ScrollTrigger.update();
    });
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }

  // ══════════════════════════════════════════════
  // GSAP — SCROLL ANIMATIONS
  // ══════════════════════════════════════════════
  if (window.gsap) {
    gsap.registerPlugin(ScrollTrigger);

    // Animate in elements
    document.querySelectorAll('[data-anim]').forEach((el) => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top 85%',
        onEnter: () => el.classList.add('visible'),
      });
    });

    // Meter fills
    document.querySelectorAll('.meter-fill').forEach((el) => {
      ScrollTrigger.create({
        trigger: el.closest('.skill-widget'),
        start: 'top 80%',
        onEnter: () => {
          const w = el.style.getPropertyValue('--w');
          el.style.width = w || '0%';
        },
      });
    });

    // Timeline nodes stagger
    gsap.from('.timeline-node', {
      scrollTrigger: {
        trigger: '.timeline-container',
        start: 'top 75%',
      },
      y: 60,
      opacity: 0,
      duration: 0.8,
      stagger: 0.15,
      ease: 'power3.out',
    });

    // Stat rings animate
    document.querySelectorAll('.stat-card').forEach((card) => {
      ScrollTrigger.create({
        trigger: card,
        start: 'top 80%',
        onEnter: () => {
          const ring = card.querySelector('.ring-fill');
          if (ring) {
            const pct = ring.style.getPropertyValue('--p');
            const dashArray = 264;
            const offset = dashArray - (dashArray * Number(pct)) / 100;
            ring.style.strokeDashoffset = offset;
          }
        },
      });
    });

    // Active nav link highlight on scroll
    const sections = document.querySelectorAll('.section[id]');
    sections.forEach((section) => {
      ScrollTrigger.create({
        trigger: section,
        start: 'top 50%',
        end: 'bottom 50%',
        onEnter: () => setActiveNav(section.id),
        onEnterBack: () => setActiveNav(section.id),
      });
    });
  }

  function setActiveNav(id) {
    document.querySelectorAll('.noc-nav-link').forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === '#' + id);
    });
  }

  // ══════════════════════════════════════════════
  // STAT COUNTERS
  // ══════════════════════════════════════════════
  function initCounters() {
    document.querySelectorAll('[data-count]').forEach((el) => {
      const target = Number(el.getAttribute('data-count'));
      const isMetric = target > 100;

      ScrollTrigger.create({
        trigger: el.closest('[data-anim]') || el,
        start: 'top 85%',
        onEnter: () => {
          let current = 0;
          const duration = isMetric ? 2000 : 1200;
          const stepTime = 20;
          const totalSteps = duration / stepTime;
          const increment = target / totalSteps;
          const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
              el.textContent = target;
              clearInterval(timer);
            } else {
              el.textContent = Math.floor(current);
            }
          }, stepTime);
        },
        once: true,
      });
    });
  }
  initCounters();

  // ══════════════════════════════════════════════
  // INTERACTIVE TERMINAL
  // ══════════════════════════════════════════════
  const terminalCommands = {
    help: () => {
      return `╔══════════════════════════════════════╗
║  Available Commands                 ║
╠══════════════════════════════════════╣
║  <span class="cmd-highlight">help</span>              — Show this message  ║
║  <span class="cmd-highlight">about</span>             — About Mohamed Tarek ║
║  <span class="cmd-highlight">skills</span>            — Technical skills    ║
║  <span class="cmd-highlight">projects</span>          — Network projects    ║
║  <span class="cmd-highlight">network</span>           — Network topology   ║
║  <span class="cmd-highlight">frontend</span>          — Frontend skills    ║
║  <span class="cmd-highlight">frontend-projects</span> — Frontend projects  ║
║  <span class="cmd-highlight">robotics</span>          — Robotics experience ║
║  <span class="cmd-highlight">experience</span>        — Career timeline     ║
║  <span class="cmd-highlight">contact</span>           — Contact info       ║
║  <span class="cmd-highlight">clear</span>             — Clear terminal     ║
╚══════════════════════════════════════╝`;
    },
    about: () => {
      return `<span class="output-line info">╔══════════════════════════════════════╗</span>
<span class="output-line info">║  ABOUT MOHAMED TAREK                  ║</span>
<span class="output-line info">╚══════════════════════════════════════╝</span>
<span class="output-line">

  <span class="label">Name:</span>        Mohamed Tarek
  <span class="label">Role:</span>        Network Engineer | CCNA Trainee
  <span class="label">Education:</span>   Computer Science Student
  <span class="label">Location:</span>    Bani suef, Egypt
  <span class="label">Focus:</span>       Routing, Switching, Security, Infrastructure

  A dedicated network professional building secure,
  scalable solutions with Cisco technologies.
  Passionate about continuous learning and solving
  real-world connectivity challenges.
</span>`;
    },
    skills: () => {
      return `<span class="output-line info">╔══════════════════════════════════════╗</span>
<span class="output-line info">║  TECHNICAL SKILLS                     ║</span>
<span class="output-line info">╚══════════════════════════════════════╝</span>
<span class="output-line">

  <span class="label">Routing:</span>      OSPF, EIGRP, Static, Default Routes
  <span class="label">Switching:</span>    VLAN, Trunking, STP, EtherChannel
  <span class="label">Security:</span>     ACL, NAT, Firewall Fundamentals
  <span class="label">IPv6:</span>         Dual-Stack, SLAAC, Addressing
  <span class="label">Services:</span>     DHCP, DNS, NTP, Syslog
  <span class="label">Tools:</span>        Cisco Packet Tracer, Wireshark, CLI
  <span class="label">Soft:</span>         Problem Solving, Teamwork, Communication
</span>`;
    },
    projects: () => {
      return `<span class="output-line info">╔══════════════════════════════════════╗</span>
<span class="output-line info">║  NETWORK PROJECTS                     ║</span>
<span class="output-line info">╚══════════════════════════════════════╝</span>
<span class="output-line">

  <span class="cmd-highlight">►</span> Enterprise Network (LAN/WAN)
  <span class="cmd-highlight">►</span> VLAN & Inter-VLAN Routing
  <span class="cmd-highlight">►</span> OSPF Routing Project
  <span class="cmd-highlight">►</span> IPv6 Implementation
  <span class="cmd-highlight">►</span> DHCP Configuration Lab
  <span class="cmd-highlight">►</span> Network Security Lab
</span>`;
    },
    network: () => {
      return `<span class="output-line info">╔══════════════════════════════════════╗</span>
<span class="output-line info">║  NETWORK TOPOLOGY                    ║</span>
<span class="output-line info">╚══════════════════════════════════════╝</span>
<span class="output-line">

  <span class="label">Devices in topology:</span>
  ┌─ ☁  Cloud (WAN)
  ├─ ◉  Router (Cisco ISR)
  ├─ ▣  Firewall (ASA)
  ├─ ⊞  Core Switch (Catalyst)
  ├─ ⊟  Access Switch
  ├─ ⎔  Server Rack
  └─ 🖥  Client Workstations

  <span class="label">Protocols:</span> OSPF, VLAN, STP, DHCP, NAT, ACL
  <span class="label">Status:</span> <span class="success">All devices operational</span>
</span>`;
    },
    frontend: () => {
      return `<span class="output-line info">╔══════════════════════════════════════╗</span>
<span class="output-line info">║  FRONT-END DEVELOPMENT               ║</span>
<span class="output-line info">╚══════════════════════════════════════╝</span>
<span class="output-line">

  <span class="label">Languages:</span>   HTML, CSS, JavaScript
  <span class="label">Libraries:</span>   Three.js, GSAP, Particles.js
  <span class="label">Tools:</span>       VSCode, Git, Figma
  <span class="label">Focus:</span>       Network dashboards, data visualization,
              interactive UI, performance optimization
</span>`;
    },
    fp: () => {
      return `<span class="output-line info">╔══════════════════════════════════════╗</span>
<span class="output-line info">║  FRONTEND PROJECTS                   ║</span>
<span class="output-line info">╚══════════════════════════════════════╝</span>
<span class="output-line">

  <span class="cmd-highlight">►</span> NOC Dashboard v3 — 3D globe, terminal, metrics
  <span class="cmd-highlight">►</span> Network Topology Visualizer — Canvas, GSAP
  <span class="cmd-highlight">►</span> CLI Terminal Simulator — JS, CSS
  <span class="cmd-highlight">►</span> Animated Analytics Dashboard — ScrollTrigger
  <span class="cmd-highlight">►</span> Particle Web Experience — Three.js, Lenis
  <span class="cmd-highlight">►</span> Responsive Portfolio UI — HTML, CSS
</span>`;
    },
    'frontend-projects': () => {
      return `<span class="output-line info">╔══════════════════════════════════════╗</span>
<span class="output-line info">║  FRONTEND PROJECTS                   ║</span>
<span class="output-line info">╚══════════════════════════════════════╝</span>
<span class="output-line">

  <span class="cmd-highlight">►</span> NOC Dashboard v3 — 3D globe, terminal, real-time metrics
  <span class="cmd-highlight">►</span> Network Topology Visualizer — Device map with packet animation
  <span class="cmd-highlight">►</span> CLI Terminal Simulator — In-browser command parser
  <span class="cmd-highlight">►</span> Animated Analytics Dashboard — Ring counters & scroll triggers
  <span class="cmd-highlight">►</span> Particle Web Experience — Three.js globe & particles.js
  <span class="cmd-highlight">►</span> Responsive Portfolio UI — Dark theme & glassmorphism
</span>`;
    },
    robotics: () => {
      return `<span class="output-line info">╔══════════════════════════════════════╗</span>
<span class="output-line info">║  ROBOTICS EXPERIENCE                  ║</span>
<span class="output-line info">╚══════════════════════════════════════╝</span>
<span class="output-line">

  <span class="cmd-highlight">►</span> Built programmable robot platforms
  <span class="cmd-highlight">►</span> Integrated sensors and microcontrollers
  <span class="cmd-highlight">►</span> Applied networking to robotic systems
  <span class="cmd-highlight">►</span> Team-based robotics competitions

  <span class="label">Skills:</span> Arduino, Sensors, Control Systems,
           Communication Protocols
</span>`;
    },
    experience: () => {
      return `<span class="output-line info">╔══════════════════════════════════════╗</span>
<span class="output-line info">║  CAREER TIMELINE                      ║</span>
<span class="output-line info">╚══════════════════════════════════════╝</span>
<span class="output-line">

  <span class="label">01</span>  Computer Science Student
  <span class="label">02</span>  Started Programming
  <span class="label">03</span>  Front-End Development
  <span class="label">04</span>  Robotics Projects
  <span class="label">05</span>  Cisco CCNA Journey
  <span class="label">06</span>  Networking Projects
  <span class="label">07</span>  Future CCNP
  <span class="label">08</span>  Future Cybersecurity
</span>`;
    },
    contact: () => {
      return `<span class="output-line info">╔══════════════════════════════════════╗</span>
<span class="output-line info">║  CONTACT INFORMATION                 ║</span>
<span class="output-line info">╚══════════════════════════════════════╝</span>
<span class="output-line">

  <span class="label">Email:</span>    mohamed1tarek12@icloud.com
  <span class="label">Phone:</span>    +20 114 311 7291
  <span class="label">Location:</span> Bani suef, Egypt
  <span class="label">LinkedIn:</span> linkedin.com/in/mohamedtarek
  <span class="label">GitHub:</span>   https://github.com/endmohamedtarek12
</span>`;
    },
  };

  function processCommand(cmd) {
    const trimmed = cmd.trim().toLowerCase();
    if (trimmed === '') return '';
    if (trimmed === 'clear') {
      terminalBody.querySelector('.terminal-output').innerHTML = '';
      return '';
    }
    const handler = terminalCommands[trimmed];
    if (handler) {
      return handler();
    }
    return `<span class="output-line error">Error: '${cmd.trim()}' is not a recognized command.
Type <span class="cmd-highlight">help</span> to see available commands.</span>`;
  }

  if (terminalInput) {
    terminalInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const cmd = terminalInput.value;
        terminalInput.value = '';
        const output = terminalBody.querySelector('.terminal-output');

        // Echo command
        const echoLine = document.createElement('div');
        echoLine.className = 'output-line';
        echoLine.innerHTML = `<span class="prompt">operator@noc:~$</span> ${cmd}`;
        output.appendChild(echoLine);

        // Process & show result with typing effect
        const result = processCommand(cmd);
        if (result) {
          const resultLines = result.split('\n');
          let lineIdx = 0;
          function typeNextLine() {
            if (lineIdx >= resultLines.length) {
              scrollTerminal();
              return;
            }
            const line = document.createElement('span');
            line.className = 'output-line';
            line.innerHTML = resultLines[lineIdx];
            output.appendChild(line);
            lineIdx++;
            scrollTerminal();
            setTimeout(typeNextLine, 20);
          }
          setTimeout(typeNextLine, 80);
        }

        scrollTerminal();
      }
    });

    // Focus terminal on click
    terminalBody.addEventListener('click', () => terminalInput.focus());
  }

  function scrollTerminal() {
    const body = terminalBody;
    body.scrollTop = body.scrollHeight;
  }

  // ══════════════════════════════════════════════
  // NETWORK TOPOLOGY — CONNECTIONS CANVAS
  // ══════════════════════════════════════════════
  function drawTopologyConnections() {
    if (!topologyCanvas) return;
    const container = topologyCanvas.parentElement;
    const ctx = topologyCanvas.getContext('2d');

    function resize() {
      topologyCanvas.width = container.offsetWidth;
      topologyCanvas.height = container.offsetHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    function getDeviceCenter(selector) {
      const el = container.querySelector(selector);
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      const cRect = container.getBoundingClientRect();
      return {
        x: rect.left - cRect.left + rect.width / 2,
        y: rect.top - cRect.top + rect.height / 2,
      };
    }

    const links = [
      ['.cloud', '.router'],
      ['.router', '.firewall'],
      ['.firewall', '.core-switch'],
      ['.core-switch', '.access-switch'],
      ['.access-switch', '.server'],
      ['.access-switch', '.client'],
      ['.core-switch', '.server'],
    ];

    let phase = 0;
    function draw() {
      ctx.clearRect(0, 0, topologyCanvas.width, topologyCanvas.height);
      phase += 0.005;

      links.forEach(([from, to]) => {
        const a = getDeviceCenter(from);
        const b = getDeviceCenter(to);
        if (!a || !b) return;

        // Cable line
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = 'rgba(0, 213, 255, 0.12)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Data pulse
        const t = (Math.sin(phase + links.indexOf([from, to])) + 1) / 2;
        const px = a.x + (b.x - a.x) * t;
        const py = a.y + (b.y - a.y) * t;
        ctx.beginPath();
        ctx.arc(px, py, 3, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 213, 255, 0.7)';
        ctx.fill();
        ctx.shadowBlur = 12;
        ctx.shadowColor = 'rgba(0, 213, 255, 0.4)';
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      requestAnimationFrame(draw);
    }
    draw();
  }
  drawTopologyConnections();

  // ══════════════════════════════════════════════
  // NETWORK DEVICE MODAL
  // ══════════════════════════════════════════════
  const deviceData = {
    cloud: {
      icon: '☁',
      title: 'Cloud / WAN',
      body: 'I work with cloud networking concepts and understand how WAN connectivity enables global communication. My experience includes configuring VPNs, understanding cloud topology, and designing scalable network architectures that connect to cloud services.',
      tags: ['WAN', 'VPN', 'Cloud', 'Global Routing'],
    },
    router: {
      icon: '◉',
      title: 'Cisco Router (ISR)',
      body: 'My core strength lies in routing. I have hands-on experience configuring Cisco ISR routers with OSPF, static routing, inter-VLAN routing, NAT, DHCP, and ACLs. I understand routing tables, path selection, and how to troubleshoot routing issues in multi-area networks.',
      tags: ['OSPF', 'Static Routing', 'NAT', 'DHCP', 'ACL', 'CLI'],
    },
    firewall: {
      icon: '▣',
      title: 'Firewall (ASA)',
      body: 'Network security is a key area of focus. I have studied and applied firewall fundamentals including access control policies, zone-based security, NAT exemptions, and basic threat mitigation. Security-first thinking is embedded in all my network designs.',
      tags: ['ACL', 'NAT', 'Security Policies', 'Threat Mitigation'],
    },
    coreswitch: {
      icon: '⊞',
      title: 'Core Switch (Catalyst)',
      body: 'Switching is where I excel in creating efficient, segmented networks. I configure Catalyst switches with VLANs, trunking, Spanning Tree Protocol (STP), and EtherChannel. I understand how to optimize switch performance and ensure redundancy at the access and distribution layers.',
      tags: ['VLAN', 'Trunk', 'STP', 'EtherChannel', 'VTP'],
    },
    accessswitch: {
      icon: '⊟',
      title: 'Access Switch',
      body: 'Access layer switches connect end devices to the network. I configure port security, VLAN assignments, QoS, and PoE settings. My focus is on secure and reliable endpoint connectivity with proper segmentation and traffic control.',
      tags: ['Port Security', 'VLAN Access', 'PoE', 'QoS'],
    },
    server: {
      icon: '⎔',
      title: 'Server Rack',
      body: 'Servers provide critical network services. I have configured DHCP servers, DNS, and syslog services in lab environments. Understanding how servers interact with network infrastructure helps me design more reliable and service-aware networks.',
      tags: ['DHCP Server', 'DNS', 'Syslog', 'NTP'],
    },
    client: {
      icon: '🖥',
      title: 'Client Workstations',
      body: 'End-user connectivity is the ultimate measure of network success. I ensure clients receive proper IP configuration, have secure access to resources, and experience optimal performance. Troubleshooting from the client perspective is a skill I continuously develop.',
      tags: ['DHCP Client', 'Connectivity', 'Performance', 'Troubleshooting'],
    },
    frontend: {
      icon: '🎨',
      title: 'Frontend Web UI',
      body: 'I build modern, interactive frontend interfaces using HTML, CSS, and JavaScript. This NOC dashboard itself is a testament to my frontend skills — with Three.js 3D globe, GSAP animations, interactive terminal, and responsive design. I focus on performance, accessibility, and creating intuitive network visualization dashboards.',
      tags: ['HTML', 'CSS', 'JavaScript', 'Three.js', 'GSAP', 'React'],
    },
  };

  document.querySelectorAll('.net-device').forEach((dev) => {
    dev.addEventListener('click', () => {
      const key = dev.getAttribute('data-device');
      const data = deviceData[key];
      if (!data) return;

      modalIcon.textContent = data.icon;
      modalTitle.textContent = data.title;
      modalBody.innerHTML = `<p>${data.body}</p>`;
      modalTags.innerHTML = data.tags.map((t) => `<span>${t}</span>`).join('');

      deviceModal.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
  });

  if (modalClose) {
    modalClose.addEventListener('click', closeModal);
  }
  deviceModal.querySelector('.modal-backdrop')?.addEventListener('click', closeModal);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  function closeModal() {
    deviceModal.classList.remove('open');
    document.body.style.overflow = '';
  }

  // ══════════════════════════════════════════════
  // LIVE CLOCK & UPTIME
  // ══════════════════════════════════════════════
  const startTime = Date.now();
  function updateClock() {
    const now = new Date();
    liveTimeEl.textContent = now.toLocaleTimeString('en-GB', { hour12: false });
    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    const h = String(Math.floor(elapsed / 3600)).padStart(2, '0');
    const m = String(Math.floor((elapsed % 3600) / 60)).padStart(2, '0');
    const s = String(elapsed % 60).padStart(2, '0');
    uptimeEl.textContent = `${h}:${m}:${s}`;
  }
  setInterval(updateClock, 1000);
  updateClock();

  // ══════════════════════════════════════════════
  // CONTACT FORM
  // ══════════════════════════════════════════════
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = contactForm.querySelector('button');
      const original = btn.innerHTML;
      btn.innerHTML = '<span class="btn-icon">✓</span> Message Sent';
      btn.style.borderColor = '#00ff88';
      setTimeout(() => {
        btn.innerHTML = original;
        btn.style.borderColor = '';
        contactForm.reset();
      }, 3000);
    });
  }

  // ══════════════════════════════════════════════
  // CONSOLE EASTER EGG
  // ══════════════════════════════════════════════
  console.log('%c⬡ NOC DASHBOARD v3.2.1', 'font-size:20px; font-weight:bold; color:#00d5ff');
  console.log('%cNetwork Operations Center — Mohamed Tarek', 'font-size:12px; color:#8a9bb5');
  console.log('%cType %coperator() %cin console for a surprise', 'font-size:12px; color:#8a9bb5', 'font-size:12px; color:#00ff88', 'font-size:12px; color:#8a9bb5');
  window.operator = function () {
    console.log('%c⬡ SYSTEM ACCESS GRANTED', 'font-size:16px; font-weight:bold; color:#00ff88');
    console.log('%cThank you for visiting the NOC!', 'font-size:14px; color:#00d5ff');
  };

})();

