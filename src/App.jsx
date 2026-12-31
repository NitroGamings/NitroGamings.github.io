import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Github, Mail, Smartphone, Youtube } from 'lucide-react';
import appsData from './data/apps.json';
import youtubeData from './data/youtube.json';

const KINETIC_ROLES = [
  { label: 'Android Apps', color: '#10b981' },
  { label: 'Custom PCs', color: '#38bdf8' },
  { label: 'Mobile Games', color: '#10b981' },
  { label: 'Tech Support', color: '#38bdf8' },
];

const SUPPORT_CAPABILITIES = [
  'Hardware and software diagnostics',
  'Custom PC assembly and thermal tuning',
  'Incident reporting and root-cause escalation',
  'Helpdesk coordination and client operations',
];

const TECH_STACK = [
  {
    area: 'Android & Games',
    tools: 'Kotlin, Java, Jetpack Compose, Play Console',
  },
  {
    area: 'PC Hardware & Systems',
    tools: 'Custom PC Building, Windows Telemetry, Node.js',
  },
  {
    area: 'Web & Deployment',
    tools: 'React, Vite, Tailwind CSS, GitHub Actions',
  },
];

function useInView(threshold = 0.14) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold, rootMargin: '0px 0px -6% 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, visible];
}

function formatSyncDate(isoString) {
  if (!isoString) return 'Recently';
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(isoString));
  } catch {
    return 'Recently';
  }
}

function formatNumber(num) {
  if (typeof num !== 'number' || !Number.isFinite(num)) return null;
  return new Intl.NumberFormat('en-US').format(num);
}

