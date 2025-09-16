import React, { useMemo, useState } from "react";

// Meta Ad Name Generator — Single-file React app
// • No backend needed. Pure client-side.
// • Tailwind for styling (auto-enabled in Canvas).
// • Exports CSV + Copy buttons.
// • Two modes: Quick Form and Q&A Wizard.
// • Generates Campaign, Ad Set, and Ad names using a clean, consistent schema.

export default function AdNameGeneratorApp() {
  const [mode, setMode] = useState("form"); // 'form' | 'wizard'
  const [delimiter, setDelimiter] = useState(" | ");
  const [platform, setPlatform] = useState("Meta"); // for future expansion
  const [brand, setBrand] = useState("");
  const [offer, setOffer] = useState("");
  const [objective, setObjective] = useState("Conversion");
  const [funnel, setFunnel] = useState("BOF"); // TOF/MOF/BOF
  const [audience, setAudience] = useState("Broad");
  const [geo, setGeo] = useState("MA");
  const [placement, setPlacement] = useState("IG+FB Feed");
  const [lang, setLang] = useState("EN");
  const [monthTag, setMonthTag] = useState(defaultMonthTag()); // YYYY-MM
  const [version, setVersion] = useState("V1");
  const [creativeType, setCreativeType] = useState("UGC Video");
  const [angle, setAngle] = useState("Problem-Solution");
  const [format, setFormat] = useState("15s");
  const [abTag, setAbTag] = useState("A");
  const [countAds, setCountAds] = useState(1);

  // Wizard state
  const [step, setStep] = useState(0);

  // Helpers
  function defaultMonthTag() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  }

  const tokens = useMemo(() => ({
    objective,
    offer: cleanToken(offer),
    brand: cleanToken(brand),
    audience: cleanToken(audience),
    placement: cleanToken(placement),
    geo: cleanToken(geo),
    monthTag: cleanToken(monthTag),
    version: cleanToken(version),
    funnel,
    creativeType: cleanToken(creativeType),
    angle: cleanToken(angle),
    format: cleanToken(format),
    abTag: cleanToken(abTag),
    platform,
    lang,
    delimiter,
  }), [objective, offer, brand, audience, placement, geo, monthTag, version, funnel, creativeType, angle, format, abTag, platform, lang, delimiter]);

  const nameSets = useMemo(() => buildNames(tokens, countAds), [tokens, countAds]);

  function resetAll() {
    setMode("form");
    setDelimiter(" | ");
    setPlatform("Meta");
    setBrand("");
    setOffer("");
    setObjective("Conversion");
    setFunnel("BOF");
    setAudience("Broad");
    setGeo("MA");
    setPlacement("IG+FB Feed");
    setLang("EN");
    setMonthTag(defaultMonthTag());
    setVersion("V1");
    setCreativeType("UGC Video");
    setAngle("Problem-Solution");
    setFormat("15s");
    setAbTag("A");
    setCountAds(1);
    setStep(0);
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur border-b">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-xl sm:text-2xl font-semibold">Ad Name Generator</h1>
          <div className="flex items-center gap-2">
            <ModeToggle mode={mode} setMode={setMode} />
            <button onClick={resetAll} className="px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200">Reset</button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 grid lg:grid-cols-2 gap-6">
        <section className="space-y-4">
          {mode === "form" ? (
            <QuickForm {...{ delimiter, setDelimiter, platform, setPlatform, brand, setBrand, offer, setOffer, objective, setObjective, funnel, setFunnel, audience, setAudience, geo, setGeo, placement, setPlacement, lang, setLang, monthTag, setMonthTag, version, setVersion, creativeType, setCreativeType, angle, setAngle, format, setFormat, abTag, setAbTag, countAds, setCountAds }} />
          ) : (
            <Wizard step={step} setStep={setStep} {...{ delimiter, setDelimiter, platform, setPlatform, brand, setBrand, offer, setOffer, objective, setObjective, funnel, setFunnel, audience, setAudience, geo, setGeo, placement, setPlacement, lang, setLang, monthTag, setMonthTag, version, setVersion, creativeType, setCreativeType, angle, setAngle, format, setFormat, abTag, setAbTag, countAds, setCountAds }} />
          )}
        </section>

        <section className="space-y-4">
          <OutputPanel nameSets={nameSets} tokens={tokens} />
        </section>
      </main>

      <footer className="max-w-6xl mx-auto px-4 pb-10 pt-4 text-sm text-gray-500">
        <p>
          Schema defaults:&nbsp;
          <code className="bg-gray-100 px-1 rounded">Campaign: [Objective]{tokens.delimiter}[Offer/Product]{tokens.delimiter}[Audience]{tokens.delimiter}[Geo/Placement]{tokens.delimiter}[Month] [Version]</code>
          &nbsp; • &nbsp;
          <code className="bg-gray-100 px-1 rounded">Ad Set: [Audience]{tokens.delimiter}[Geo/Placement]{tokens.delimiter}[Funnel]{tokens.delimiter}[A/B]</code>
          &nbsp; • &nbsp;
          <code className="bg-gray-100 px-1 rounded">Ad: [Creative]{tokens.delimiter}[Angle]{tokens.delimiter}[Format]{tokens.delimiter}[V]</code>
        </p>
      </footer>
    </div>
  );
}

