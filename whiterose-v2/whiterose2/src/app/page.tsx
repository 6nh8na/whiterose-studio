'use client';

export const dynamic = 'force-dynamic';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowUpRight, Plus, ChevronDown, Instagram, Twitter, Play } from 'lucide-react';

// ─────────────────────────────────────────────
// PARTICLE BACKGROUND
// ─────────────────────────────────────────────
function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let W = window.innerWidth, H = window.innerHeight;
    canvas.width = W; canvas.height = H;

    const resize = () => {
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = W; canvas.height = H;
    };
    window.addEventListener('resize', resize);

    const COUNT = Math.floor((W * H) / 12000);
    const particles: {
      x: number; y: number; vx: number; vy: number;
      r: number; alpha: number; pulse: number;
    }[] = [];

    for (let i = 0; i < COUNT; i++) {
      particles.push({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3,
        r: Math.random() * 1.5 + 0.5,
        alpha: Math.random() * 0.6 + 0.2,
        pulse: Math.random() * Math.PI * 2,
      });
    }

    let frame = 0;
    let animId: number;

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      frame++;

      particles.forEach((p, i) => {
        p.x += p.vx; p.y += p.vy;
        p.pulse += 0.008;
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;

        const alpha = p.alpha * (0.7 + 0.3 * Math.sin(p.pulse));

        // Draw particle
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(201,169,110,${alpha})`;
        ctx.fill();

        // Draw connections
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x, dy = p.y - q.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 140) {
            const lineAlpha = (1 - dist / 140) * 0.12;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(201,169,110,${lineAlpha})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      });

      animId = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} id="particle-canvas" />;
}

// ─────────────────────────────────────────────
// CURSOR
// ─────────────────────────────────────────────
function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let mx = 0, my = 0, rx = 0, ry = 0;

    const move = (e: MouseEvent) => {
      mx = e.clientX; my = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.left = mx + 'px';
        dotRef.current.style.top = my + 'px';
      }
    };

    const follow = () => {
      rx += (mx - rx) * 0.12;
      ry += (my - ry) * 0.12;
      if (ringRef.current) {
        ringRef.current.style.left = rx + 'px';
        ringRef.current.style.top = ry + 'px';
      }
      requestAnimationFrame(follow);
    };

    const over = () => ringRef.current?.classList.add('cursor-hover');
    const out = () => ringRef.current?.classList.remove('cursor-hover');

    document.addEventListener('mousemove', move);
    document.querySelectorAll('a,button,[data-cursor]').forEach(el => {
      el.addEventListener('mouseenter', over);
      el.addEventListener('mouseleave', out);
    });

    follow();
    return () => document.removeEventListener('mousemove', move);
  }, []);

  return (
    <>
      <div ref={dotRef} className="cursor" />
      <div ref={ringRef} className="cursor-follower" />
    </>
  );
}

// ─────────────────────────────────────────────
// NAVBAR
// ─────────────────────────────────────────────
function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 60);
      setHidden(y > lastY.current && y > 200);
      lastY.current = y;
    };
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const links = [
    { href: '#home', label: 'الرئيسية' },
    { href: '#about', label: 'من نحن' },
    { href: '#services', label: 'خدماتنا' },
    { href: '#portfolio', label: 'أعمالنا' },
    { href: '#faq', label: 'الأسئلة' },
    { href: '#contact', label: 'تواصل' },
  ];

  return (
    <nav
      className={`navbar px-6 py-0 ${scrolled ? 'navbar-scrolled' : ''}`}
      style={{ transform: hidden ? 'translateY(-100%)' : 'translateY(0)' }}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between h-16 md:h-20">
        {/* Logo */}
        <a href="#home" className="flex items-center gap-3 flex-shrink-0">
          <Image src="/logo-full.png" alt="White Rose" width={120} height={40} className="object-contain" style={{ filter: 'brightness(1.1)' }} />
        </a>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1">
          {links.map(l => (
            <a key={l.href} href={l.href}
              className="px-4 py-2 text-sm transition-colors hover:text-gold"
              style={{ color: 'rgba(245,240,232,0.6)', fontFamily: 'DM Sans' }}>
              {l.label}
            </a>
          ))}
        </div>

        {/* CTA */}
        <div className="hidden md:block">
          <a href="#contact" className="btn-gold">
            <span>ابدأ مشروعك</span>
            <ArrowUpRight size={14} />
          </a>
        </div>

        {/* Mobile toggle */}
        <button onClick={() => setMenuOpen(!menuOpen)}
          className="md:hidden flex flex-col gap-1.5 p-2"
          style={{ cursor: 'none' }}>
          <span className="block w-6 h-px transition-all" style={{ background: 'var(--cream)', transform: menuOpen ? 'rotate(45deg) translateY(4px)' : '' }} />
          <span className="block w-4 h-px transition-all" style={{ background: 'var(--cream)', opacity: menuOpen ? 0 : 1 }} />
          <span className="block w-6 h-px transition-all" style={{ background: 'var(--cream)', transform: menuOpen ? 'rotate(-45deg) translateY(-4px)' : '' }} />
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden glass border-t" style={{ borderColor: 'var(--border)' }}>
          <div className="px-6 py-6 flex flex-col gap-4">
            {links.map(l => (
              <a key={l.href} href={l.href} onClick={() => setMenuOpen(false)}
                className="text-base py-2" style={{ color: 'var(--cream-70)' }}>
                {l.label}
              </a>
            ))}
            <a href="#contact" onClick={() => setMenuOpen(false)} className="btn-gold text-center justify-center mt-2">
              <span>ابدأ مشروعك</span>
            </a>
          </div>
        </div>
      )}
    </nav>
  );
}

// ─────────────────────────────────────────────
// HERO
// ─────────────────────────────────────────────
function Hero() {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 100);
    return () => clearTimeout(t);
  }, []);

  return (
    <section id="home" className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Video background */}
      <div className="absolute inset-0 z-0">
        <video
          autoPlay muted loop playsInline
          className="w-full h-full object-cover opacity-20"
        >
          <source src="/hero.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(8,8,8,0.3) 0%, rgba(8,8,8,0.6) 60%, rgba(8,8,8,1) 100%)' }} />
      </div>

      {/* Center glow */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div style={{ width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(201,169,110,0.08) 0%, transparent 70%)', filter: 'blur(40px)' }} />
      </div>

      {/* Content */}
      <div className="relative z-10 text-center px-6 max-w-6xl mx-auto pt-24">
        {/* Tag */}
        <div className={`transition-all duration-1000 delay-200 ${loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <span className="section-tag justify-center" style={{ justifyContent: 'center' }}>
            استوديو إبداعي
          </span>
        </div>

        {/* Headline */}
        <div className={`transition-all duration-1000 delay-400 ${loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'}`}>
          <h1 style={{ fontFamily: 'Cormorant Garamond', fontWeight: 300, letterSpacing: '-0.02em', lineHeight: 1.05 }}>
            <span className="block text-6xl md:text-8xl lg:text-9xl" style={{ color: 'var(--cream)' }}>
              نحوّل
            </span>
            <span className="block text-6xl md:text-8xl lg:text-9xl italic mt-1 text-gold-gradient">
              أفكارك
            </span>
            <span className="block text-5xl md:text-7xl lg:text-8xl mt-2" style={{ color: 'rgba(245,240,232,0.7)', fontWeight: 300 }}>
              إلى قصص بصرية
            </span>
          </h1>
        </div>

        {/* Subheading */}
        <div className={`transition-all duration-1000 delay-600 ${loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <p className="mt-8 text-sm md:text-base tracking-widest uppercase"
            style={{ color: 'rgba(245,240,232,0.4)', letterSpacing: '0.2em' }}>
            تصميم جرافيكي · مونتاج فيديو · كتابة محتوى
          </p>
        </div>

        {/* Buttons */}
        <div className={`mt-12 flex flex-col sm:flex-row gap-4 justify-center transition-all duration-1000 delay-700 ${loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <a href="#contact" className="btn-gold magnetic">
            <span>ابدأ مشروعك</span>
            <ArrowUpRight size={15} />
          </a>
          <a href="#portfolio" className="btn-outline magnetic">
            <Play size={13} />
            <span>شاهد أعمالنا</span>
          </a>
        </div>

        {/* Scroll */}
        <div className={`mt-20 flex flex-col items-center gap-3 transition-all duration-1000 delay-1000 ${loaded ? 'opacity-100' : 'opacity-0'}`}>
          <span style={{ fontSize: '10px', letterSpacing: '0.2em', color: 'rgba(245,240,232,0.3)', textTransform: 'uppercase' }}>scroll</span>
          <div style={{ animation: 'bounce 2s infinite' }}>
            <ChevronDown size={16} style={{ color: 'var(--gold)', opacity: 0.6 }} />
          </div>
        </div>
      </div>

      <style>{`@keyframes bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(6px)} }`}</style>
    </section>
  );
}

// ─────────────────────────────────────────────
// ABOUT
// ─────────────────────────────────────────────
function About() {
  useReveal();

  const stats = [
    { num: '50+', label: 'مشروع منجز' },
    { num: '3', label: 'خدمات أساسية' },
    { num: '100%', label: 'التزام إبداعي' },
  ];

  return (
    <section id="about" className="py-32 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="gold-divider mb-24" />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          {/* Left — Quote */}
          <div className="reveal-left">
            <p style={{ fontFamily: 'Cormorant Garamond', fontSize: 'clamp(28px, 4vw, 48px)', fontWeight: 300, color: 'var(--cream)', lineHeight: 1.3, fontStyle: 'italic' }}>
              "الإبداع ليس موهبة فقط —<br />
              <span className="text-gold-gradient">هو طريقة نرى فيها العالم.</span>"
            </p>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-8 mt-16">
              {stats.map((s, i) => (
                <div key={i} className="text-center">
                  <div className="stat-number">{s.num}</div>
                  <p className="text-xs mt-2 tracking-widest uppercase" style={{ color: 'var(--cream-40)' }}>{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right — Description */}
          <div className="reveal-right">
            <div className="section-tag">من نحن</div>

            <h2 style={{ fontFamily: 'Cormorant Garamond', fontSize: 'clamp(32px, 4vw, 48px)', fontWeight: 400, color: 'var(--cream)', lineHeight: 1.2, marginBottom: '24px' }}>
              White Rose Studio
            </h2>

            <p style={{ color: 'var(--cream-70)', lineHeight: 2, fontSize: '15px', marginBottom: '20px' }}>
              نحن استوديو إبداعي متخصص في تحويل الأفكار إلى تجارب بصرية استثنائية. نجمع بين الذوق الرفيع والتقنية المتقدمة لنقدم أعمالاً تُحدث أثراً حقيقياً.
            </p>

            <p style={{ color: 'var(--cream-70)', lineHeight: 2, fontSize: '15px', marginBottom: '40px' }}>
              من الهوية البصرية إلى المونتاج الاحترافي وكتابة المحتوى التسويقي — كل ما نصنعه يحمل بصمتنا الخاصة ويعكس فلسفتنا: الإبداع هو مفتاحنا للتأثير.
            </p>

            {/* Values */}
            <div className="grid grid-cols-1 gap-3">
              {['الجودة قبل الكمية', 'التفاصيل هي الفارق', 'كل عمل قصة فريدة'].map((v, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div style={{ width: '24px', height: '1px', background: 'var(--gold)', flexShrink: 0 }} />
                  <span style={{ color: 'var(--cream-70)', fontSize: '14px' }}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────
// SERVICES
// ─────────────────────────────────────────────
function Services() {
  useReveal();

  const services = [
    {
      num: '01',
      title: 'التصميم الجرافيكي',
      desc: 'هويات بصرية كاملة تعكس جوهر علامتك التجارية بأسلوب مميز وراقٍ.',
      features: ['الهوية البصرية والشعارات', 'تصاميم السوشال ميديا', 'المطبوعات والإعلانات', 'Branding الكامل'],
      icon: '◈',
    },
    {
      num: '02',
      title: 'المونتاج الإبداعي',
      desc: 'مقاطع فيديو تأسر المشاهد وتروي قصتك بلغة بصرية سينمائية.',
      features: ['مونتاج الريلز والتيك توك', 'الموشن غرافيك', 'تعديل الألوان السينمائي', 'الإعلانات المرئية'],
      icon: '◉',
    },
    {
      num: '03',
      title: 'كتابة المحتوى',
      desc: 'كلمات تبيع وتؤثر — محتوى تسويقي يتحدث بلسان علامتك ويصل لقلب جمهورك.',
      features: ['كابشن السوشال ميديا', 'كتابة السكريبت', 'المحتوى التسويقي', 'قصة العلامة التجارية'],
      icon: '◇',
    },
  ];

  return (
    <section id="services" className="py-32 px-6" style={{ background: 'rgba(255,255,255,0.01)' }}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="reveal text-center mb-20">
          <div className="section-tag" style={{ justifyContent: 'center' }}>خدماتنا</div>
          <h2 style={{ fontFamily: 'Cormorant Garamond', fontSize: 'clamp(40px, 6vw, 72px)', fontWeight: 300, color: 'var(--cream)', letterSpacing: '-0.02em' }}>
            ماذا نقدم لك؟
          </h2>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {services.map((s, i) => (
            <div key={i} className={`service-card reveal`} style={{ transitionDelay: `${i * 0.15}s` }}>
              <div className="card-number">{s.num}</div>

              <div style={{ fontSize: '28px', color: 'var(--gold)', marginBottom: '20px', position: 'relative' }}>
                {s.icon}
              </div>

              <h3 style={{ fontFamily: 'Cormorant Garamond', fontSize: '26px', fontWeight: 400, color: 'var(--cream)', marginBottom: '16px', position: 'relative' }}>
                {s.title}
              </h3>

              <p style={{ color: 'var(--cream-70)', fontSize: '14px', lineHeight: 1.9, marginBottom: '28px', position: 'relative' }}>
                {s.desc}
              </p>

              <ul className="flex flex-col gap-2.5" style={{ position: 'relative' }}>
                {s.features.map((f, j) => (
                  <li key={j} className="flex items-center gap-2.5" style={{ color: 'var(--cream-40)', fontSize: '13px' }}>
                    <div style={{ width: '16px', height: '1px', background: 'var(--gold)', flexShrink: 0 }} />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────
// PORTFOLIO
// ─────────────────────────────────────────────
function Portfolio() {
  useReveal();

  const items = [
    { title: 'Brand Identity', client: 'TechStart SA', cat: 'تصميم', color: '#0d1520' },
    { title: 'Social Campaign', client: 'مطعم الأصالة', cat: 'محتوى', color: '#0a1a0f' },
    { title: 'Cinematic Reel', client: 'Fashion Brand', cat: 'مونتاج', color: '#1a0d12' },
    { title: 'Visual Identity', client: 'Startup XYZ', cat: 'تصميم', color: '#12100a' },
    { title: 'Motion Graphics', client: 'E-commerce', cat: 'مونتاج', color: '#0a0d1a' },
    { title: 'Marketing Kit', client: 'Agency Co.', cat: 'محتوى', color: '#150a1a' },
  ];

  return (
    <section id="portfolio" className="py-32 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="reveal flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div>
            <div className="section-tag">أعمالنا</div>
            <h2 style={{ fontFamily: 'Cormorant Garamond', fontSize: 'clamp(40px, 6vw, 72px)', fontWeight: 300, color: 'var(--cream)', letterSpacing: '-0.02em' }}>
              البورتفوليو
            </h2>
          </div>
          <a href="https://instagram.com/whiterose_team" target="_blank" rel="noreferrer"
            className="btn-outline self-start" style={{ fontSize: '12px' }}>
            <span>@whiterose_team</span>
            <ArrowUpRight size={14} />
          </a>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item, i) => (
            <div key={i} className={`portfolio-card reveal`} style={{ transitionDelay: `${i * 0.08}s` }}>
              {/* Shimmer background */}
              <div className="portfolio-card-inner shimmer" style={{ background: item.color }}>
                <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(circle at 30% 40%, rgba(201,169,110,0.08), transparent 60%)` }} />
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{ width: '60px', height: '60px', border: '1px solid rgba(201,169,110,0.15)', borderRadius: '50%' }} />
                </div>
              </div>

              {/* Category badge */}
              <div style={{ position: 'absolute', top: '16px', right: '16px', zIndex: 2 }}>
                <span style={{ fontSize: '10px', letterSpacing: '0.15em', padding: '5px 12px', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', color: 'var(--cream-70)', textTransform: 'uppercase', border: '1px solid rgba(255,255,255,0.06)' }}>
                  {item.cat}
                </span>
              </div>

              {/* Hover overlay */}
              <div className="portfolio-card-overlay">
                <p style={{ fontSize: '11px', color: 'var(--gold)', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: '8px' }}>{item.cat}</p>
                <h3 style={{ fontFamily: 'Cormorant Garamond', fontSize: '22px', color: 'var(--cream)', fontWeight: 400 }}>{item.title}</h3>
                <p style={{ fontSize: '13px', color: 'var(--cream-40)', marginTop: '4px' }}>{item.client}</p>
                <div style={{ marginTop: '16px', display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--gold)', fontSize: '12px' }}>
                  <ArrowUpRight size={14} />
                  <span>قريباً</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Coming soon note */}
        <div className="reveal text-center mt-20">
          <div className="glass-gold inline-block px-8 py-6 rounded-sm">
            <p style={{ fontFamily: 'Cormorant Garamond', fontSize: '22px', color: 'var(--cream)', fontStyle: 'italic', marginBottom: '8px' }}>
              البورتفوليو الكامل قادم قريباً
            </p>
            <p style={{ fontSize: '13px', color: 'var(--cream-40)', letterSpacing: '0.1em' }}>
              تابعنا على @whiterose_team
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────
// FAQ
// ─────────────────────────────────────────────
function FAQ() {
  useReveal();
  const [open, setOpen] = useState<number | null>(null);

  const faqs = [
    { q: 'ما هي الخدمات التي تقدمها White Rose Studio؟', a: 'نقدم التصميم الجرافيكي الشامل، المونتاج الإبداعي الاحترافي، وكتابة المحتوى التسويقي. كل خدمة مصممة بعناية لتعكس هوية علامتك التجارية بأعلى مستوى من الجودة.' },
    { q: 'كيف أبدأ مشروعي معكم؟', a: 'تواصل معنا عبر نموذج التواصل أو مباشرة على السوشال ميديا. سيتواصل معك فريقنا خلال يوم عمل لمناقشة تفاصيل مشروعك ووضع خطة التنفيذ المثالية.' },
    { q: 'ما هي مدة تنفيذ المشاريع؟', a: 'تختلف المدة حسب نوع وحجم المشروع. التصاميم الأساسية 3-5 أيام، المونتاج 2-4 أيام، والمشاريع الشاملة يتم الاتفاق على جدولها الزمني مسبقاً مع ضمان الجودة.' },
    { q: 'هل يمكن طلب تعديلات بعد التسليم؟', a: 'بالتأكيد. نتيح عدداً من جولات التعديل ضمن كل مشروع. هدفنا الأول هو رضاك التام عن النتيجة النهائية، ونعمل معك حتى تحقق ذلك.' },
    { q: 'هل أسعاركم تنافسية للشركات الناشئة؟', a: 'نقدم حلولاً مرنة تناسب مختلف الميزانيات دون المساس بالجودة. نؤمن أن كل علامة تجارية تستحق هوية بصرية احترافية بصرف النظر عن حجمها.' },
  ];

  return (
    <section id="faq" className="py-32 px-6" style={{ background: 'rgba(255,255,255,0.01)' }}>
      <div className="max-w-4xl mx-auto">
        <div className="reveal text-center mb-16">
          <div className="section-tag" style={{ justifyContent: 'center' }}>الأسئلة الشائعة</div>
          <h2 style={{ fontFamily: 'Cormorant Garamond', fontSize: 'clamp(40px, 6vw, 64px)', fontWeight: 300, color: 'var(--cream)' }}>
            لديك سؤال؟
          </h2>
        </div>

        <div className="reveal flex flex-col">
          {faqs.map((faq, i) => (
            <div key={i} className={`faq-item ${open === i ? 'open' : ''}`}>
              <button className="faq-trigger" onClick={() => setOpen(open === i ? null : i)}>
                <span style={{ fontFamily: 'Cormorant Garamond', fontSize: '20px' }}>{faq.q}</span>
                <div className="faq-icon">
                  <Plus size={12} />
                </div>
              </button>
              <div className="faq-content">
                <p style={{ padding: '0 0 28px', color: 'var(--cream-70)', fontSize: '15px', lineHeight: 1.9 }}>
                  {faq.a}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────
// CONTACT
// ─────────────────────────────────────────────
function Contact() {
  useReveal();
  const [form, setForm] = useState({ name: '', email: '', type: '', message: '' });
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise(r => setTimeout(r, 1500));
    setSent(true);
    setLoading(false);
  };

  const socials = [
    { icon: Instagram, label: 'Instagram', handle: '@whiterose_team', href: 'https://instagram.com/whiterose_team' },
    { icon: Twitter, label: 'X / Twitter', handle: '@whiterose_team', href: 'https://x.com/whiterose_team' },
  ];

  return (
    <section id="contact" className="py-32 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="gold-divider mb-24" />

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-16">
          {/* Left */}
          <div className="lg:col-span-2 reveal-left">
            <div className="section-tag">تواصل معنا</div>
            <h2 style={{ fontFamily: 'Cormorant Garamond', fontSize: 'clamp(40px, 5vw, 60px)', fontWeight: 300, color: 'var(--cream)', lineHeight: 1.1, marginBottom: '24px' }}>
              لنبدأ<br />
              <span className="text-gold-gradient italic">مشروعك</span>
            </h2>

            <p style={{ color: 'var(--cream-70)', fontSize: '14px', lineHeight: 2, marginBottom: '40px' }}>
              نرد خلال ١-٢ يوم عمل. نحن هنا لنحوّل فكرتك إلى واقع بصري استثنائي.
            </p>

            {/* Response badge */}
            <div className="glass-gold inline-flex items-center gap-3 px-5 py-3 mb-10">
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#4ade80', animation: 'pulse 2s infinite' }} />
              <span style={{ fontSize: '13px', color: 'var(--cream-70)' }}>نرد خلال ١-٢ يوم عمل</span>
            </div>

            {/* Socials */}
            <div className="flex flex-col gap-3">
              {socials.map((s, i) => (
                <a key={i} href={s.href} target="_blank" rel="noreferrer"
                  className="flex items-center gap-4 group"
                  style={{ textDecoration: 'none' }}>
                  <div style={{ width: '44px', height: '44px', border: '1px solid var(--border-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.3s ease' }}
                    className="group-hover:border-gold group-hover:bg-gold-dim">
                    <s.icon size={16} style={{ color: 'var(--gold)' }} />
                  </div>
                  <div>
                    <p style={{ fontSize: '11px', color: 'var(--cream-40)', marginBottom: '2px' }}>{s.label}</p>
                    <p style={{ fontSize: '14px', color: 'var(--cream-70)' }}>{s.handle}</p>
                  </div>
                </a>
              ))}
            </div>
          </div>

          {/* Form */}
          <div className="lg:col-span-3 reveal-right">
            {sent ? (
              <div className="h-full flex flex-col items-center justify-center gap-6 py-16">
                <div style={{ width: '72px', height: '72px', border: '1px solid var(--border-gold)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ fontSize: '28px', color: 'var(--gold)' }}>✓</span>
                </div>
                <h3 style={{ fontFamily: 'Cormorant Garamond', fontSize: '32px', color: 'var(--cream)', textAlign: 'center' }}>
                  تم الإرسال بنجاح!
                </h3>
                <p style={{ color: 'var(--cream-70)', textAlign: 'center', fontSize: '15px' }}>
                  سنتواصل معك قريباً
                </p>
              </div>
            ) : (
              <form onSubmit={submit} className="flex flex-col gap-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {[
                    { key: 'name', label: 'الاسم', placeholder: 'اسمك الكريم' },
                    { key: 'email', label: 'البريد الإلكتروني', placeholder: 'email@example.com' },
                  ].map(f => (
                    <div key={f.key}>
                      <label style={{ display: 'block', fontSize: '11px', letterSpacing: '0.15em', color: 'var(--cream-40)', textTransform: 'uppercase', marginBottom: '10px' }}>{f.label}</label>
                      <input
                        type="text"
                        placeholder={f.placeholder}
                        value={form[f.key as keyof typeof form]}
                        onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                        className="form-input"
                      />
                    </div>
                  ))}
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '11px', letterSpacing: '0.15em', color: 'var(--cream-40)', textTransform: 'uppercase', marginBottom: '10px' }}>
                    نوع المشروع
                  </label>
                  <select
                    value={form.type}
                    onChange={e => setForm({ ...form, type: e.target.value })}
                    className="form-input"
                    style={{ appearance: 'none' }}
                  >
                    <option value="" style={{ background: '#111' }}>اختر نوع الخدمة</option>
                    <option value="design" style={{ background: '#111' }}>تصميم جرافيكي</option>
                    <option value="video" style={{ background: '#111' }}>مونتاج فيديو</option>
                    <option value="content" style={{ background: '#111' }}>كتابة محتوى</option>
                    <option value="branding" style={{ background: '#111' }}>هوية بصرية كاملة</option>
                    <option value="other" style={{ background: '#111' }}>أخرى</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '11px', letterSpacing: '0.15em', color: 'var(--cream-40)', textTransform: 'uppercase', marginBottom: '10px' }}>
                    رسالتك
                  </label>
                  <textarea
                    rows={5}
                    placeholder="أخبرنا عن مشروعك وتفاصيله..."
                    value={form.message}
                    onChange={e => setForm({ ...form, message: e.target.value })}
                    className="form-input"
                    style={{ resize: 'none' }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-gold magnetic"
                  style={{ justifyContent: 'center', opacity: loading ? 0.7 : 1, width: '100%' }}
                >
                  <span>{loading ? 'جاري الإرسال...' : 'إرسال الرسالة'}</span>
                  {!loading && <ArrowUpRight size={15} />}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
      <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }`}</style>
    </section>
  );
}

// ─────────────────────────────────────────────
// FOOTER
// ─────────────────────────────────────────────
function Footer() {
  return (
    <footer className="px-6 pb-10" style={{ borderTop: '1px solid var(--border)' }}>
      <div className="max-w-7xl mx-auto pt-12">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="flex items-center gap-4">
            <Image src="/logo-icon.png" alt="WR" width={40} height={14} className="object-contain opacity-80" />
            <div>
              <p style={{ fontFamily: 'Cormorant Garamond', fontSize: '15px', color: 'var(--cream)', fontWeight: 400 }}>White Rose Studio</p>
              <p style={{ fontSize: '11px', color: 'var(--cream-40)', letterSpacing: '0.1em', marginTop: '2px' }}>Creativity is our key to impact.</p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            {['من نحن', 'خدماتنا', 'أعمالنا', 'تواصل'].map((l, i) => (
              <a key={i} href={`#${['about','services','portfolio','contact'][i]}`}
                style={{ fontSize: '12px', color: 'var(--cream-40)', transition: 'color 0.3s' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--gold)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--cream-40)')}>
                {l}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-3">
            {[
              { label: 'IG', href: 'https://instagram.com/whiterose_team' },
              { label: 'X', href: 'https://x.com/whiterose_team' },
              { label: 'TK', href: 'https://tiktok.com/@whiterose_team' },
            ].map((s, i) => (
              <a key={i} href={s.href} target="_blank" rel="noreferrer"
                style={{ width: '36px', height: '36px', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', color: 'var(--cream-40)', transition: 'all 0.3s ease', letterSpacing: '0.05em' }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--gold)'; (e.currentTarget as HTMLElement).style.color = 'var(--gold)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'; (e.currentTarget as HTMLElement).style.color = 'var(--cream-40)'; }}>
                {s.label}
              </a>
            ))}
          </div>
        </div>

        <div className="gold-divider my-8" />

        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <p style={{ fontSize: '12px', color: 'rgba(245,240,232,0.2)' }}>
            © {new Date().getFullYear()} White Rose Studio. جميع الحقوق محفوظة.
          </p>
          <a href="/login" style={{ fontSize: '11px', color: 'rgba(245,240,232,0.15)', transition: 'color 0.3s' }}
            onMouseEnter={e => (e.currentTarget.style.color = 'var(--cream-40)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'rgba(245,240,232,0.15)')}>
            Dashboard ↗
          </a>
        </div>
      </div>
    </footer>
  );
}

// ─────────────────────────────────────────────
// REVEAL HOOK
// ─────────────────────────────────────────────
function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
    const obs = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); }),
      { threshold: 0.12 }
    );
    els.forEach(el => obs.observe(el));
    return () => obs.disconnect();
  }, []);
}

// ─────────────────────────────────────────────
// PAGE
// ─────────────────────────────────────────────
export default function HomePage() {
  return (
    <>
      <ParticleCanvas />
      <div className="noise" />
      <div className="vignette" />
      <Cursor />
      <div className="relative z-10">
        <Navbar />
        <main>
          <Hero />
          <About />
          <Services />
          <Portfolio />
          <FAQ />
          <Contact />
        </main>
        <Footer />
      </div>
    </>
  );
}