export default function App() {
  const [ytStats, setYtStats] = useState(youtubeData);
  const [ytLiveSource, setYtLiveSource] = useState(false);
  const [roleIndex, setRoleIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);

  const [appsRef, appsVisible] = useInView(0.1);
  const [ytRef, ytVisible] = useInView(0.15);
  const [aboutRef, aboutVisible] = useInView(0.12);
  const [videosRef, videosVisible] = useInView(0.12);
  const [contactRef, contactVisible] = useInView(0.15);

  const liveApps = Array.isArray(appsData?.apps) ? appsData.apps : [];
  const featuredApp = liveApps[0] || null;
  const lastSyncLabel = formatSyncDate(appsData?.lastUpdated);
  const devUrl =
    appsData?.developerUrl || 'https://play.google.com/store/apps/developer?id=Nitro+Gaming';
  const ytUrl = ytStats?.url || 'https://www.youtube.com/@onlyNITRO';

  useEffect(() => {
    const interval = setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % KINETIC_ROLES.length);
    }, 2600);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    function onScroll() {
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - doc.clientHeight;
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      setScrollProgress(progress);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const apiKey = import.meta.env.VITE_YOUTUBE_API_KEY;
    if (!apiKey || !youtubeData?.channelId) return;

    let cancelled = false;
    async function fetchLiveYouTube() {
      try {
        const url =
          `https://www.googleapis.com/youtube/v3/channels` +
          `?part=statistics&id=${encodeURIComponent(youtubeData.channelId)}` +
          `&key=${encodeURIComponent(apiKey)}`;
        const res = await fetch(url);
        if (!res.ok) return;
        const json = await res.json();
        const stats = json?.items?.[0]?.statistics;
        if (!stats || cancelled) return;

        setYtStats((prev) => ({
          ...prev,
          subscriberCount: Number(stats.subscriberCount) || prev.subscriberCount,
          viewCount: Number(stats.viewCount) || prev.viewCount,
          videoCount: Number(stats.videoCount) || prev.videoCount,
        }));
        setYtLiveSource(true);
      } catch {
        // Fall back to auto-synced youtube.json
      }
    }

    fetchLiveYouTube();
    return () => {
      cancelled = true;
    };
  }, []);

  const displaySubscribers =
    formatNumber(ytStats?.subscriberCount) || ytStats?.subscriberText || '1,623';
  const displayViews = formatNumber(ytStats?.viewCount) || '47,123';
  const displayVideos = formatNumber(ytStats?.videoCount) || '195';

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#070709] text-zinc-50 flex flex-col">
      {/* Subtle Architectural Dot Matrix */}
      <div className="pointer-events-none fixed inset-0 -z-20 bg-dot-matrix" aria-hidden="true" />

      {/* Scroll-Responsive Ambient Light Layer (1 Primary Emerald + 1 Secondary Sky) */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <div
          className="absolute -top-40 left-1/2 h-[540px] w-[760px] rounded-full opacity-[0.16] blur-[110px] transition-transform duration-700 ease-out"
          style={{
            transform: `translate(-50%, ${scrollProgress * 80}px)`,
            background: 'radial-gradient(circle, #10b981 0%, transparent 70%)',
          }}
        />
        <div
          className="absolute top-[38%] -right-40 h-[480px] w-[480px] rounded-full opacity-[0.13] blur-[110px] transition-transform duration-700 ease-out"
          style={{
            transform: `translateY(${-scrollProgress * 100}px)`,
            background: 'radial-gradient(circle, #38bdf8 0%, transparent 70%)',
          }}
        />
      </div>

      {/* Floating Glass Pill Navbar */}
      <div className="sticky top-0 z-40 w-full px-4 pt-4 md:px-6">
        <header className="glass-floating-nav mx-auto w-full max-w-[1280px] rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 md:px-6">
            <a
              href="#"
              className="flex items-center gap-2 type-body font-semibold text-zinc-50 hover:text-emerald-400 transition-colors"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-mono type-caption">
                N
              </span>
              <span>Nitro</span>
            </a>

            <nav className="hidden md:flex items-center gap-2 type-caption text-zinc-400">
              {[
                { href: '#apps', label: 'Apps' },
                { href: '#creator', label: 'YouTube' },
                { href: '#about', label: 'About' },
                { href: '#videos', label: 'Videos' },
                { href: '#contact', label: 'Contact' },
              ].map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="rounded-lg px-4 py-2 hover:bg-white/[0.06] hover:text-zinc-50 transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <div className="flex items-center gap-2">
              <a
                href="https://github.com/NitroGamings"
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub Organization"
                className="rounded-xl p-2 text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-50 transition-colors"
              >
                <Github className="h-4 w-4" />
              </a>
              <a
                href={devUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="Google Play Developer Page"
                className="rounded-xl p-2 text-zinc-400 hover:bg-emerald-500/10 hover:text-emerald-400 transition-colors"
              >
                <Smartphone className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className="h-[2px] w-full bg-white/[0.04]">
            <div
              className="h-full transition-[width,background-color] duration-150 ease-out"
              style={{
                width: `${scrollProgress * 100}%`,
                backgroundColor: scrollProgress < 0.5 ? '#10b981' : '#38bdf8',
              }}
            />
          </div>
        </header>
      </div>

      <main className="flex-1 w-full">
        {/* Hero Section */}
        <section className="mx-auto w-full max-w-[1280px] px-4 py-16 md:px-6 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            <div
              className="lg:col-span-7 transition-opacity duration-300"
              style={{ opacity: Math.max(0.3, 1 - scrollProgress * 1.35) }}
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-4 py-2 type-caption text-emerald-400 mb-6">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Goa, India · Android &amp; Technical Support
              </div>

              <h1 className="type-display text-metallic">Nitro</h1>

              <div className="mt-4 flex flex-wrap items-center gap-2 type-body font-medium text-zinc-300">
                <span>Building</span>
                <span className="inline-flex items-center overflow-hidden h-[24px] rounded-lg border border-white/10 bg-white/[0.04] px-2">
                  <span
                    key={KINETIC_ROLES[roleIndex].label}
                    className="kinetic-word font-semibold"
                    style={{ color: KINETIC_ROLES[roleIndex].color }}
                  >
                    {KINETIC_ROLES[roleIndex].label}
                  </span>
                </span>
              </div>

              <p className="mt-6 max-w-2xl type-body text-zinc-400">
                Shipping Android applications on Google Play under Nitro Gaming, working as a
                Technical Support Executive at Cranberry Analytics Pvt. Ltd., and building custom PCs.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#apps"
                  className="inline-flex items-center gap-2 rounded-xl bg-zinc-50 px-6 py-4 type-body font-semibold text-zinc-950 hover:bg-emerald-400 transition-colors"
                >
                  Explore Apps
                  <ArrowUpRight className="h-4 w-4" />
                </a>
                <a
                  href="https://github.com/NitroGamings"
                  target="_blank"
                  rel="noreferrer"
                  className="glass-panel glass-panel-interactive inline-flex items-center gap-2 rounded-xl px-6 py-4 type-body font-medium text-zinc-100"
                >
                  <Github className="h-4 w-4" />
                  GitHub
                </a>
                <a
                  href={ytUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="glass-panel glass-panel-interactive inline-flex items-center gap-2 rounded-xl px-6 py-4 type-body font-medium text-zinc-100"
                >
                  <Youtube className="h-4 w-4" />
                  YouTube
                </a>
              </div>
            </div>

            {/* Hero Bento Stack */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-4">
              {featuredApp && (
                <a
                  href={featuredApp.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group glass-panel glass-panel-interactive col-span-2 rounded-2xl p-6 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="relative shrink-0">
                      <div
                        className="absolute inset-0 rounded-xl bg-emerald-500/30 blur-lg opacity-60 group-hover:opacity-100 transition-opacity"
                        aria-hidden="true"
                      />
                      <img
                        src={featuredApp.icon}
                        alt={featuredApp.title}
                        className="relative h-14 w-14 rounded-xl ring-1 ring-white/20 object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="type-caption text-emerald-400">Featured Release</div>
                      <div className="type-body font-semibold text-zinc-50 truncate mt-1">
                        {featuredApp.title}
                      </div>
                      <div className="type-caption text-zinc-400 truncate">
                        {featuredApp.genre}
                      </div>
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-zinc-400 group-hover:text-emerald-400 transition-all group-hover:translate-x-[2px] group-hover:-translate-y-[2px] shrink-0" />
                </a>
              )}

              <div className="glass-panel rounded-2xl p-6">
                <div className="type-heading text-zinc-50">{liveApps.length}</div>
                <div className="type-caption text-zinc-400 mt-1">Live Play Store Apps</div>
              </div>

              <div className="glass-panel rounded-2xl p-6">
                <div className="type-heading text-sky-400">{displaySubscribers}</div>
                <div className="type-caption text-zinc-400 mt-1">YouTube Subscribers</div>
              </div>
            </div>
          </div>
        </section>

        {/* Google Play Releases */}
        <section
          id="apps"
          ref={appsRef}
          className="mx-auto w-full max-w-[1280px] px-4 py-16 md:px-6 lg:py-20 border-t border-white/10"
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between mb-8">
            <div>
              <h2
                data-visible={appsVisible}
                style={{ '--active-color': '#10b981' }}
                className="heading-shift type-heading"
              >
                Google Play Releases
              </h2>
              <p className="mt-2 type-body text-zinc-400">
                Active production releases published under Nitro Gaming.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 type-caption text-zinc-400">
              <span>Synced {lastSyncLabel}</span>
              <a
                href={devUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 transition-colors"
              >
                Developer Page
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 md:gap-6">
            {liveApps.map((app, index) => (
              <article
                key={app.appId}
                data-visible={appsVisible}
                style={{ '--reveal-delay': `${index * 80}ms` }}
                className="group scroll-reveal glass-panel glass-panel-interactive lg:col-span-6 rounded-2xl p-6 flex flex-col justify-between gap-6"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="relative shrink-0">
                      <img
                        src={app.icon}
                        alt=""
                        aria-hidden="true"
                        className="absolute inset-0 h-14 w-14 rounded-xl blur-xl opacity-40 group-hover:opacity-70 transition-opacity object-cover"
                      />
                      <img
                        src={app.icon}
                        alt={`${app.title} icon`}
                        loading="lazy"
                        className="relative h-14 w-14 rounded-xl ring-1 ring-white/20 bg-zinc-950 object-cover"
                      />
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-4 py-1 type-caption text-emerald-400">
                      <span className="h-2 w-2 rounded-full bg-emerald-400" />
                      {app.status || 'Live on Google Play'}
                    </span>
                  </div>

                  <h3 className="mt-6 type-heading text-zinc-50 group-hover:text-emerald-400 transition-colors">
                    {app.title}
                  </h3>
                  <p className="mt-1 type-caption font-mono text-zinc-400 truncate">{app.appId}</p>
                  <p className="mt-4 type-body text-zinc-400">{app.summary}</p>
                </div>

                <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-4">
                  <span className="type-caption text-zinc-400">
                    {app.category || 'App'}
                    {app.genre ? `, ${app.genre}` : ''}
                  </span>
                  <a
                    href={app.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-4 py-2 type-caption text-zinc-100 hover:border-emerald-500/40 hover:text-emerald-400 transition-colors"
                  >
                    Play Store
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-[2px] group-hover:-translate-y-[2px]" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* YouTube Milestone + About & Experience */}
        <section className="mx-auto w-full max-w-[1280px] px-4 py-16 md:px-6 lg:py-20 border-t border-white/10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* YouTube Milestone */}
            <div
              id="creator"
              ref={ytRef}
              data-visible={ytVisible}
              className="scroll-reveal glass-panel lg:col-span-5 rounded-2xl p-6 flex flex-col justify-between gap-6 relative overflow-hidden"
            >
              <div
                className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full opacity-20 blur-[80px]"
                style={{ background: 'radial-gradient(circle, #38bdf8 0%, transparent 70%)' }}
                aria-hidden="true"
              />
              <div>
                <h2
                  data-visible={ytVisible}
                  style={{ '--active-color': '#38bdf8' }}
                  className="heading-shift type-heading"
                >
                  YouTube Milestone
                </h2>
                <p className="mt-2 type-caption text-zinc-400">
                  {ytStats?.channelName || 'Nitro'} ({ytStats?.handle || '@onlyNITRO'})
                </p>

                <div className="mt-8">
                  <div className="type-display text-metallic">{displaySubscribers}</div>
                  <p className="mt-2 type-body text-zinc-400">
                    subscribers, {displayViews} views, {displayVideos} videos
                  </p>
                </div>

                <p className="mt-6 type-body text-zinc-400">
                  Currently on hiatus while focusing on Android apps and technical support work.
                  Built since December 2013.
                </p>
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-4">
                <a
                  href={ytUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-4 py-2 type-caption text-zinc-100 hover:border-sky-400/40 hover:text-sky-400 transition-colors"
                >
                  Visit Channel
                  <ArrowUpRight className="h-4 w-4" />
                </a>
                <span className="type-caption text-zinc-400">
                  {ytLiveSource
                    ? 'Live via YouTube API'
                    : `Synced ${formatSyncDate(ytStats?.lastUpdated)}`}
                </span>
              </div>
            </div>

            {/* About & Experience */}
            <div
              id="about"
              ref={aboutRef}
              data-visible={aboutVisible}
              style={{ '--reveal-delay': '80ms' }}
              className="scroll-reveal glass-panel lg:col-span-7 rounded-2xl p-6 space-y-6"
            >
              <div>
                <h2
                  data-visible={aboutVisible}
                  style={{ '--active-color': '#10b981' }}
                  className="heading-shift type-heading"
                >
                  About &amp; Experience
                </h2>
                <p className="mt-2 type-body text-zinc-400">
                  Saiesh Devidas, based in Goa, India. Developer behind Nitro Gaming on Google Play
                  and the Nitro YouTube channel.
                </p>
              </div>

              <div className="relative pl-6 border-l border-white/10 space-y-6">
                <div className="relative flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
                  <span className="absolute -left-[29px] top-2 h-2 w-2 rounded-full bg-emerald-400 ring-4 ring-[#070709]" />
                  <div>
                    <div className="type-body font-medium text-zinc-100">
                      Technical Support Executive
                    </div>
                    <div className="type-caption text-zinc-400">Cranberry Analytics Pvt. Ltd.</div>
                  </div>
                  <span className="type-caption font-mono text-emerald-400">Oct 2023 – Present</span>
                </div>

                <div className="relative flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
                  <span className="absolute -left-[29px] top-2 h-2 w-2 rounded-full bg-sky-400 ring-4 ring-[#070709]" />
                  <div>
                    <div className="type-body font-medium text-zinc-100">
                      Bachelor of Computer Applications (BCA)
                    </div>
                    <div className="type-caption text-zinc-400">
                      Shree Damodar College of Commerce &amp; Economics, Goa University
                    </div>
                  </div>
                  <span className="type-caption font-mono text-zinc-400">2022</span>
                </div>
              </div>

              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {SUPPORT_CAPABILITIES.map((item) => (
                  <li
                    key={item}
                    className="rounded-xl border border-white/10 bg-white/[0.03] p-4 type-body text-zinc-300"
                  >
                    {item}
                  </li>
                ))}
              </ul>

              <div className="divide-y divide-white/10 border-t border-white/10">
                {TECH_STACK.map((row) => (
                  <div
                    key={row.area}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 py-4"
                  >
                    <span className="type-body font-medium text-zinc-100">{row.area}</span>
                    <span className="type-caption text-zinc-400">{row.tools}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Embedded YouTube Videos */}
        {(ytStats?.featuredVideo?.videoId || ytStats?.latestVideo?.videoId) && (
          <section
            id="videos"
            ref={videosRef}
            className="mx-auto w-full max-w-[1280px] px-4 py-16 md:px-6 lg:py-20 border-t border-white/10"
          >
            <div className="mb-8">
              <h2
                data-visible={videosVisible}
                style={{ '--active-color': '#38bdf8' }}
                className="heading-shift type-heading"
              >
                Featured Videos
              </h2>
              <p className="mt-2 type-body text-zinc-400">
                PC optimization guide and latest channel upload.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {ytStats?.featuredVideo?.videoId && (
                <div
                  data-visible={videosVisible}
                  className="scroll-reveal glass-panel glass-panel-interactive lg:col-span-6 rounded-2xl p-6"
                >
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <div className="min-w-0">
                      <div className="type-caption text-emerald-400">PC Optimization Video</div>
                      <h3 className="type-body font-semibold text-zinc-100 mt-1 truncate">
                        {ytStats.featuredVideo.title}
                      </h3>
                    </div>
                    <a
                      href={ytStats.featuredVideo.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-4 py-2 type-caption text-zinc-300 hover:text-sky-400 transition-colors shrink-0"
                    >
                      Watch
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                  </div>
                  <div className="aspect-video w-full overflow-hidden rounded-xl ring-1 ring-white/15 bg-black">
                    <iframe
                      className="h-full w-full"
                      src={`https://www.youtube-nocookie.com/embed/${ytStats.featuredVideo.videoId}`}
                      title={ytStats.featuredVideo.title}
                      loading="lazy"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                </div>
              )}

              {ytStats?.latestVideo?.videoId && (
                <div
                  data-visible={videosVisible}
                  style={{ '--reveal-delay': '80ms' }}
                  className="scroll-reveal glass-panel glass-panel-interactive lg:col-span-6 rounded-2xl p-6"
                >
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <div className="min-w-0">
                      <div className="type-caption text-sky-400">Latest Upload</div>
                      <h3 className="type-body font-semibold text-zinc-100 mt-1 truncate">
                        {ytStats.latestVideo.title}
                      </h3>
                    </div>
                    <a
                      href={ytStats.latestVideo.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-4 py-2 type-caption text-zinc-300 hover:text-sky-400 transition-colors shrink-0"
                    >
                      Watch
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                  </div>
                  <div className="aspect-video w-full overflow-hidden rounded-xl ring-1 ring-white/15 bg-black">
                    <iframe
                      className="h-full w-full"
                      src={`https://www.youtube-nocookie.com/embed/${ytStats.latestVideo.videoId}`}
                      title={ytStats.latestVideo.title}
                      loading="lazy"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Contact Band */}
        <section
          id="contact"
          ref={contactRef}
          data-visible={contactVisible}
          className="scroll-reveal mx-auto w-full max-w-[1280px] px-4 py-16 md:px-6 lg:py-20 border-t border-white/10"
        >
          <div className="glass-panel rounded-2xl p-6 md:p-8 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between relative overflow-hidden">
            <div
              className="pointer-events-none absolute -bottom-24 -left-24 h-56 w-56 rounded-full opacity-20 blur-[80px]"
              style={{ background: 'radial-gradient(circle, #10b981 0%, transparent 70%)' }}
              aria-hidden="true"
            />
            <div>
              <h2
                data-visible={contactVisible}
                style={{ '--active-color': '#10b981' }}
                className="heading-shift type-heading"
              >
                Contact
              </h2>
              <p className="mt-2 type-body text-zinc-400">
                Available for Android development, technical support, and product feedback.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <a
                href="mailto:devidassaiesh@gmail.com"
                className="inline-flex items-center gap-2 rounded-xl bg-zinc-50 px-6 py-4 type-body font-semibold text-zinc-950 hover:bg-emerald-400 transition-colors"
              >
                <Mail className="h-4 w-4" />
                devidassaiesh@gmail.com
              </a>
              <a
                href="https://github.com/NitroGamings"
                target="_blank"
                rel="noreferrer"
                className="glass-panel glass-panel-interactive inline-flex items-center gap-1 rounded-xl px-4 py-4 type-body text-zinc-100"
              >
                GitHub
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <a
                href={devUrl}
                target="_blank"
                rel="noreferrer"
                className="glass-panel glass-panel-interactive inline-flex items-center gap-1 rounded-xl px-4 py-4 type-body text-zinc-100"
              >
                Google Play
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <a
                href={ytUrl}
                target="_blank"
                rel="noreferrer"
                className="glass-panel glass-panel-interactive inline-flex items-center gap-1 rounded-xl px-4 py-4 type-body text-zinc-100"
              >
                YouTube
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="w-full border-t border-white/10">
        <div className="mx-auto w-full max-w-[1280px] px-4 py-6 md:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 type-caption text-zinc-400">
          <span>© {new Date().getFullYear()} Nitro</span>
          <span>Hosted on GitHub Pages, updated daily via GitHub Actions</span>
        </div>
      </footer>
    </div>
  );
}