function ModeToggle({ mode, setMode }) {
  return (
    <div className="inline-flex rounded-2xl border bg-white shadow-sm overflow-hidden">
      <button className={`px-3 py-1.5 text-sm ${mode === 'form' ? 'bg-gray-900 text-white' : ''}`} onClick={() => setMode('form')}>Quick Form</button>
      <button className={`px-3 py-1.5 text-sm ${mode === 'wizard' ? 'bg-gray-900 text-white' : ''}`} onClick={() => setMode('wizard')}>Q&A Wizard</button>
    </div>
  );
}

function Field({ label, children, hint }) {
  return (
    <div className="space-y-1">
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      {children}
      {hint && <p className="text-xs text-gray-500">{hint}</p>}
    </div>
  );
}

function Input(props) {
  return <input {...props} className={`w-full rounded-xl border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${props.className ?? ''}`} />
}

function Select({ value, onChange, options, className }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)} className={`w-full rounded-xl border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${className ?? ''}`}>
      {options.map(opt => (
        <option key={opt} value={opt}>{opt}</option>
      ))}
    </select>
  );
}

function Row({ children }) {
  return <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">{children}</div>;
}

function QuickForm(props) {
  const {
    delimiter, setDelimiter, platform, setPlatform, brand, setBrand, offer, setOffer, objective, setObjective, funnel, setFunnel,
    audience, setAudience, geo, setGeo, placement, setPlacement, lang, setLang, monthTag, setMonthTag, version, setVersion,
    creativeType, setCreativeType, angle, setAngle, format, setFormat, abTag, setAbTag, countAds, setCountAds
  } = props;

  return (
    <div className="bg-white rounded-3xl shadow-sm border p-4 sm:p-6 space-y-4">
      <h2 className="text-lg font-semibold">Quick Form</h2>
      <Row>
        <Field label="Platform"><Select value={platform} onChange={setPlatform} options={["Meta", "TikTok", "Google", "Snap"]} /></Field>
        <Field label="Delimiter"><Input value={delimiter} onChange={e => setDelimiter(e.target.value)} placeholder=" | " /></Field>
      </Row>
      <Row>
        <Field label="Brand"><Input value={brand} onChange={e => setBrand(e.target.value)} placeholder="Inaturel / Vibris / BrandX" /></Field>
        <Field label="Offer / Product"><Input value={offer} onChange={e => setOffer(e.target.value)} placeholder="Stick Solaire SPF50 / Hajj Kit / Anti‑Parasite" /></Field>
      </Row>
      <Row>
        <Field label="Objective"><Select value={objective} onChange={setObjective} options={["Awareness", "Traffic", "Engagement", "Leads", "Conversion", "Sales", "App Installs"]} /></Field>
        <Field label="Funnel Stage"><Select value={funnel} onChange={setFunnel} options={["TOF", "MOF", "BOF"]} /></Field>
      </Row>
      <Row>
        <Field label="Audience"><Input value={audience} onChange={e => setAudience(e.target.value)} placeholder="Broad / LAL 1% / RT 30D / Women 25‑45" /></Field>
        <Field label="Geo"><Input value={geo} onChange={e => setGeo(e.target.value)} placeholder="MA / MENA / FR‑IDF" /></Field>
      </Row>
      <Row>
        <Field label="Placement"><Input value={placement} onChange={e => setPlacement(e.target.value)} placeholder="IG+FB Feed / Reels / Stories" /></Field>
        <Field label="Language"><Select value={lang} onChange={setLang} options={["EN", "FR", "AR"]} /></Field>
      </Row>
      <Row>
        <Field label="Month Tag (YYYY-MM)"><Input value={monthTag} onChange={e => setMonthTag(e.target.value)} placeholder="2025-09" /></Field>
        <Field label="Version"><Input value={version} onChange={e => setVersion(e.target.value)} placeholder="V1 / V2" /></Field>
      </Row>
      <Row>
        <Field label="Creative Type"><Input value={creativeType} onChange={e => setCreativeType(e.target.value)} placeholder="UGC Video / Static / Carousel" /></Field>
        <Field label="Angle / Hook"><Input value={angle} onChange={e => setAngle(e.target.value)} placeholder="Problem‑Solution / Social Proof / Scarcity" /></Field>
      </Row>
      <Row>
        <Field label="Format"><Input value={format} onChange={e => setFormat(e.target.value)} placeholder="15s / 1080x1350 / 9:16" /></Field>
        <Field label="A/B Tag"><Input value={abTag} onChange={e => setAbTag(e.target.value)} placeholder="A / B / C" /></Field>
      </Row>
      <Row>
        <Field label="# of Ads to Generate" hint="Duplicates ad line with incremental suffixes">
          <Input type="number" min={1} max={20} value={countAds} onChange={e => setCountAds(Number(e.target.value || 1))} />
        </Field>
      </Row>
    </div>
  );
}

