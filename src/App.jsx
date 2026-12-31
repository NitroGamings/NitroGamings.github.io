import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Github, Mail, Smartphone, Youtube } from 'lucide-react';
import appsData from './data/apps.json';
import youtubeData from './data/youtube.json';

const KINETIC_ROLES = [
  { label: 'Android Apps', color: '#34d399' },
  { label: 'Custom PCs', color: '#38bdf8' },
  { label: 'Mobile Games', color: '#f59e0b' },
  { label: 'Tech Support', color: '#f43f5e' },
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
      ([entry]) => {
        setVisible(entry.isIntersecting);
      },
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

const SUPPORT_CAPABILITIES = [
  'End-to-end hardware and software diagnostics',
  'Custom PC building, component selection, and thermal tuning',
  'Structured incident reporting and root-cause escalation',
  'Helpdesk coordination and client operations',
];

const TECH_STACK = [
  {
    area: 'Android & Games',
    tools: 'Kotlin, Java, Jetpack Compose, Play Console, Mobile Game Prototyping',
  },
  {
    area: 'PC Hardware & Systems',
    tools: 'Custom PC Assembly, Component Diagnostics, Windows Telemetry, Node.js Scripting',
  },
  {
    area: 'Web & Deployment',
    tools: 'React, Vite, Tailwind CSS, REST APIs, GitHub Actions, GitHub Pages',
  },
];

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
    <div className="min-h-screen w-full bg-[#09090b] text-zinc-100 flex flex-col">
      {/* Edge-to-Edge Header */}
      <header className="sticky top-0 z-40 w-full border-b border-white/[0.08] bg-[#09090b]/90 backdrop-blur-md">
        <div className="flex w-full items-center justify-between px-5 py-4 sm:px-8 lg:px-12">
          <a
            href="#"
            className="text-sm font-semibold tracking-tight text-zinc-100 hover:text-white transition-colors"
          >
            Nitro
          </a>

          <nav className="hidden md:flex items-center gap-8 text-sm text-zinc-400">
            <a href="#apps" className="hover:text-zinc-100 transition-colors">
              Apps
            </a>
            <a href="#creator" className="hover:text-zinc-100 transition-colors">
              YouTube
            </a>
            <a href="#about" className="hover:text-zinc-100 transition-colors">
              About
            </a>
            <a href="#contact" className="hover:text-zinc-100 transition-colors">
              Contact
            </a>
          </nav>

          <div className="flex items-center gap-4 text-sm">
            <a
              href="https://github.com/NitroGamings"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub Organization"
              className="text-zinc-400 hover:text-zinc-100 transition-colors"
            >
              <Github className="h-4 w-4" />
            </a>
            <a
              href={devUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="Google Play Developer Page"
              className="text-zinc-400 hover:text-emerald-400 transition-colors"
            >
              <Smartphone className="h-4 w-4" />
            </a>
          </div>
        </div>
        {/* Scroll-driven color-shifting progress hairline */}
        <div className="h-[2px] w-full bg-transparent overflow-hidden">
          <div
            className="h-full transition-[width,background-color] duration-150 ease-out"
            style={{
              width: `${scrollProgress * 100}%`,
              backgroundColor:
                scrollProgress < 0.25
                  ? '#10b981'
                  : scrollProgress < 0.5
                    ? '#38bdf8'
                    : scrollProgress < 0.75
                      ? '#f59e0b'
                      : '#f43f5e',
            }}
          />
        </div>
      </header>

      <main className="flex-1 w-full">
        {/* Hero Band - Full Width Architectural Split */}
        <section className="w-full border-b border-white/[0.08]">
          <div className="grid w-full grid-cols-1 lg:grid-cols-12">
            <div
              className="lg:col-span-8 px-5 py-14 sm:px-8 sm:py-20 lg:px-12 lg:py-24 transition-opacity duration-300"
              style={{ opacity: Math.max(0.25, 1 - scrollProgress * 1.4) }}
            >
              <h1 className="text-4xl font-semibold tracking-[-0.03em] text-zinc-50 sm:text-6xl lg:text-7xl">
                Nitro
              </h1>
              <div className="mt-4 flex flex-wrap items-baseline gap-x-2 text-lg text-zinc-300 sm:text-xl">
                <span>Building</span>
                <span className="inline-block overflow-hidden align-bottom h-[1.45em]">
                  <span
                    key={KINETIC_ROLES[roleIndex].label}
                    className="kinetic-word font-medium"
                    style={{ color: KINETIC_ROLES[roleIndex].color }}
                  >
                    {KINETIC_ROLES[roleIndex].label}
                  </span>
                </span>
                <span className="text-zinc-500">· Goa, India</span>
              </div>
              <p className="mt-6 max-w-2xl text-base leading-relaxed text-zinc-400">
                I build and ship Android applications on Google Play under Nitro Gaming, work as a
                Technical Support Executive at Cranberry Analytics Pvt. Ltd., and spend my time
                building custom PCs and exploring mobile and desktop systems.
              </p>
            </div>

            <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-white/[0.08] flex flex-col justify-between">
              <a
                href="#apps"
                className="group flex flex-1 items-center justify-between border-b border-white/[0.08] px-5 py-5 sm:px-8 hover:bg-white/[0.03] transition-colors cursor-pointer"
              >
                <div>
                  <div className="text-sm font-medium text-zinc-100">Explore Apps</div>
                  <div className="text-xs text-zinc-500 mt-0.5">
                    {liveApps.length} live releases on Google Play
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-zinc-500 group-hover:text-emerald-400 transition-colors" />
              </a>

              <a
                href="https://github.com/NitroGamings"
                target="_blank"
                rel="noreferrer"
                className="group flex flex-1 items-center justify-between border-b border-white/[0.08] px-5 py-5 sm:px-8 hover:bg-white/[0.03] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <Github className="h-4 w-4 text-zinc-400" />
                  <div>
                    <div className="text-sm font-medium text-zinc-100">GitHub</div>
                    <div className="text-xs text-zinc-500 mt-0.5">github.com/NitroGamings</div>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-zinc-500 group-hover:text-zinc-100 transition-colors" />
              </a>

              <a
                href={ytUrl}
                target="_blank"
                rel="noreferrer"
                className="group flex flex-1 items-center justify-between px-5 py-5 sm:px-8 hover:bg-white/[0.03] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <Youtube className="h-4 w-4 text-zinc-400 group-hover:text-red-400 transition-colors" />
                  <div>
                    <div className="text-sm font-medium text-zinc-100">YouTube</div>
                    <div className="text-xs text-zinc-500 mt-0.5">
                      Nitro ({ytStats?.handle || '@onlyNITRO'})
                    </div>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-zinc-500 group-hover:text-zinc-100 transition-colors" />
              </a>
            </div>
          </div>
        </section>

        {/* Live Play Store Apps - Edge-to-Edge Hairline Grid */}
        <section id="apps" ref={appsRef} className="w-full border-b border-white/[0.08]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-white/[0.08] px-5 py-6 sm:px-8 lg:px-12">
            <div>
              <h2
                data-visible={appsVisible}
                style={{ '--active-color': '#34d399' }}
                className="heading-shift text-xl font-semibold tracking-tight sm:text-2xl"
              >
                Google Play Releases
              </h2>
              <p className="mt-1 text-sm text-zinc-400">
                Active production apps and games published under Nitro Gaming.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-xs text-zinc-400">
              <span>Auto-synced with Google Play ({lastSyncLabel})</span>
              <a
                href={devUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-medium text-emerald-400 hover:text-emerald-300 transition-colors"
              >
                Developer Page
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <div className="grid w-full grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-px bg-white/[0.08]">
            {liveApps.map((app, index) => (
              <article
                key={app.appId}
                data-visible={appsVisible}
                style={{ '--reveal-delay': `${index * 90}ms` }}
                className="scroll-reveal flex flex-col justify-between bg-[#09090b] p-5 sm:p-7 hover:bg-[#101013] transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <img
                      src={app.icon}
                      alt={`${app.title} icon`}
                      loading="lazy"
                      className="h-14 w-14 shrink-0 rounded-xl border border-white/[0.08] bg-zinc-950 object-cover"
                    />
                    <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      {app.status || 'Live on Google Play'}
                    </span>
                  </div>

                  <h3 className="mt-5 text-base font-semibold text-zinc-100">{app.title}</h3>
                  <p className="mt-0.5 text-xs font-mono text-zinc-500 truncate">{app.appId}</p>
                  <p className="mt-3 text-sm leading-relaxed text-zinc-400">{app.summary}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-white/[0.06] flex items-center justify-between gap-3">
                  <span className="text-xs text-zinc-500">
                    {app.category || 'App'}
                    {app.genre ? `, ${app.genre}` : ''}
                  </span>
                  <a
                    href={app.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-zinc-200 hover:text-emerald-400 transition-colors"
                  >
                    Play Store
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* YouTube Milestone + Experience Split */}
        <section className="w-full border-b border-white/[0.08]">
          <div className="grid w-full grid-cols-1 lg:grid-cols-12">
            {/* YouTube Achievement Spotlight */}
            <div
              id="creator"
              ref={ytRef}
              data-visible={ytVisible}
              className="scroll-reveal lg:col-span-5 px-5 py-12 sm:px-8 sm:py-14 lg:px-12 flex flex-col justify-between"
            >
              <div>
                <h2
                  data-visible={ytVisible}
                  style={{ '--active-color': '#f87171' }}
                  className="heading-shift text-xl font-semibold tracking-tight sm:text-2xl"
                >
                  YouTube Milestone
                </h2>
                <p className="mt-1 text-sm text-zinc-400">
                  {ytStats?.channelName || 'Nitro'} ({ytStats?.handle || '@onlyNITRO'})
                </p>

                <div className="mt-8">
                  <div className="text-4xl font-semibold tracking-tight text-zinc-50 sm:text-5xl">
                    {displaySubscribers}
                  </div>
                  <div className="mt-1 text-sm text-zinc-400">
                    subscribers, {displayViews} views, {displayVideos} videos
                  </div>
                </div>

                <p className="mt-6 text-sm leading-relaxed text-zinc-400 max-w-md">
                  Currently on hiatus while focusing on Android apps and technical support work.
                  Proud of the gaming and tech community built since December 2013.
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-white/[0.06]">
                <a
                  href={ytUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-100 hover:text-red-400 transition-colors"
                >
                  Visit Channel
                  <ArrowUpRight className="h-4 w-4" />
                </a>
                <span className="text-xs text-zinc-500">
                  {ytLiveSource
                    ? 'Live via YouTube Data API'
                    : `Synced ${formatSyncDate(ytStats?.lastUpdated)}`}
                </span>
              </div>
            </div>

            {/* About, Experience, Education & Technical Stack */}
            <div
              id="about"
              ref={aboutRef}
              data-visible={aboutVisible}
              style={{ '--reveal-delay': '100ms' }}
              className="scroll-reveal lg:col-span-7 border-t lg:border-t-0 lg:border-l border-white/[0.08] px-5 py-12 sm:px-8 sm:py-14 lg:px-12"
            >
              <h2
                data-visible={aboutVisible}
                style={{ '--active-color': '#38bdf8' }}
                className="heading-shift text-xl font-semibold tracking-tight sm:text-2xl"
              >
                About &amp; Experience
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                Saiesh Devidas, based in Goa, India. Developer behind Nitro Gaming on Google Play
                and the Nitro YouTube channel.
              </p>

              <div className="mt-6 divide-y divide-white/[0.08] border-t border-b border-white/[0.08]">
                <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 py-4">
                  <div>
                    <div className="text-sm font-medium text-zinc-100">
                      Technical Support Executive
                    </div>
                    <div className="text-sm text-zinc-400">
                      Cranberry Analytics Pvt. Ltd.
                    </div>
                  </div>
                  <span className="text-xs font-mono text-zinc-500">Oct 2023 – Present</span>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 py-4">
                  <div>
                    <div className="text-sm font-medium text-zinc-100">
                      Bachelor of Computer Applications (BCA)
                    </div>
                    <div className="text-sm text-zinc-400">
                      Shree Damodar College of Commerce &amp; Economics, Goa University
                    </div>
                  </div>
                  <span className="text-xs font-mono text-zinc-500">2022</span>
                </div>
              </div>

              <ul className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {SUPPORT_CAPABILITIES.map((item) => (
                  <li
                    key={item}
                    className="border border-white/[0.08] px-4 py-3 text-sm text-zinc-300"
                  >
                    {item}
                  </li>
                ))}
              </ul>

              <div className="mt-8 divide-y divide-white/[0.08] border-t border-b border-white/[0.08]">
                {TECH_STACK.map((row) => (
                  <div
                    key={row.area}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 py-3.5 text-sm"
                  >
                    <span className="font-medium text-zinc-200">{row.area}</span>
                    <span className="text-zinc-400">{row.tools}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Embedded YouTube Videos (PC Optimization + Latest Upload) */}
        {(ytStats?.featuredVideo?.videoId || ytStats?.latestVideo?.videoId) && (
          <section ref={videosRef} className="w-full border-b border-white/[0.08]">
            <div className="grid w-full grid-cols-1 lg:grid-cols-2 gap-px bg-white/[0.08]">
              {ytStats?.featuredVideo?.videoId && (
                <div
                  data-visible={videosVisible}
                  className="scroll-reveal bg-[#09090b] p-5 sm:p-8 lg:px-12"
                >
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <div>
                      <div className="text-xs text-zinc-500">PC Optimization Video</div>
                      <h3 className="text-base font-semibold text-zinc-100 mt-0.5">
                        {ytStats.featuredVideo.title}
                      </h3>
                    </div>
                    <a
                      href={ytStats.featuredVideo.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-red-400 transition-colors shrink-0"
                    >
                      Watch
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                  <div className="aspect-video w-full overflow-hidden border border-white/[0.08] bg-black">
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
                  style={{ '--reveal-delay': '120ms' }}
                  className="scroll-reveal bg-[#09090b] p-5 sm:p-8 lg:px-12"
                >
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <div className="min-w-0">
                      <div className="text-xs text-zinc-500">Latest Upload</div>
                      <h3 className="text-base font-semibold text-zinc-100 mt-0.5 truncate">
                        {ytStats.latestVideo.title}
                      </h3>
                    </div>
                    <a
                      href={ytStats.latestVideo.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-red-400 transition-colors shrink-0"
                    >
                      Watch
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                  <div className="aspect-video w-full overflow-hidden border border-white/[0.08] bg-black">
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
          className="scroll-reveal w-full border-b border-white/[0.08]"
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between px-5 py-12 sm:px-8 lg:px-12">
            <div>
              <h2
                data-visible={contactVisible}
                style={{ '--active-color': '#f59e0b' }}
                className="heading-shift text-xl font-semibold tracking-tight sm:text-2xl"
              >
                Contact
              </h2>
              <p className="mt-1 text-sm text-zinc-400">
                Available for Android development, technical support, and product feedback.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href="mailto:devidassaiesh@gmail.com"
                className="inline-flex items-center gap-2 bg-zinc-100 px-4 py-2.5 text-sm font-medium text-zinc-950 hover:bg-emerald-400 transition-colors"
              >
                <Mail className="h-4 w-4" />
                devidassaiesh@gmail.com
              </a>
              <a
                href="https://github.com/NitroGamings"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 border border-white/[0.12] px-4 py-2.5 text-sm text-zinc-200 hover:border-white/30 transition-colors"
              >
                GitHub
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <a
                href={devUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 border border-white/[0.12] px-4 py-2.5 text-sm text-zinc-200 hover:border-white/30 transition-colors"
              >
                Google Play
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <a
                href={ytUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 border border-white/[0.12] px-4 py-2.5 text-sm text-zinc-200 hover:border-white/30 transition-colors"
              >
                YouTube
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="w-full px-5 py-6 sm:px-8 lg:px-12 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-zinc-500">
        <span>© {new Date().getFullYear()} Nitro</span>
        <span>Hosted on GitHub Pages, updated daily via GitHub Actions</span>
      </footer>
    </div>
  );
}
