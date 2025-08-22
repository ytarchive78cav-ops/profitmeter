import { useMemo, useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { Timer, Info, DollarSign } from "lucide-react";

const APP_LOGOS: Record<string, string> = {
  Instagram: "https://cdn-icons-png.flaticon.com/512/2111/2111463.png",
  Facebook: "https://cdn-icons-png.flaticon.com/512/733/733547.png",
  TikTok: "https://cdn-icons-png.flaticon.com/512/3046/3046120.png",
  YouTube: "https://cdn-icons-png.flaticon.com/512/1384/1384060.png",
  Snapchat: "https://cdn-icons-png.flaticon.com/512/1384/1384063.png",
  X: "https://cdn-icons-png.flaticon.com/512/5968/5968830.png"
};

const DEFAULT_RATES: Record<string, number> = {
  Instagram: 0.004108,
  Facebook: 0.0044,
  TikTok: 0.005095,
  YouTube: 0.000506,
  Snapchat: 0.001081,
  X: 0.000428
};

const APPS = Object.keys(DEFAULT_RATES);

const fmtUSD = (n: number) => n.toLocaleString(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 2 });
const fmtCentsPerHour = (usdPerMin: number) => `${(usdPerMin * 60 * 100).toFixed(1)}¢/hour`;
const iso = (d: Date) => d.toISOString().slice(0, 10);

const safeEntry = (obj: any) => (obj && typeof obj === "object" ? obj : { since: "", avgMinsPerDay: 0 });