function Wizard(props) {
  const { step, setStep } = props;
  const steps = [
    { key: "brand", label: "What brand is this for?", component: (
      <Field label="Brand"><Input value={props.brand} onChange={e => props.setBrand(e.target.value)} placeholder="e.g., Inaturel" /></Field>
    )},
    { key: "offer", label: "What are you promoting?", component: (
      <Field label="Offer / Product"><Input value={props.offer} onChange={e => props.setOffer(e.target.value)} placeholder="e.g., Stick Solaire SPF50" /></Field>
    )},
    { key: "objective", label: "What is the campaign objective?", component: (
      <Field label="Objective"><Select value={props.objective} onChange={props.setObjective} options={["Awareness", "Traffic", "Engagement", "Leads", "Conversion", "Sales", "App Installs"]} /></Field>
    )},
    { key: "funnel", label: "Funnel stage?", component: (
      <Field label="Funnel"><Select value={props.funnel} onChange={props.setFunnel} options={["TOF", "MOF", "BOF"]} /></Field>
    )},
    { key: "audience", label: "Who is the audience?", component: (
      <Field label="Audience"><Input value={props.audience} onChange={e => props.setAudience(e.target.value)} placeholder="Broad / LAL 1% / RT 30D" /></Field>
    )},
    { key: "geo", label: "Where will it run?", component: (
      <Field label="Geo"><Input value={props.geo} onChange={e => props.setGeo(e.target.value)} placeholder="MA / MENA / FR‑IDF" /></Field>
    )},
    { key: "placement", label: "Preferred placements?", component: (
      <Field label="Placement"><Input value={props.placement} onChange={e => props.setPlacement(e.target.value)} placeholder="IG+FB Feed / Reels / Stories" /></Field>
    )},
    { key: "tags", label: "Tags (language, month, version)", component: (
      <Row>
        <Field label="Language"><Select value={props.lang} onChange={props.setLang} options={["EN", "FR", "AR"]} /></Field>
        <Field label="Month (YYYY-MM)"><Input value={props.monthTag} onChange={e => props.setMonthTag(e.target.value)} placeholder="2025-09" /></Field>
        <Field label="Version"><Input value={props.version} onChange={e => props.setVersion(e.target.value)} placeholder="V1 / V2" /></Field>
      </Row>
    )},
    { key: "creative", label: "Creative details", component: (
      <Row>
        <Field label="Creative Type"><Input value={props.creativeType} onChange={e => props.setCreativeType(e.target.value)} placeholder="UGC Video / Static / Carousel" /></Field>
        <Field label="Angle / Hook"><Input value={props.angle} onChange={e => props.setAngle(e.target.value)} placeholder="Problem‑Solution / Social Proof / Scarcity" /></Field>
        <Field label="Format"><Input value={props.format} onChange={e => props.setFormat(e.target.value)} placeholder="15s / 1080x1350 / 9:16" /></Field>
      </Row>
    )},
    { key: "controls", label: "Controls", component: (
      <Row>
        <Field label="Delimiter"><Input value={props.delimiter} onChange={e => props.setDelimiter(e.target.value)} placeholder=" | " /></Field>
        <Field label="A/B Tag"><Input value={props.abTag} onChange={e => props.setAbTag(e.target.value)} placeholder="A / B / C" /></Field>
        <Field label="# of Ads"><Input type="number" min={1} max={20} value={props.countAds} onChange={e => props.setCountAds(Number(e.target.value || 1))} /></Field>
      </Row>
    )},
  ];

  return (
    <div className="bg-white rounded-3xl shadow-sm border p-4 sm:p-6 space-y-4">
      <h2 className="text-lg font-semibold">Q&A Wizard</h2>
      <div className="flex items-center justify-between">
        <p className="text-gray-600">Step {step + 1} of {steps.length}: <span className="font-medium">{steps[step].label}</span></p>
        <div className="flex items-center gap-2">
          <button disabled={step === 0} onClick={() => setStep(s => Math.max(0, s - 1))} className="px-3 py-1.5 rounded-xl bg-gray-100 disabled:opacity-40">Back</button>
          <button disabled={step === steps.length - 1} onClick={() => setStep(s => Math.min(steps.length - 1, s + 1))} className="px-3 py-1.5 rounded-xl bg-gray-900 text-white disabled:opacity-40">Next</button>
        </div>
      </div>
      <div className="pt-2">{steps[step].component}</div>
    </div>
  );
}

