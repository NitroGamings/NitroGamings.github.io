import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  CheckCircle2,
  Code2,
  Cpu,
  ExternalLink,
  Gamepad2,
  Github,
  Globe,
  Headset,
  Mail,
  RefreshCw,
  Smartphone,
  Sparkles,
  Users,
  Video,
  Youtube,
  Eye,
} from 'lucide-react';
import appsData from './data/apps.json';
import youtubeData from './data/youtube.json';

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

  const liveApps = Array.isArray(appsData?.apps) ? appsData.apps : [];
  const lastSyncLabel = formatSyncDate(appsData?.lastUpdated);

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
        // Silently fall back to auto-synced youtube.json
      }
    }

    fetchLiveYouTube();
    return () => {
      cancelled = true;
    };
  }, []);

  const displaySubscribers =
    formatNumber(ytStats?.subscriberCount) || ytStats?.subscriberText || '1.62K';
  const displayViews = formatNumber(ytStats?.viewCount) || '47,123';
  const displayVideos = formatNumber(ytStats?.videoCount) || '195';

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      {/* Subtle Ambient Background Glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden -z-10">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-96 w-[42rem] rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="absolute top-1/3 -right-32 h-80 w-80 rounded-full bg-sky-500/10 blur-3xl" />
      </div>

      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <a
            href="#"
            className="flex items-center gap-2.5 font-semibold tracking-tight text-zinc-100 hover:text-emerald-400 transition-colors"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-mono text-sm">
              SD
            </span>
            <span>Saiesh Devidas</span>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm text-zinc-400">
            <a href="#apps" className="hover:text-zinc-100 transition-colors">
              Play Store Apps
            </a>
            <a href="#creator" className="hover:text-zinc-100 transition-colors">
              YouTube Milestone
            </a>
            <a href="#experience" className="hover:text-zinc-100 transition-colors">
              Experience &amp; Stack
            </a>
            <a href="#contact" className="hover:text-zinc-100 transition-colors">
              Contact
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <a
              href="https://github.com/saieshdevidas"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub Profile"
              className="rounded-lg border border-zinc-800 bg-zinc-900/70 p-2 text-zinc-400 hover:border-zinc-700 hover:text-zinc-100 transition-colors"
            >
              <Github className="h-4 w-4" />
            </a>
            <a
              href={appsData?.developerUrl || 'https://play.google.com/store/apps/developer?id=Nitro+Gaming'}
              target="_blank"
              rel="noreferrer"
              aria-label="Google Play Developer Page"
              className="rounded-lg border border-zinc-800 bg-zinc-900/70 p-2 text-zinc-400 hover:border-emerald-500/40 hover:text-emerald-400 transition-colors"
            >
              <Smartphone className="h-4 w-4" />
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="mx-auto max-w-6xl px-4 pt-16 pb-20 sm:px-6 sm:pt-24 sm:pb-24 animate-fade-in-up">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-1 text-xs font-medium text-emerald-300 mb-6">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              Building Android Apps &amp; Supporting Users
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-zinc-50 sm:text-6xl">
              Saiesh Devidas
            </h1>
            <p className="mt-3 text-lg font-medium text-emerald-400 sm:text-2xl">
              Android App &amp; Game Developer | Technical Support Specialist
            </p>
            <p className="mt-5 text-base leading-relaxed text-zinc-400 sm:text-lg max-w-2xl">
              I build and ship real-world Android apps and mobile experiences on Google Play under{' '}
              <span className="text-zinc-200 font-medium">Nitro Gaming</span>, alongside hands-on
              technical support, system diagnostics, and workflow automation.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#apps"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-zinc-950 shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 transition-all"
              >
                Explore Apps
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <a
                href="https://github.com/saieshdevidas"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/80 px-5 py-3 text-sm font-medium text-zinc-200 hover:border-zinc-700 hover:bg-zinc-800/80 transition-all"
              >
                <Github className="h-4 w-4" />
                GitHub
              </a>
              <a
                href={ytStats?.url || 'https://www.youtube.com/@onlyNITRO'}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/80 px-5 py-3 text-sm font-medium text-zinc-200 hover:border-red-500/40 hover:text-red-300 transition-all"
              >
                <Youtube className="h-4 w-4 text-red-400" />
                YouTube
              </a>
            </div>
          </div>
        </section>

        {/* Live Play Store Apps & Games */}
        <section id="apps" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 border-t border-zinc-900">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-10">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-emerald-400 mb-2">
                <Smartphone className="h-4 w-4" />
                Google Play Store
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-zinc-50 sm:text-3xl">
                Live Play Store Apps &amp; Games
              </h2>
              <p className="mt-2 text-sm text-zinc-400">
                Only active, published releases currently live on Google Play.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/70 px-3 py-1.5 text-xs text-zinc-400">
                <RefreshCw className="h-3.5 w-3.5 text-emerald-400" />
                <span>Auto-synced with Google Play · {lastSyncLabel}</span>
              </div>
              <a
                href={appsData?.developerUrl || 'https://play.google.com/store/apps/developer?id=Nitro+Gaming'}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400 hover:text-emerald-300 transition-colors"
              >
                Developer Page
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {liveApps.map((app) => {
              const isGame = app.category === 'Game';
              return (
                <article
                  key={app.appId}
                  className="group relative flex flex-col justify-between rounded-2xl border border-zinc-800/90 bg-zinc-900/50 p-5 sm:p-6 hover:border-emerald-500/40 hover:bg-zinc-900/90 transition-all duration-200"
                >
                  <div>
                    <div className="flex items-start gap-4">
                      <img
                        src={app.icon}
                        alt={`${app.title} icon`}
                        loading="lazy"
                        className="h-16 w-16 shrink-0 rounded-2xl border border-zinc-800 bg-zinc-950 object-cover shadow-md"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                            {app.status || 'Live on Google Play'}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full border border-zinc-700/80 bg-zinc-800/80 px-2.5 py-0.5 text-[11px] font-medium text-zinc-300">
                            {isGame ? (
                              <Gamepad2 className="h-3 w-3 text-purple-400" />
                            ) : (
                              <Smartphone className="h-3 w-3 text-sky-400" />
                            )}
                            {app.category || 'App'}
                          </span>
                          {app.genre && (
                            <span className="text-[11px] font-mono text-zinc-500">
                              {app.genre}
                            </span>
                          )}
                        </div>
                        <h3 className="text-lg font-semibold text-zinc-100 group-hover:text-emerald-300 transition-colors truncate">
                          {app.title}
                        </h3>
                        <p className="text-xs font-mono text-zinc-500 truncate">{app.appId}</p>
                      </div>
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-zinc-400">
                      {app.summary}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-zinc-800/70 flex items-center justify-between gap-3">
                    <span className="text-xs text-zinc-500">
                      {app.scoreText ? `★ ${app.scoreText}` : 'Available on Android'}
                    </span>
                    <a
                      href={app.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800/80 px-3.5 py-2 text-xs font-semibold text-zinc-100 hover:border-emerald-500/50 hover:bg-emerald-500/15 hover:text-emerald-300 transition-all"
                    >
                      Get on Google Play
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* YouTube Achievement Spotlight */}
        <section id="creator" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 border-t border-zinc-900">
          <div className="relative overflow-hidden rounded-3xl border border-zinc-800 bg-gradient-to-br from-zinc-900/90 via-zinc-900/70 to-red-950/20 p-6 sm:p-10">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300 mb-4">
                  <Award className="h-3.5 w-3.5" />
                  Creator Milestone &amp; Achievement
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-500/15 border border-red-500/30 text-red-400">
                    <Youtube className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-zinc-50 sm:text-3xl">
                      {ytStats?.channelName || 'Nitro'}
                    </h2>
                    <p className="text-sm font-mono text-zinc-400">
                      {ytStats?.handle || '@onlyNITRO'} · Since Dec 2013
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-zinc-300 sm:text-base">
                  YouTube Creator Milestone — Currently on hiatus while focusing on Android apps
                  and technical support work, proud of the gaming &amp; tech community built here.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <a
                    href={ytStats?.url || 'https://www.youtube.com/@onlyNITRO'}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-red-600/90 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-500 transition-colors"
                  >
                    Visit Channel
                    <ExternalLink className="h-4 w-4" />
                  </a>
                  <span className="inline-flex items-center gap-1.5 text-xs text-zinc-400">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    {ytLiveSource
                      ? 'Live via YouTube Data API'
                      : `Auto-synced · ${formatSyncDate(ytStats?.lastUpdated)}`}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 sm:gap-4 lg:w-[26rem]">
                <div className="rounded-2xl border border-zinc-800 bg-zinc-950/70 p-4 text-center">
                  <Users className="mx-auto h-5 w-5 text-red-400 mb-2" />
                  <div className="text-xl font-bold font-mono text-zinc-50 sm:text-2xl">
                    {displaySubscribers}
                  </div>
                  <div className="mt-1 text-xs text-zinc-400">Subscribers</div>
                </div>
                <div className="rounded-2xl border border-zinc-800 bg-zinc-950/70 p-4 text-center">
                  <Eye className="mx-auto h-5 w-5 text-amber-400 mb-2" />
                  <div className="text-xl font-bold font-mono text-zinc-50 sm:text-2xl">
                    {displayViews}
                  </div>
                  <div className="mt-1 text-xs text-zinc-400">Total Views</div>
                </div>
                <div className="rounded-2xl border border-zinc-800 bg-zinc-950/70 p-4 text-center">
                  <Video className="mx-auto h-5 w-5 text-sky-400 mb-2" />
                  <div className="text-xl font-bold font-mono text-zinc-50 sm:text-2xl">
                    {displayVideos}
                  </div>
                  <div className="mt-1 text-xs text-zinc-400">Videos</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Experience & Skills */}
        <section id="experience" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 border-t border-zinc-900">
          <div className="mb-10">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-emerald-400 mb-2">
              <Sparkles className="h-4 w-4" />
              Background &amp; Capabilities
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-zinc-50 sm:text-3xl">
              Experience &amp; Technical Stack
            </h2>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            {/* Professional Experience Card */}
            <div className="lg:col-span-3 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/15 border border-sky-500/30 text-sky-400">
                    <Headset className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-zinc-100">
                      Technical Support &amp; Customer Service Specialist
                    </h3>
                    <p className="text-sm text-zinc-400">
                      Client Operations · Diagnostics · Helpdesk Coordination
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 mt-5">
                {[
                  'End-to-end hardware & software troubleshooting',
                  'Structured incident reporting & escalation',
                  'Helpdesk coordination & SLA tracking',
                  'Client operations & workflow automation',
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-start gap-2.5 rounded-xl border border-zinc-800/80 bg-zinc-950/60 p-3.5 text-sm text-zinc-300"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Skill Pillars */}
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 mb-4">
                <Smartphone className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-zinc-100">
                Android &amp; Game Development
              </h3>
              <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
                Kotlin, Java, Jetpack Compose, local-first storage, Play Console release pipelines,
                and mobile game prototyping.
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 mb-4">
                <Cpu className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-zinc-100">
                PC Hardware &amp; Automation
              </h3>
              <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
                Windows telemetry &amp; thermal monitoring, local network tooling, Node.js scripts,
                and automated data-sync workflows.
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-400 mb-4">
                <Code2 className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-zinc-100">
                Web &amp; Deployment
              </h3>
              <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
                React, Vite, Tailwind CSS, REST APIs, GitHub Actions CI/CD, and zero-dependency
                GitHub Pages hosting.
              </p>
            </div>
          </div>
        </section>

        {/* Contact & Socials */}
        <section id="contact" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 border-t border-zinc-900">
          <div className="rounded-3xl border border-zinc-800 bg-zinc-900/50 p-6 sm:p-10 text-center">
            <h2 className="text-2xl font-bold tracking-tight text-zinc-50 sm:text-3xl">
              Let&apos;s Connect
            </h2>
            <p className="mt-3 text-sm text-zinc-400 sm:text-base max-w-xl mx-auto">
              Reach out for Android app development, technical support collaboration, or feedback on
              any Nitro Gaming release.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <a
                href="mailto:devidassaiesh@gmail.com"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-zinc-950 hover:bg-emerald-400 transition-colors"
              >
                <Mail className="h-4 w-4" />
                devidassaiesh@gmail.com
              </a>
              <a
                href="https://github.com/saieshdevidas"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-800/80 px-5 py-3 text-sm font-medium text-zinc-100 hover:border-zinc-600 transition-colors"
              >
                <Github className="h-4 w-4" />
                GitHub
              </a>
              <a
                href={appsData?.developerUrl || 'https://play.google.com/store/apps/developer?id=Nitro+Gaming'}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-800/80 px-5 py-3 text-sm font-medium text-zinc-100 hover:border-emerald-500/40 transition-colors"
              >
                <Globe className="h-4 w-4 text-emerald-400" />
                Google Play
              </a>
              <a
                href={ytStats?.url || 'https://www.youtube.com/@onlyNITRO'}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-800/80 px-5 py-3 text-sm font-medium text-zinc-100 hover:border-red-500/40 transition-colors"
              >
                <Youtube className="h-4 w-4 text-red-400" />
                Nitro on YouTube
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-900 py-8 text-center text-xs text-zinc-500">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>© {new Date().getFullYear()} Saiesh Devidas. All rights reserved.</span>
          <span>Hosted on GitHub Pages · Auto-updated via GitHub Actions</span>
        </div>
      </footer>
    </div>
  );
}