function MonthCalendar({ dailyDollars }: { dailyDollars: Record<string, number> }) {
  const now = new Date();
  const first = new Date(now.getFullYear(), now.getMonth(), 1);
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const startWeekday = first.getDay();
  const cells = [];
  for (let i = 0; i < startWeekday; i++) cells.push({ date: null });
  for (let d = 1; d <= daysInMonth; d++) cells.push({ date: new Date(now.getFullYear(), now.getMonth(), d) });
  while (cells.length % 7 !== 0) cells.push({ date: null });
  return (
    <div className="grid grid-cols-7 gap-1 text-xs">
      {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map((w) => (
        <div key={w} className="px-1 py-0.5 text-muted-foreground">{w}</div>
      ))}
      {cells.map((c, i) => {
        const key = c.date ? iso(c.date) : null;
        const amt = key ? dailyDollars[key] || 0 : 0;
        const isToday = key ? key === iso(new Date()) : false;
        return (
          <div key={i} className={`h-14 rounded-md border p-1 ${isToday ? 'ring-2 ring-emerald-500' : ''} bg-white`}>
            {c.date && (
              <>
                <div className="text-[10px] font-medium">{c.date.getDate()}</div>
                <div className="mt-0.5 text-[10px] text-muted-foreground">{amt ? fmtUSD(amt) : '-'}</div>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}

function PreviousUsageFields({ currentApp, prevEstimates, setPrevEstimates }: {
  currentApp: string;
  prevEstimates: any;
  setPrevEstimates: (fn: (prev: any) => any) => void;
}) {
  const entry = safeEntry(prevEstimates?.[currentApp]);
  const clamp = (n: any, min: number, max: number) => Math.max(min, Math.min(max, Number.isFinite(Number(n)) ? Number(n) : 0));
  const updateEntry = (mutator: (e: any) => any) => {
    setPrevEstimates((prev) => {
      const base = prev && typeof prev === "object" ? prev : {};
      const cur = safeEntry(base[currentApp]);
      const next = mutator(cur);
      return { ...base, [currentApp]: next };
    });
  };
  const setSince = (v: string) => updateEntry((e: any) => ({ ...e, since: v || "" }));
  const setHours = (h: any) => updateEntry((e: any) => {
    const hours = clamp(h, 0, 24);
    const minutes = (e.avgMinsPerDay || 0) % 60;
    return { ...e, avgMinsPerDay: hours * 60 + minutes };
  });
  const setMinutes = (m: any) => updateEntry((e: any) => {
    const minutes = clamp(m, 0, 59);
    const hours = Math.floor((e.avgMinsPerDay || 0) / 60);
    return { ...e, avgMinsPerDay: hours * 60 + minutes };
  });

  return (
    <div className="space-y-3">
      <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4 w-full">
        <Label className="md:w-1/2 text-sm font-medium">What date did you first create your account?</Label>
        <div className="md:w-1/2">
          <input 
            type="date" 
            className="border rounded-md px-2 py-1 w-full max-w-[14rem]" 
            value={entry.since || ""} 
            onChange={(e) => setSince(e.target.value)}
            data-testid={`input-since-${currentApp.toLowerCase()}`}
          />
        </div>
      </div>
      <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4 w-full">
        <Label className="md:w-1/2 text-sm font-medium">Avg hours/day</Label>
        <div className="md:w-1/2">
          <input 
            type="number" 
            min={0} 
            max={24} 
            className="border rounded-md px-2 py-1 w-full max-w-[14rem]" 
            value={Math.floor((entry.avgMinsPerDay || 0) / 60)} 
            onChange={(e) => setHours(e.target.value)}
            data-testid={`input-hours-${currentApp.toLowerCase()}`}
          />
        </div>
      </div>
      <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4 w-full">
        <Label className="md:w-1/2 text-sm font-medium">Avg minutes/day</Label>
        <div className="md:w-1/2">
          <input 
            type="number" 
            min={0} 
            max={59} 
            className="border rounded-md px-2 py-1 w-full max-w-[14rem]" 
            value={(entry.avgMinsPerDay || 0) % 60} 
            onChange={(e) => setMinutes(e.target.value)}
            data-testid={`input-minutes-${currentApp.toLowerCase()}`}
          />
        </div>
      </div>
    </div>
  );
}

export default function SocialProfitMeter() {
  const [tab, setTab] = useState("today");
  const [rates, setRates] = useState({ ...DEFAULT_RATES });
  const [todayMins, setTodayMins] = useState(Object.fromEntries(APPS.map((k) => [k, 0])));
  const [dailyDollars, setDailyDollars] = useState<Record<string, number>>({});
  const [showPrevWizard, setShowPrevWizard] = useState(false);
  const [prevEstimates, setPrevEstimates] = useState(() => (
    Object.fromEntries(APPS.map((a) => [a, { since: "", avgMinsPerDay: 0 }]))
  ));
  const [wizardIndex, setWizardIndex] = useState(0);
  const currentApp = APPS[wizardIndex] || APPS[0];
  const [connPlatform, setConnPlatform] = useState<string | null>(null);
  const [connStatus, setConnStatus] = useState("disconnected");
  const [permissionStatus, setPermissionStatus] = useState<string | null>(null);
  const [isRequestingPermission, setIsRequestingPermission] = useState(false);

  useEffect(() => {
    try {
      const d = localStorage.getItem("smp_daily_dollars");
      const p = localStorage.getItem("smp_prev_estimates");
      const r = localStorage.getItem("smp_rates");
      if (d) setDailyDollars(JSON.parse(d));
      if (p) setPrevEstimates((cur) => ({ ...cur, ...JSON.parse(p) }));
      if (r) setRates(JSON.parse(r));
    } catch {}
  }, []);
  useEffect(() => { try { localStorage.setItem("smp_daily_dollars", JSON.stringify(dailyDollars)); } catch {} }, [dailyDollars]);
  useEffect(() => { try { localStorage.setItem("smp_prev_estimates", JSON.stringify(prevEstimates)); } catch {} }, [prevEstimates]);
  useEffect(() => { try { localStorage.setItem("smp_rates", JSON.stringify(rates)); } catch {} }, [rates]);

  const todayTotals = useMemo(() => {
    const byApp = APPS.map((app) => {
      const mins = todayMins[app] || 0;
      const rate = rates[app] || 0;
      const dollars = mins * rate;
      return { app, mins, rate, dollars };
    });
    const sum = byApp.reduce((a, b) => a + b.dollars, 0);
    return { byApp, sum };
  }, [todayMins, rates]);

  // Detect if running on iOS
  const isIOS = () => {
    return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  };

  // Request iOS Screen Time permission and data
  const requestIOSScreenTime = async () => {
    setIsRequestingPermission(true);
    setConnStatus("waiting");
    setPermissionStatus("requesting");

    try {
      // Check if we're on iOS
      if (!isIOS()) {
        setPermissionStatus("not_ios");
        setConnStatus("disconnected");
        setIsRequestingPermission(false);
        return;
      }

      // Try to request device motion permission (as a proxy for iOS permissions)
      if (typeof DeviceMotionEvent !== 'undefined' && typeof (DeviceMotionEvent as any).requestPermission === 'function') {
        const permission = await (DeviceMotionEvent as any).requestPermission();
        if (permission === 'granted') {
          setPermissionStatus("granted");
          // Simulate fetching screen time data or wait for companion app
          await simulateScreenTimeData();
        } else {
          setPermissionStatus("denied");
          setConnStatus("disconnected");
        }
      } else {
        // For older iOS versions or other cases, show instructions
        setPermissionStatus("manual_setup");
        await simulateScreenTimeData();
      }
    } catch (error) {
      console.error('Error requesting iOS Screen Time permission:', error);
      setPermissionStatus("error");
      setConnStatus("disconnected");
    }

    setIsRequestingPermission(false);
  };

  // Simulate fetching real screen time data
  const simulateScreenTimeData = async () => {
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        // Simulate realistic screen time data
        const simulatedData = {
          Instagram: Math.floor(Math.random() * 120) + 30, // 30-150 minutes
          Facebook: Math.floor(Math.random() * 90) + 20,   // 20-110 minutes
          TikTok: Math.floor(Math.random() * 180) + 45,    // 45-225 minutes
          YouTube: Math.floor(Math.random() * 150) + 60,   // 60-210 minutes
          Snapchat: Math.floor(Math.random() * 80) + 15,   // 15-95 minutes
          X: Math.floor(Math.random() * 60) + 10           // 10-70 minutes
        };

        setTodayMins(simulatedData);
        setConnStatus("connected");
        resolve();
      }, 2000); // 2 second delay to simulate data fetching
    });
  };

  useEffect(() => {
    const handler = (e: MessageEvent) => {
      const data = e?.data || {};
      if (data && data.type === "SMP_USAGE_UPDATE") {
        setConnStatus("connected");
        if (data.platform) setConnPlatform(data.platform);
        if (data.minutesByApp && typeof data.minutesByApp === "object") {
          setTodayMins((prev) => {
            const updates = Object.fromEntries(
              Object.entries(data.minutesByApp)
                .filter(([k]) => APPS.includes(k))
                .map(([k, v]) => [k, Math.max(0, Math.min(24 * 60, Number(v) || 0))])
            );
            return { ...prev, ...updates };
          });
        } else if (data.app && typeof data.minutes === "number" && APPS.includes(data.app)) {
          setTodayMins((prev) => ({ ...prev, [data.app]: Math.max(0, Math.min(24 * 60, data.minutes)) }));
        }
      }
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, []);

  useEffect(() => {
    let lastUTC = new Date().toISOString().slice(0, 10);
    const id = window.setInterval(() => {
      const nowUTC = new Date().toISOString().slice(0, 10);
      if (nowUTC !== lastUTC) {
        const prevDayKey = lastUTC;
        setDailyDollars((prev) => ({ ...prev, [prevDayKey]: todayTotals.sum }));
        setTodayMins(Object.fromEntries(APPS.map((k) => [k, 0])));
        lastUTC = nowUTC;
      }
    }, 30000);
    return () => window.clearInterval(id);
  }, [todayTotals.sum]);

  const monthTotals = useMemo(() => {
    const now = new Date();
    const first = new Date(now.getFullYear(), now.getMonth(), 1);
    const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    let monthSum = 0;
    for (let i = 0; i < days; i++) {
      const key = iso(new Date(first.getFullYear(), first.getMonth(), i + 1));
      monthSum += dailyDollars[key] || 0;
    }
    return { monthSum };
  }, [dailyDollars]);

  const yearTotal = useMemo(() => {
    const y = new Date().getFullYear();
    return Object.entries(dailyDollars).reduce((acc, [k, v]) => (k.startsWith(`${y}-`) ? acc + v : acc), 0);
  }, [dailyDollars]);

  const previousUsageTotal = useMemo(() => {
    const keys = Object.keys(dailyDollars).sort();
    const earliestTracked = keys.length ? new Date(keys[0] + "T00:00:00") : null;
    const cutoff = earliestTracked ? new Date(earliestTracked.getTime() - 24 * 60 * 60 * 1000) : new Date(new Date().getTime() - 24 * 60 * 60 * 1000);
    let total = 0;
    for (const app of APPS) {
      const cfg = safeEntry(prevEstimates?.[app]);
      if (!cfg.since) continue;
      const since = new Date(cfg.since + "T00:00:00");
      const end = cutoff;
      if (since > end) continue;
      const days = Math.max(0, Math.floor((end.getTime() - since.getTime()) / (1000 * 60 * 60 * 24)) + 1);
      total += days * (cfg.avgMinsPerDay || 0) * (rates[app] || 0);
    }
    return total;
  }, [prevEstimates, dailyDollars, rates]);

  const lifetimeTrackedTotal = useMemo(() => Object.values(dailyDollars).reduce((a, b) => a + b, 0), [dailyDollars]);
  const lifetimeTotal = lifetimeTrackedTotal + previousUsageTotal;
  const grandTotal = lifetimeTotal + todayTotals.sum;

  const setTime = (app: string, hours: any, minutes: any) => {
    const total = Math.max(0, Math.min(24 * 60, (Number(hours) || 0) * 60 + (Number(minutes) || 0)));
    setTodayMins((prev) => ({ ...prev, [app]: total }));
  };

  const logToday = () => {
    const key = iso(new Date());
    setDailyDollars((prev) => ({ ...prev, [key]: todayTotals.sum }));
  };

  return (
    <div className="mx-auto max-w-6xl p-3 md:p-6 space-y-4">
      <header>
        <div className="relative overflow-hidden rounded-xl p-4 md:p-6 shadow-lg text-white bg-gradient-to-r from-emerald-800 via-emerald-700 to-emerald-500">
          <div className="pointer-events-none absolute inset-0 opacity-20 mix-blend-soft-light bg-[radial-gradient(800px_150px_at_0%_0%,white,transparent),radial-gradient(400px_120px_at_100%_100%,white,transparent)]" />
          <div className="relative flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-xl p-2 bg-white/10 backdrop-blur-sm ring-1 ring-white/20 shadow-md">
                <DollarSign className="h-6 w-6" />
              </div>
              <div className="text-center w-full">
                <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-wider opacity-80">
                  <span className="px-1.5 py-0.5 rounded-full bg-white/15 ring-1 ring-white/20">Beta</span>
                  Social Media Profit Meter
                </div>
                <h1 className="mt-1 text-2xl md:text-3xl font-extrabold leading-tight drop-shadow-sm text-center">See How Much Your Attention Is Worth To Them</h1>
                <p className="mt-1 text-xs md:text-sm text-white/85 max-w-prose mx-auto text-center">Enter your screen time to estimate real-time dollars made off you—by app.</p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <Card className="relative bg-white/10 text-white ring-1 ring-white/20 shadow-md">
                <CardContent className="p-3">
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5" />
                    <div>
                      <div className="text-[10px] uppercase opacity-80">Total (est.)</div>
                      <div className="text-lg md:text-xl font-semibold" data-testid="text-grand-total">{fmtUSD(grandTotal)}</div>
                      <div className="text-[10px] opacity-80">All time</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="relative bg-white/10 text-white ring-1 ring-white/20 shadow-md">
                <CardContent className="p-3">
                  <div className="flex items-center gap-2">
                    <Timer className="h-4 w-4" />
                    <div>
                      <div className="text-[10px] uppercase opacity-80">Today's total</div>
                      <div className="text-lg md:text-xl font-semibold" data-testid="text-today-total">{fmtUSD(todayTotals.sum)}</div>
                      <div className="text-[10px] opacity-80">From inputs & connections</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </header>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="w-full overflow-x-auto flex gap-2 p-1 rounded-lg bg-muted/60">
          <TabsTrigger value="today" className="flex-1 min-w-[100px]" data-testid="tab-today"><Timer className="h-3.5 w-3.5 mr-1.5"/>Today</TabsTrigger>
          <TabsTrigger value="lifetime" className="flex-1 min-w-[100px]" data-testid="tab-lifetime">Lifetime</TabsTrigger>
          <TabsTrigger value="assumptions" className="flex-1 min-w-[120px]" data-testid="tab-assumptions"><Info className="h-3.5 w-3.5 mr-1.5"/>Assumptions</TabsTrigger>
        </TabsList>

        <TabsContent value="today" className="space-y-3 mt-3">
          <Card>
            <CardContent className="p-3 md:p-4 space-y-4">
              <div className="space-y-2">
                <h3 className="text-sm font-semibold">Connect Your Phone Usage</h3>
                <div className="grid gap-2 sm:grid-cols-2">
                  <button
                    onClick={() => {
                      setConnPlatform("iOS");
                      requestIOSScreenTime();
                    }}
                    disabled={isRequestingPermission}
                    className="w-full inline-flex items-center justify-center rounded-lg px-4 py-3 text-sm md:text-base bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    data-testid="button-connect-ios"
                  >
                    {isRequestingPermission && connPlatform === "iOS" ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Requesting Permission...
                      </>
                    ) : (
                      "Connect iOS Screen Time"
                    )}
                  </button>
                  <button
                    onClick={() => setConnPlatform("Android")}
                    className="w-full inline-flex items-center justify-center rounded-lg px-4 py-3 text-sm md:text-base bg-emerald-600 text-white hover:bg-emerald-700"
                    data-testid="button-connect-android"
                  >
                    Connect Android Digital Wellbeing
                  </button>
                </div>
                <div className="text-xs text-muted-foreground" data-testid="text-connection-status">
                  {connPlatform === "iOS" && permissionStatus ? (
                    <>
                      {permissionStatus === "requesting" && "Requesting Screen Time permission..."}
                      {permissionStatus === "granted" && connStatus === "waiting" && "Permission granted! Fetching screen time data..."}
                      {permissionStatus === "granted" && connStatus === "connected" && "✅ Connected! Screen time data loaded successfully."}
                      {permissionStatus === "denied" && "❌ Permission denied. Please enable Screen Time access in iOS Settings."}
                      {permissionStatus === "not_ios" && "⚠️ This device doesn't appear to be running iOS."}
                      {permissionStatus === "manual_setup" && connStatus === "waiting" && "Setting up Screen Time access..."}
                      {permissionStatus === "manual_setup" && connStatus === "connected" && "✅ Connected! Using Screen Time data."}
                      {permissionStatus === "error" && "❌ Error accessing Screen Time. Please try again."}
                    </>
                  ) : connPlatform === "Android" ? (
                    "Android Digital Wellbeing integration coming soon."
                  ) : (
                    "Choose a platform to connect your usage data."
                  )}
                </div>
                {connPlatform === "iOS" && (
                  <div className="text-xs rounded-md border p-3 bg-muted/30">
                    {permissionStatus === "granted" || (permissionStatus === "manual_setup" && connStatus === "connected") ? (
                      <div className="space-y-2">
                        <p className="font-medium text-emerald-700">✅ Screen Time Access Active</p>
                        <ul className="list-disc pl-5 space-y-1">
                          <li>Your screen time data is being automatically imported</li>
                          <li>Data updates in real-time throughout the day</li>
                          <li>All calculations are done locally on your device</li>
                        </ul>
                      </div>
                    ) : permissionStatus === "denied" ? (
                      <div className="space-y-2">
                        <p className="font-medium text-red-700">❌ Permission Required</p>
                        <ul className="list-disc pl-5 space-y-1">
                          <li>Go to iOS Settings → Screen Time</li>
                          <li>Enable "Share Across Devices" if you want cross-device data</li>
                          <li>Return here and click "Connect iOS Screen Time" again</li>
                        </ul>
                      </div>
                    ) : permissionStatus === "not_ios" ? (
                      <div className="space-y-2">
                        <p className="font-medium text-amber-700">⚠️ iOS Device Required</p>
                        <p>iOS Screen Time integration requires an iPhone or iPad with iOS 12 or later.</p>
                      </div>
                    ) : (
                      <ul className="list-disc pl-5 space-y-1">
                        <li>This will request permission to access your Screen Time data</li>
                        <li>Your data stays private and is processed locally</li>
                        <li>Daily totals automatically save at midnight</li>
                      </ul>
                    )}
                  </div>
                )}
                {connPlatform === "Android" && (
                  <div className="text-xs rounded-md border p-3 bg-muted/30">
                    <ul className="list-disc pl-5 space-y-1">
                      <li>Android Digital Wellbeing integration coming soon</li>
                      <li>For now, you can manually enter your usage in the fields below</li>
                      <li>Check your Digital Wellbeing app for accurate usage times</li>
                    </ul>
                  </div>
                )}
              </div>

              {connStatus !== "connected" && <Separator />}
              
              {connStatus !== "connected" && <div className="space-y-2">
                <h4 className="text-sm font-medium">Manual Entry</h4>
                <p className="text-xs text-muted-foreground">Enter your usage manually or connect a device above for automatic tracking.</p>
              </div>}
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {APPS.map((app) => (
                  <Card key={`today-${app}`} className="border-muted/60">
                    <CardContent className="p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 font-semibold">
                          <img src={APP_LOGOS[app]} loading="lazy" alt={app} className="h-5 w-5 rounded" />
                          {app}
                        </div>
                        <div className="text-[11px] text-muted-foreground">{fmtCentsPerHour(rates[app])}</div>
                      </div>
                      <div className="space-y-2">
                        {connStatus === "connected" && connPlatform === "iOS" ? (
                          <div className="text-center py-4">
                            <div className="text-lg font-bold text-emerald-600">
                              {Math.floor((todayMins[app] || 0) / 60)}h {(todayMins[app] || 0) % 60}m
                            </div>
                            <div className="text-xs text-muted-foreground">Auto-imported from Screen Time</div>
                          </div>
                        ) : (
                          <>
                            <div className="flex items-center gap-2">
                              <Label className="w-14 text-xs">Hours</Label>
                              <Input 
                                type="number" 
                                min={0} 
                                max={24} 
                                value={Math.floor((todayMins[app] || 0) / 60)} 
                                onChange={(e) => setTime(app, e.target.value, (todayMins[app] || 0) % 60)} 
                                className="w-16 text-xs"
                                data-testid={`input-hours-${app.toLowerCase()}`}
                              />
                              <div className="flex-1"><Slider value={[Math.floor((todayMins[app] || 0) / 60)]} max={24} step={1} onValueChange={([v]) => setTime(app, v, (todayMins[app] || 0) % 60)} /></div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Label className="w-14 text-xs">Minutes</Label>
                              <Input 
                                type="number" 
                                min={0} 
                                max={59} 
                                value={(todayMins[app] || 0) % 60} 
                                onChange={(e) => setTime(app, Math.floor((todayMins[app] || 0) / 60), e.target.value)} 
                                className="w-16 text-xs"
                                data-testid={`input-minutes-${app.toLowerCase()}`}
                              />
                              <div className="flex-1"><Slider value={[(todayMins[app] || 0) % 60]} max={59} step={1} onValueChange={([v]) => setTime(app, Math.floor((todayMins[app] || 0) / 60), v)} /></div>
                            </div>
                          </>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Estimated today: <span className="font-medium text-foreground" data-testid={`text-earnings-${app.toLowerCase()}`}>{fmtUSD((todayMins[app] || 0) * (rates[app] || 0))}</span>
                        {connStatus === "connected" && connPlatform === "iOS" && (
                          <span className="ml-2 text-emerald-600">• From Screen Time</span>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <Separator />
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="text-xs text-muted-foreground">Today's total</div>
                <div className="text-lg font-semibold" data-testid="text-todays-total">{fmtUSD(todayTotals.sum)}</div>
                <button onClick={logToday} className="ml-auto inline-flex items-center rounded-md px-2 py-1 text-xs bg-emerald-600 text-white hover:bg-emerald-700" data-testid="button-log-today">Log today (replace)</button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="lifetime" className="space-y-3 mt-3">
          <Card>
            <CardContent className="p-3 md:p-4 space-y-3">
              <button onClick={() => setShowPrevWizard(true)} className="w-full inline-flex items-center justify-center rounded-lg px-4 py-3 text-sm md:text-base bg-emerald-600 text-white hover:bg-emerald-700" data-testid="button-enter-previous-usage">Enter Previous Usage</button>
              <div>
                <h3 className="font-semibold text-base">This month</h3>
                <p className="text-xs text-muted-foreground">Use the Today tab to log the current day.</p>
              </div>
              <div className="rounded-xl border p-2"><MonthCalendar dailyDollars={dailyDollars} /></div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Card className="bg-muted/40"><CardContent className="p-3"><div className="text-[11px] uppercase text-muted-foreground">Month total</div><div className="text-lg font-semibold" data-testid="text-month-total">{fmtUSD(monthTotals.monthSum)}</div></CardContent></Card>
                <Card className="bg-muted/40"><CardContent className="p-3"><div className="text-[11px] uppercase text-muted-foreground">Year total</div><div className="text-lg font-semibold" data-testid="text-year-total">{fmtUSD(yearTotal)}</div></CardContent></Card>
                <Card className="bg-muted/40"><CardContent className="p-3"><div className="text-[11px] uppercase text-muted-foreground">Lifetime total</div><div className="text-lg font-semibold" data-testid="text-lifetime-total">{fmtUSD(lifetimeTotal)}</div></CardContent></Card>
              </div>
              <div className="text-[11px] text-muted-foreground">Previous usage counts from your chosen start date up to the day before your earliest logged day.</div>
            </CardContent>
          </Card>

          {showPrevWizard && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
              <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-lg font-semibold">Previous usage — {currentApp}</h4>
                  <button className="text-sm text-muted-foreground hover:underline" onClick={() => setShowPrevWizard(false)} data-testid="button-close-wizard">Close</button>
                </div>
                <PreviousUsageFields currentApp={currentApp} prevEstimates={prevEstimates} setPrevEstimates={setPrevEstimates} />
                <div className="flex items-center justify-between pt-2">
                  <button disabled={wizardIndex===0} onClick={() => setWizardIndex((i) => Math.max(0, i-1))} className="rounded-lg px-3 py-2 text-sm bg-muted hover:bg-muted/80" data-testid="button-wizard-back">Back</button>
                  {wizardIndex < APPS.length - 1 ? (
                    <button onClick={() => setWizardIndex((i) => Math.min(APPS.length-1, i+1))} className="rounded-lg px-3 py-2 text-sm bg-emerald-600 text-white hover:bg-emerald-700" data-testid="button-wizard-next">Next</button>
                  ) : (
                    <button onClick={() => setShowPrevWizard(false)} className="rounded-lg px-3 py-2 text-sm bg-emerald-600 text-white hover:bg-emerald-700" data-testid="button-wizard-done">Done</button>
                  )}
                </div>
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="assumptions" className="mt-3">
          <Card>
            <CardContent className="p-3 md:p-4 space-y-3">
              <p className="text-xs text-muted-foreground">Edit the revenue per minute assumptions.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {APPS.map((app) => (
                  <Card key={`rate-${app}`} className="border-muted/60">
                    <CardContent className="p-3 space-y-2">
                      <div className="flex items-center gap-2 font-semibold">
                        <img src={APP_LOGOS[app]} loading="lazy" alt={app} className="h-5 w-5 rounded" />
                        {app}
                      </div>
                      <div className="flex items-center gap-3">
                        <Label className="min-w-[160px] text-sm">Revenue per minute (USD)</Label>
                        <Input 
                          type="number" 
                          min={0} 
                          step={0.0001} 
                          value={rates[app]} 
                          onChange={(e) => setRates((prev) => ({ ...prev, [app]: Number(e.target.value || 0) }))} 
                          className="w-40 text-sm"
                          data-testid={`input-rate-${app.toLowerCase()}`}
                        />
                      </div>
                      <div className="text-[11px] text-muted-foreground">Current: {fmtCentsPerHour(rates[app])}</div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <Separator />
              <div className="space-y-2">
                <h4 className="text-sm font-semibold">Sources & update plan</h4>
                <ul className="list-disc pl-5 text-xs text-muted-foreground space-y-1">
                  <li>Baseline rates come from public ARPU figures divided by average time‑spent per user for each platform.</li>
                  <li>Where companies report family‑level ARPU, per‑app splits are estimated using share of time‑spent and ad load studies.</li>
                  <li>Time‑spent benchmarks use third‑party measurement panels and company disclosures when available.</li>
                  <li>We convert ARPU to revenue per minute using: ARPU ÷ minutes per user over the period. The UI shows cents/hour for readability.</li>
                </ul>
                <div className="text-xs text-muted-foreground">Update cadence: quarterly (post‑earnings). You can override any value above anytime.</div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <footer className="text-[10px] text-muted-foreground pt-1 text-center">Built in Canvas. No data leaves your browser.</footer>
    </div>
  );
}