function OutputPanel({ nameSets, tokens }) {
  const [copied, setCopied] = useState(false);

  function copyAll() {
    const text = nameSets.map(row => `${row.Type}: ${row.Name}`).join("\n");
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }

  function downloadCSV() {
    const header = ["Type","Name"].join(",");
    const rows = nameSets.map(r => [r.Type, r.Name].map(csvEscape).join(",")).join("\n");
    const csv = header + "\n" + rows;
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ad_names_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="bg-white rounded-3xl shadow-sm border p-4 sm:p-6 space-y-4">
      <div className="flex items-start justify-between gap-4">
        <h2 className="text-lg font-semibold">Generated Names</h2>
        <div className="flex gap-2">
          <button onClick={copyAll} className="px-3 py-1.5 rounded-xl bg-gray-900 text-white">{copied ? "Copied!" : "Copy All"}</button>
          <button onClick={downloadCSV} className="px-3 py-1.5 rounded-xl bg-gray-100">Download CSV</button>
        </div>
      </div>

      <div className="space-y-3">
        {nameSets.map((row, i) => (
          <div key={i} className="p-3 rounded-2xl border bg-gray-50">
            <div className="text-xs font-medium text-gray-500">{row.Type}</div>
            <div className="font-mono break-all">{row.Name}</div>
          </div>
        ))}
      </div>

      <PatternHelp tokens={tokens} />
    </div>
  );
}

function PatternHelp({ tokens }) {
  return (
    <details className="rounded-2xl border p-4 bg-white/60 mt-2">
      <summary className="cursor-pointer font-medium">How names are built (click to expand)</summary>
      <div className="mt-3 space-y-2 text-sm text-gray-700">
        <p><strong>Campaign</strong> = [Objective]{tokens.delimiter}[Offer/Product]{tokens.delimiter}[Audience]{tokens.delimiter}[Geo/Placement]{tokens.delimiter}[Month] [Version]</p>
        <p><strong>Ad Set</strong> = [Audience]{tokens.delimiter}[Geo/Placement]{tokens.delimiter}[Funnel]{tokens.delimiter}[A/B]</p>
        <p><strong>Ad</strong> = [Creative]{tokens.delimiter}[Angle]{tokens.delimiter}[Format]{tokens.delimiter}[Version]</p>
        <p className="text-gray-600">All tokens are cleaned (spaces trimmed, consecutive spaces collapsed). Customize the delimiter above.</p>
      </div>
    </details>
  );
}

// ---------------- Logic ----------------
function buildNames(t, countAds) {
  const parts = (arr) => arr.filter(Boolean).map(cleanToken);
  const join = (arr) => parts(arr).join(t.delimiter);

  const campaign = join([
    t.objective,
    t.offer || t.brand,
    t.audience,
    `${t.geo}${t.placement ? ` ${separatorDash()} ${t.placement}` : ""}`,
    `${t.monthTag} ${t.version}`,
  ]);

  const adset = join([
    t.audience,
    `${t.geo}${t.placement ? ` ${separatorDash()} ${t.placement}` : ""}`,
    t.funnel,
    t.abTag,
  ]);

  const ads = Array.from({ length: countAds }, (_, i) => join([
    t.creativeType,
    t.angle,
    t.format,
    `${t.version}${countAds > 1 ? `-${i + 1}` : ""}`,
  ]));

  const rows = [
    { Type: "Campaign", Name: campaign },
    { Type: "Ad Set", Name: adset },
    ...ads.map(a => ({ Type: "Ad", Name: a })),
  ];
  return rows;
}

function separatorDash() {
  return "-"; // easy to swap later if needed
}

function cleanToken(s) {
  if (!s) return "";
  return String(s)
    .replace(/\s+/g, " ")
    .replace(/[|]+/g, "|")
    .trim();
}

function csvEscape(s) {
  const str = String(s ?? "");
  if (str.includes(",") || str.includes("\"") || str.includes("\n")) {
    return '"' + str.replace(/\"/g, '""') + '"';
  }
  return str;
}
