(() => {
  function ve(e) {
    let t = e >>> 0,
      n = () => {
        t = (t + 1831565813) >>> 0;
        let a = t;
        return (
          (a = Math.imul(a ^ (a >>> 15), a | 1)),
          (a ^= a + Math.imul(a ^ (a >>> 7), a | 61)),
          ((a ^ (a >>> 14)) >>> 0) / 4294967296
        );
      };
    return {
      next: n,
      chance: (a) => n() < a,
      int: (a, i) => a + Math.floor(n() * (i - a + 1)),
      pick: (a) => a[Math.floor(n() * a.length)],
      weighted: (a) => {
        let i = a.reduce((s, [, r]) => s + r, 0),
          o = n() * i;
        for (let [s, r] of a) if ((o -= r) <= 0) return s;
        return a[a.length - 1][0];
      },
      lognormal: (a, i) => {
        let o = Math.max(1e-9, n()),
          s = n(),
          r = Math.sqrt(-2 * Math.log(o)) * Math.cos(2 * Math.PI * s);
        return a * Math.exp(i * r);
      },
    };
  }
  var oa = 864e5,
    X = (e) => (e ? new Date(e.slice(0, 10) + "T00:00:00Z") : null),
    q = (e) => e.toISOString().slice(0, 10),
    be = (e, t) => new Date(e.getTime() + t * oa);
  function Mt(e, t) {
    let n = 0,
      a = e;
    for (; a < t; ) {
      a = be(a, 1);
      let i = a.getUTCDay();
      i !== 0 && i !== 6 && n++;
    }
    return n;
  }
  var N = (e) => {
    let t = e < 0 ? "-" : "",
      n = Math.abs(e);
    return n >= 1e6
      ? `${t}$${(n / 1e6).toFixed(2)}M`
      : n >= 1e3
        ? `${t}$${Math.round(n / 1e3)}k`
        : `${t}$${Math.round(n)}`;
  };
  function J(e, t, n = {}) {
    let a = [...Array(e.years).keys()],
      i = n.accts || e.accts,
      o = n.fee || e.fee,
      s = n.avgBalance ?? e.avgBalance,
      r = i.map((h) => h * s),
      u = (h, T) => (T < h.length ? h[T] : 0),
      d = a.map((h) => {
        let T = h >= e.curve.litigationFromYear ? e.curve.litigation : [],
          he = h >= e.curve.postJudgmentFromYear ? e.curve.postJudgment : [],
          ge = 0,
          ye = 0;
        for (let U = 1; U <= h; U++) {
          let Q = h - U;
          Q < 5 &&
            ((ge += r[U] * u(e.curve.presuit, Q)),
            (ye += r[U] * (u(T, Q) + u(he, Q))));
        }
        let Se =
          (Array.isArray(n.collectMult)
            ? (n.collectMult[h] ?? 1)
            : (n.collectMult ?? 1)) * (e.collectMult ?? 1);
        return { pre: ge * Se, legal: ye * Se };
      }),
      m = d.map((h) => h.pre + h.legal),
      p = n.legalFeeShare ?? 1,
      g = a.map(
        (h) => (d[h].pre + d[h].legal * p) * o[h] + e.commercialRevenue[h],
      ),
      b = a.map((h) => e.loadedCostPerFte * Math.pow(1 + e.wageGrowth, h)),
      S = a.map((h) =>
        n.staffCostByYear ? n.staffCostByYear[h] : t[h] * b[h],
      ),
      C = a.map((h) =>
        h < e.techFixed.length
          ? e.techFixed[h]
          : Math.max(e.techFloor, e.techPctRevenue * g[h]),
      ),
      F = a.map((h) => ({
        staff: S[h],
        tech: C[h],
        overhead: e.overheadPctRevenue * g[h] + e.overheadBase,
        formation: h === 0 ? (n.formationCost ?? e.formationCost) : 0,
        mail: i[h] * e.mailPerAccount,
        peo: t[h] * e.peoPerFte,
        controller: e.controller[h],
        security: e.security[h],
        devContract: e.devContract[h],
        cloud: e.cloud[h],
        extra: (n.extraCost && n.extraCost[h]) || 0,
      })),
      L = F.map((h) => Object.values(h).reduce((T, he) => T + he, 0)),
      M = a.map((h) => g[h] - L[h]),
      v = [];
    a.reduce((h, T) => (v[T] = h + M[T]), 0);
    let I = a.find((h) => M[h] > 0) ?? null,
      R = a.find((h) => v[h] > 0) ?? null,
      k = Math.min(0, ...v);
    return {
      years: a,
      accts: i,
      face: r,
      coll: m,
      fee: o,
      rev: g,
      opex: L,
      oi: M,
      cum: v,
      lines: F,
      fte: t,
      firstProfitYear: I,
      paybackYear: R,
      lowPoint: k,
      fundingNeed: -k * (1 + e.fundingBuffer),
      y10Margin: g[a.length - 1] ? M[a.length - 1] / g[a.length - 1] : 0,
      placementsPerFte: a.map((h) => (t[h] ? i[h] / t[h] : 0)),
    };
  }
  var ra = (e) => Math.ceil(e * 4 - 1e-9) / 4;
  function sa(e, t, n, a, i) {
    let o = e.rates,
      s = e.phaseByYear[t],
      r = s >= 2,
      u = s >= 3,
      d = n,
      m =
        o.payInFullPresuit +
        o.bkAtPlacement +
        o.deceasedAtPlacement +
        o.timeBarredAtPlacement,
      p = r ? d * o.suitEligibleShare * (1 - m) : 0,
      g = p * o.served,
      b = g * o.answered,
      S = g - b,
      C = S + b * o.judgmentContested,
      F = u ? C * (o.garnishEarnings + o.garnishBank) : 0;
    return {
      placement: d,
      dispute:
        d * (o.disputeWritten + o.disputeOral + o.alreadyPaid) +
        (u ? C * o.disputePostJudgment : 0),
      fraud: d * o.fraud,
      acdv: d * o.acdv,
      suit: p,
      contested: b,
      default: S,
      judgment: u ? C : 0,
      exemption: F * o.exemptionClaim,
      satisfaction: u ? C * o.paidInFullPostJudgment : 0,
      "client-month": a * 12,
      "account-month": d * 2.5 * 12,
      "fte-month": i * 12,
    };
  }
  function la(e, t = {}) {
    let n = e.minimums;
    if (t.agency) {
      let a = new Set([
        ...e.agency.removeGroups,
        ...e.agency.minimums.map((i) => i.group),
      ]);
      n = [...n.filter((i) => !a.has(i.group)), ...e.agency.minimums];
    }
    return (t.ai && (n = [...n, ...e.ai.minimums]), n);
  }
  function It(e, t, n, a, i, o = {}) {
    let s = sa(e, t, n, a, i),
      r = Object.fromEntries(Object.keys(e.groups).map((m) => [m, 0])),
      u = 0,
      d = (m, p, g) => {
        o.agency && e.agency.remap[m] && (m = e.agency.remap[m]);
        let b = (p * g) / 60;
        if (e.groups[m].attorney) {
          r[m] += b;
          return;
        }
        let S = e.automation[t] ?? 1,
          C = S;
        if (o.ai) {
          let F = e.ai.humanShare[m] ?? 1;
          ((C = Math.min(S, 1 - (1 - F) * (e.ai.ramp[t] ?? 1))),
            (u += b * (S - C)));
        }
        r[m] += b * C;
      };
    for (let [m, p] of Object.entries(e.tasks)) {
      if (o.agency && e.agency.counselTasks.includes(m)) continue;
      let g = s[p.per] || 0;
      for (let [b, S] of Object.entries(p.mins)) d(b, g, S);
    }
    if (o.agency)
      for (let [m, p] of Object.entries(e.agency.forwardMins)) d(m, s.suit, p);
    return (
      o.ai && (r.QC += u * e.ai.reviewShare),
      { hours: r, volumes: s, agentHours: u }
    );
  }
  function Pe(e) {
    let t = [],
      n = (i) => {
        let o = Object.fromEntries(Object.keys(e.groups).map((s) => [s, 0]));
        for (let s of e.roster) {
          let r = e.rosterGroup[s.key];
          r && (o[r] += s.fte[i]);
        }
        return o;
      },
      a = n(2);
    for (let i = 0; i < e.finance.years; i++)
      if (i === 0)
        t.push({
          ...Object.fromEntries(Object.keys(e.groups).map((o) => [o, 0])),
          ...e.y0Plan,
        });
      else if (i <= 3) t.push(n(i - 1));
      else {
        let o = e.finance.fteV41[i] / e.finance.fteV41[3];
        t.push(
          Object.fromEntries(Object.entries(a).map(([s, r]) => [s, r * o])),
        );
      }
    return t;
  }
  function Y(e, t, n, a = {}) {
    let i = la(e, a),
      o = e.capacity.productiveHoursPerFteYear * e.capacity.targetUtilization,
      s = [];
    for (let r = 0; r < e.finance.years; r++) {
      let u = 10,
        d;
      for (let m = 0; m < 3; m++) {
        let { hours: p } = It(e, r, t[r], n[r], u, a);
        d = {};
        for (let g of Object.keys(e.groups)) {
          let b = i
            .filter((S) => S.group === g)
            .reduce((S, C) => Math.max(S, C.fte(r)), 0);
          ((d[g] = Math.max(b, t[r] > 0 || b > 0 ? ra(p[g] / o) : 0)),
            r === 0 && (d[g] = b));
        }
        u = Object.values(d).reduce((g, b) => g + b, 0);
      }
      s.push(d);
    }
    return s;
  }
  var $ = (e) =>
    Math.round(Object.values(e).reduce((t, n) => t + n, 0) * 100) / 100;
  function Nt(e, t, n, a, i, o = {}, s = {}) {
    let { hours: r } = It(e, t, n, a, $(i), s),
      u = { ...r };
    for (let m of Object.keys(e.groups)) {
      let p = m,
        g = 0;
      for (; !(i[p] > 0) && e.groups[p].parent && g++ < 6; )
        p = e.groups[p].parent;
      p !== m && ((u[p] += u[m]), (u[m] = 0));
    }
    i = Object.fromEntries(
      Object.entries(i).map(([m, p]) => [m, p * (o[m] ? 1.15 : 1)]),
    );
    let d = {};
    for (let m of Object.keys(e.groups)) {
      let p = i[m] * e.capacity.productiveHoursPerFteYear;
      d[m] = p > 0 ? u[m] / p : u[m] > 0 ? 1 / 0 : 0;
    }
    return { util: d, hours: u };
  }
  var Ce = (e) => ({
    ai: e.staffingMode === "ai",
    agency: e.structure === "agency",
  });
  function Ae(e, t, n) {
    return n.map(
      (a, i) =>
        (t.ai
          ? e.ai.platform[i] + e.ai.governance[i] + a * e.ai.costPerPlacement
          : 0) +
        (t.agency ? e.agency.license[i] + e.agency.counselOversight[i] : 0),
    );
  }
  var we = (e, t) =>
      t.agency
        ? {
            legalFeeShare: 1 - e.agency.counselShareOfFee,
            formationCost: e.agency.formationCost,
          }
        : {},
    ca = [
      {
        id: "law-v41",
        label: "Law firm, v4.1 staffing plan",
        structure: "lawfirm",
        staffingMode: "v41",
      },
      {
        id: "law-lean",
        label: "Law firm, workload-sized people",
        structure: "lawfirm",
        staffingMode: "lean",
      },
      {
        id: "law-ai",
        label: "Law firm, AI agents + small human team",
        structure: "lawfirm",
        staffingMode: "ai",
      },
      {
        id: "agency-lean",
        label: "Collection agency + outside counsel, people",
        structure: "agency",
        staffingMode: "lean",
      },
      {
        id: "agency-ai",
        label: "Collection agency + outside counsel, AI agents",
        structure: "agency",
        staffingMode: "ai",
      },
    ];
  function xe(
    e,
    t,
    { extra: n = 0, feePts: a = 0, accts: i, avgBalance: o } = {},
  ) {
    let s = Ce(t),
      r = (i || e.finance.accts).map((g, b) => (b >= 1 ? g + n : g)),
      u = e.finance.clients.map((g, b) => (b >= 1 && n ? g + 1 : g)),
      d = t.staffingMode === "v41" && !s.agency ? null : Y(e, r, u, s),
      m = d ? d.map($) : e.finance.fteV41,
      p = e.finance.fee.map((g, b) => (b ? g + a / 100 : g));
    return {
      fte: m,
      groups: d,
      fin: J(e.finance, m, {
        accts: r,
        fee: p,
        avgBalance: o,
        extraCost: Ae(e, s, r),
        ...we(e, s),
      }),
    };
  }
  function $e(e, t = {}) {
    let n = t.paybackTargetYear ?? 10,
      a = (t.founderCapital ?? 2e6) + (t.creditLine ?? 8e6),
      i = (o) =>
        o.paybackYear != null && o.paybackYear <= n && -o.lowPoint <= a;
    return ca.map((o) => {
      let { fte: s, fin: r } = xe(e, o),
        u = null,
        d = null;
      for (let p = 0; p <= 15; p++)
        if (i(xe(e, o, { feePts: p }).fin)) {
          u = p;
          break;
        }
      if (o.staffingMode !== "v41") {
        for (let p = 0; p <= 1e5; p += 5e3)
          if (i(xe(e, o, { extra: p }).fin)) {
            d = p;
            break;
          }
      }
      let m = null;
      for (let p = 2e3; p <= 15e3; p += 100)
        if (i(xe(e, o, { avgBalance: p }).fin)) {
          m = p;
          break;
        }
      return {
        feeOnly: u,
        extraOnly: d,
        balanceNeeded: m,
        id: o.id,
        label: o.label,
        fteY1: s[1],
        fteY10: s[10],
        peopleCostY10: r.lines[10].staff,
        revY10: r.rev[10],
        oiY10: r.oi[10],
        y10Cum: r.cum[10],
        lowPoint: r.lowPoint,
        firstProfitYear: r.firstProfitYear,
        paybackYear: r.paybackYear,
        fitsFunding: -r.lowPoint <= a,
        pass: i(r),
      };
    });
  }
  function Tt(e, t, n = 1.96) {
    if (!t) return [0, 1];
    let a = e / t,
      i = 1 + (n * n) / t,
      o = a + (n * n) / (2 * t),
      s = n * Math.sqrt((a * (1 - a)) / t + (n * n) / (4 * t * t));
    return [Math.max(0, (o - s) / i), Math.min(1, (o + s) / i)];
  }
  var da = (e) => e != null && e !== "" && e !== "No" && e !== "N";
  function ua(e) {
    let t = e.length,
      n = (m) => e.filter(m).length,
      i = e
        .filter((m) => m.Stage === "Pre-suit")
        .map((m) => m["Balance ($)"])
        .filter(Number.isFinite)
        .sort((m, p) => m - p),
      o = i.map(Math.log),
      s = o.reduce((m, p) => m + p, 0) / o.length,
      r = Math.sqrt(o.reduce((m, p) => m + (p - s) ** 2, 0) / (o.length - 1)),
      u = e.map((m) => m["Balance ($)"]).filter(Number.isFinite),
      d = (m) => {
        let p = n((g) => da(g[m]));
        return { k: p, n: t, rate: p / t, ci: Tt(p, t) };
      };
    return {
      n: t,
      balance: {
        n: i.length,
        mean: i.reduce((m, p) => m + p, 0) / i.length,
        median: i[Math.floor(i.length / 2)],
        sigma: r,
        allMean: u.reduce((m, p) => m + p, 0) / u.length,
      },
      debtBuyer: (() => {
        let m = n((p) => p["Client type"] === "Debt buyer");
        return { k: m, n: t, rate: m / t, ci: Tt(m, t) };
      })(),
      dispute: d("Dispute"),
      fraud: d("Fraud claim"),
      cease: d("Cease"),
      attyRep: d("Attorney rep"),
      bk: d("BK"),
      deceased: d("Deceased"),
      scra: d("SCRA"),
      timeBarred: d("Time-barred"),
      arbitration: d("Arbitration clause"),
    };
  }
  function Rt(e, t) {
    let n = ua(t),
      a = (r) => ({ value: r.rate, n: r.n, k: r.k, ci: r.ci }),
      i =
        "Designed test set: included on purpose, so this overstates a real book.",
      o = Pt(e.finance);
    return {
      rows: [
        {
          key: "finance.liquidation",
          mine: !0,
          label: "Lifetime collection rate",
          unit: "%",
          plan: o,
          source: "v4.1",
          note: `Share of placed balances collected over an account's life, before and after suit. v4.1's collection curves add up to ${(o * 100).toFixed(1)}%.`,
        },
        {
          key: "finance.feeAvg",
          mine: !0,
          label: "Average contingency fee (Year 3 on)",
          unit: "%",
          plan: xt(e.finance),
          source: "v4.1",
          note: "What clients pay you out of each dollar collected. v4.1 ramps from 22% in Year 1 to 29%; your number shifts every year by the same amount.",
        },
        {
          key: "finance.y10Accounts",
          mine: !0,
          label: "New accounts a year by Year 10",
          unit: "",
          plan: e.finance.accts[e.finance.accts.length - 1],
          source: "v4.1",
          note: "Scales every year's placements by the same factor.",
        },
        {
          key: "finance.avgBalance",
          mine: !0,
          label: "Average placed balance",
          unit: "$",
          plan: e.finance.avgBalance,
          source: "v4.1",
          note: "10-Year Plan input. The single most sensitive number in the model.",
          pilot: {
            value: Math.round(n.balance.mean),
            n: n.balance.n,
            text: `$${Math.round(n.balance.mean).toLocaleString()} mean of the ${n.balance.n} pre-suit files ($${Math.round(n.balance.allMean).toLocaleString()} across all 100)`,
          },
          adoptable: !0,
        },
        {
          key: "gen.balanceMedian",
          label: "Median balance of generated test cases",
          unit: "$",
          plan: 2400,
          source: "guess",
          note: "Set so the generated cases average about v4.1's $3,400.",
          pilot: {
            value: Math.round(n.balance.median),
            n: n.balance.n,
            text: `$${Math.round(n.balance.median).toLocaleString()} median of the pre-suit files`,
          },
          adoptable: !0,
        },
        {
          key: "gen.balanceSigma",
          label: "Spread of generated balances (log sigma)",
          unit: "",
          plan: 0.8,
          source: "guess",
          note: "",
          pilot: {
            value: Math.round(n.balance.sigma * 100) / 100,
            n: n.balance.n,
            text: `${n.balance.sigma.toFixed(2)} from the pre-suit files`,
          },
          adoptable: !0,
        },
        {
          key: "gen.debtBuyerShare",
          label: "Share of placements from debt buyers (Year 2 on)",
          unit: "%",
          plan: 0.5,
          source: "guess",
          note: "Year 1 is the credit union only.",
          pilot: {
            ...a(n.debtBuyer),
            text: `${n.debtBuyer.k} of ${n.debtBuyer.n} files`,
          },
          adoptable: !0,
        },
        {
          key: "rates.suitEligibleShare",
          label: "Share of placements that reach suit",
          unit: "%",
          plan: e.rates.suitEligibleShare,
          source: "guess",
          note: "Drives litigation workload; v4.1's revenue curve implies more (QC O14).",
        },
        {
          key: "rates.disputeWritten",
          label: "Written disputes",
          unit: "%",
          plan: e.rates.disputeWritten,
          source: "guess",
          pilot: {
            ...a(n.dispute),
            text: `${n.dispute.k} of ${n.dispute.n} files have any dispute. ${i}`,
          },
        },
        {
          key: "rates.disputeOral",
          label: "Phone disputes",
          unit: "%",
          plan: e.rates.disputeOral,
          source: "guess",
        },
        {
          key: "rates.fraud",
          label: "Identity-theft claims",
          unit: "%",
          plan: e.rates.fraud,
          source: "guess",
          pilot: { ...a(n.fraud), text: `${n.fraud.k} of ${n.fraud.n}. ${i}` },
        },
        {
          key: "rates.cease",
          label: "Written cease requests",
          unit: "%",
          plan: e.rates.cease,
          source: "guess",
          pilot: { ...a(n.cease), text: `${n.cease.k} of ${n.cease.n}. ${i}` },
        },
        {
          key: "rates.attyRep",
          label: "Consumer hires a lawyer",
          unit: "%",
          plan: e.rates.attyRep,
          source: "guess",
          pilot: {
            ...a(n.attyRep),
            text: `${n.attyRep.k} of ${n.attyRep.n}. ${i}`,
          },
        },
        {
          key: "rates.bkAtPlacement",
          label: "Already in bankruptcy at placement",
          unit: "%",
          plan: e.rates.bkAtPlacement,
          source: "guess",
          pilot: {
            ...a(n.bk),
            text: `${n.bk.k} of ${n.bk.n} (any time). ${i}`,
          },
        },
        {
          key: "rates.deceasedAtPlacement",
          label: "Deceased at placement",
          unit: "%",
          plan: e.rates.deceasedAtPlacement,
          source: "guess",
          pilot: {
            ...a(n.deceased),
            text: `${n.deceased.k} of ${n.deceased.n}. ${i}`,
          },
        },
        {
          key: "rates.scraAtPlacement",
          label: "Servicemember (SCRA)",
          unit: "%",
          plan: e.rates.scraAtPlacement,
          source: "guess",
          pilot: { ...a(n.scra), text: `${n.scra.k} of ${n.scra.n}. ${i}` },
        },
        {
          key: "rates.timeBarredAtPlacement",
          label: "Time-barred at placement",
          unit: "%",
          plan: e.rates.timeBarredAtPlacement,
          source: "guess",
          pilot: {
            ...a(n.timeBarred),
            text: `${n.timeBarred.k} of ${n.timeBarred.n}. ${i}`,
          },
        },
        {
          key: "rates.arbitrationElection",
          label: "Consumer elects arbitration",
          unit: "%",
          plan: e.rates.arbitrationElection,
          source: "guess",
          pilot: {
            ...a(n.arbitration),
            text: `${n.arbitration.k} of ${n.arbitration.n} have a clause. ${i}`,
          },
        },
        {
          key: "rates.mediaIncompleteBuyer",
          label: "Debt-buyer files missing media",
          unit: "%",
          plan: e.rates.mediaIncompleteBuyer,
          source: "guess",
          note: "QC: debt-buyer files failed media checks about twice as often in the pilot.",
        },
        {
          key: "rates.vnUndeliverable",
          label: "Validation notice returned undeliverable",
          unit: "%",
          plan: e.rates.vnUndeliverable,
          source: "guess",
        },
        {
          key: "rates.jointObligor",
          label: "Joint account or co-signer",
          unit: "%",
          plan: e.rates.jointObligor,
          source: "guess",
        },
        {
          key: "rates.aiVoiceNoConsent",
          label:
            "AI agent would voice-call a cell with no consent (AI staffing)",
          unit: "%",
          plan: e.rates.aiVoiceNoConsent,
          source: "guess",
        },
        {
          key: "rates.consentRevoked",
          label: "Consumer revokes call consent by text or voicemail",
          unit: "%",
          plan: e.rates.consentRevoked,
          source: "guess",
        },
        {
          key: "rates.monthEndRushDays",
          label: "Month-end rush: last business days of each month",
          unit: "days",
          plan: e.rates.monthEndRushDays,
          source: "guess",
          note: "From John's experience at Minnesota firms: disputes and ID-theft letters pile up at month end. Set 0 to turn the rush off.",
        },
        {
          key: "rates.monthEndRushLoad",
          label: "Month-end rush: dispute, media and mail workload multiple",
          unit: "x",
          plan: e.rates.monthEndRushLoad,
          source: "guess",
          note: "1.4 means 40% more work than a normal day for Disputes & Fraud, Media and the Mail Room.",
        },
        {
          key: "rates.selfHarm",
          label: "Self-harm statement on a call",
          unit: "%",
          plan: e.rates.selfHarm,
          source: "guess",
        },
        {
          key: "rates.answered",
          label: "Served consumers who answer the suit",
          unit: "%",
          plan: e.rates.answered,
          source: "guess",
        },
        {
          key: "rates.garnishEarnings",
          label: "Judgments with an earnings garnishment",
          unit: "%",
          plan: e.rates.garnishEarnings,
          source: "guess",
        },
        {
          key: "finance.loadedCostPerFte",
          mine: !0,
          label: "Loaded cost per staff member (pay, taxes, benefits)",
          unit: "$",
          plan: e.finance.loadedCostPerFte,
          source: "v4.1",
          note: "One figure for every role (QC O8).",
        },
        {
          key: "rates.penClaimHigh",
          label:
            "Penalties: chance a real account hit by a High rule break becomes a lawsuit",
          unit: "%",
          plan: e.rates.penClaimHigh,
          source: "guess",
          note: "Critical is 2.5x this, Medium a third. Each test account stands for hundreds of real ones, so a break on one becomes a share of the book [Verify].",
        },
        {
          key: "rates.penClaimCritical",
          label: "Penalties: same, for a Critical rule break",
          unit: "%",
          plan: e.rates.penClaimCritical,
          source: "guess",
        },
        {
          key: "rates.penClaimCost",
          label: "Penalties: cost of one consumer lawsuit",
          unit: "$",
          plan: e.rates.penClaimCost,
          source: "guess",
          note: "Settlement, the consumer's lawyer's fees and your defense. FDCPA damages are capped at $1,000 a person plus fees (15 U.S.C. 1692k) [Verify].",
        },
        {
          key: "rates.penFinePer",
          label: "Penalties: state fine per serious rule break",
          unit: "$",
          plan: e.rates.penFinePer,
          source: "law",
          note: "Up to $10,000 per violation (Minn. Stat. 45.027 subd. 6) [Verify]. Capped at $500k an inquiry.",
        },
        {
          key: "rates.penAuditTrigger",
          label:
            "Penalties: serious rule breaks a year before clients pull accounts",
          unit: "",
          plan: e.rates.penAuditTrigger,
          source: "guess",
        },
        {
          key: "rates.penClientCut",
          label:
            "Penalties: share of placements clients pull after a failed audit",
          unit: "%",
          plan: e.rates.penClientCut,
          source: "guess",
          note: "Twice this when breaks are 2.5x the trigger. Clients never pull more than 40% in total.",
        },
        {
          key: "rival.margin",
          label: "Typical firm: operating margin",
          unit: "%",
          plan: e.rival.margin,
          source: "guess",
          note: "The established human-run firm you race. Industry surveys suggest roughly 5-15% [Verify].",
        },
        {
          key: "rival.acctsPerFte",
          label: "Typical firm: new accounts a year per staff member",
          unit: "",
          plan: e.rival.acctsPerFte,
          source: "guess",
        },
        {
          key: "rival.penaltyShare",
          label: "Typical firm: lawsuits and fines as a share of revenue",
          unit: "%",
          plan: e.rival.penaltyShare,
          source: "guess",
        },
        {
          key: "rates.answerDays",
          label: `Days to answer a ${e.state.name} summons`,
          unit: "days",
          plan: e.state.params.answerDays,
          source: "law",
          note:
            e.state.code === "WI"
              ? "Wis. Stat. 802.06(1) [Verify]"
              : "Minn. R. Civ. P. 12.01 [Verify]",
          fixed: !0,
        },
      ],
      pilot: n,
    };
  }
  function Pt(e) {
    let t = e.curve;
    return [...t.presuit, ...t.litigation, ...t.postJudgment].reduce(
      (n, a) => n + a,
      0,
    );
  }
  function xt(e) {
    let t = e.fee.slice(3);
    return Math.round((t.reduce((n, a) => n + a, 0) / t.length) * 1e3) / 1e3;
  }
  function $t(e, t) {
    let n = {
      ...(t.calibration === "pilot" && e.assumptions
        ? Object.fromEntries(
            e.assumptions.rows
              .filter((i) => i.adoptable && i.pilot)
              .map((i) => [i.key, i.pilot.value]),
          )
        : {}),
      ...(t.overrides || {}),
    };
    if (!Object.keys(n).length) return e;
    let a = {
      ...e,
      rates: { ...e.rates },
      finance: { ...e.finance },
      gen: { ...e.gen },
      rival: { ...e.rival },
    };
    for (let [i, o] of Object.entries(n)) {
      let [s, r] = i.split(".");
      if (!(o === "" || o == null || !Number.isFinite(Number(o))))
        if (s === "rates" && r in a.rates) a.rates[r] = Number(o);
        else if (s === "finance" && r === "liquidation")
          a.finance.collectMult = Number(o) / Pt(e.finance);
        else if (s === "finance" && r === "feeAvg") {
          let u = Number(o) - xt(e.finance);
          a.finance.fee = e.finance.fee.map((d, m) =>
            m ? Math.max(0, d + u) : d,
          );
        } else if (s === "finance" && r === "y10Accounts") {
          let u = e.finance.accts[e.finance.accts.length - 1],
            d = u ? Number(o) / u : 1;
          a.finance.accts = e.finance.accts.map((m) => Math.round(m * d));
        } else
          s === "finance"
            ? (a.finance[r] = Number(o))
            : s === "gen"
              ? (a.gen[r] = Number(o))
              : s === "rival" && (a.rival[r] = Number(o));
    }
    return a;
  }
  var nt = (e) => e.source !== "pilot record";
  function ma(e) {
    return /^TCPA/.test(e)
      ? "TCPA damages of $500 to $1,500 a call"
      : /^WI-/.test(e)
        ? "Wisconsin Consumer Act damages and penalties"
        : /^FCRA|PASSIVE-REPORT/.test(e)
          ? "FCRA damages"
          : /^MN-ADAD/.test(e)
            ? "Minnesota automated-call damages"
            : /^BREACH/.test(e)
              ? "data-breach claims"
              : "FDCPA damages of up to $1,000 each";
  }
  function pa(e, t) {
    if (t <= 0) return 0;
    if (t > 30) return Math.max(0, Math.round(t + Math.sqrt(t) * fa(e)));
    let n = Math.exp(-t),
      a = 0,
      i = 1;
    do (a++, (i *= e.next()));
    while (i > n);
    return a - 1;
  }
  function fa(e) {
    let t = Math.max(1e-9, e.next()),
      n = e.next();
    return Math.sqrt(-2 * Math.log(t)) * Math.cos(2 * Math.PI * n);
  }
  function Bt(e) {
    e.pen = {
      suits: 0,
      suitCost: 0,
      fines: 0,
      fineCost: 0,
      audits: 0,
      lostShare: 0,
      trust: 1,
      claims: [],
      lastExam: -9999,
      events: [],
    };
  }
  function at(e, t) {
    if (!e.s.penalties || !nt(t) || !e.pen) return;
    let n = e.pack.rates,
      a =
        {
          Critical: n.penClaimCritical,
          High: n.penClaimHigh,
          Medium: n.penClaimMedium,
          Low: n.penClaimLow,
        }[t.severity] ?? n.penClaimLow,
      i = pa(e.prng, (e.caseWeight || 1) * a);
    if (!i) return;
    let o = Math.min(i * n.penClaimCost, n.penClaimCap);
    e.pen.claims.push({
      due: t.day + e.prng.int(60, 240),
      n: i,
      cost: o,
      ruleId: t.ruleId,
      caseId: t.caseId,
      title: t.title,
    });
  }
  function Kt(e, t) {
    if (!e.s.penalties || !e.pen) return 0;
    let n = e.pack.rates,
      a = e.pen,
      i = 0,
      o = a.claims.filter((s) => s.due <= e.day);
    a.claims = a.claims.filter((s) => s.due > e.day);
    for (let s of o)
      ((i += s.cost),
        (a.suits += s.n),
        (a.suitCost += s.cost),
        e.say(
          "penalty",
          `${s.n === 1 ? "A consumer" : `${s.n} consumers`} sued over ${s.ruleId} (${s.title.toLowerCase()}), the mistake first seen on ${s.caseId}. Settled for ${N(s.cost)}: ${ma(s.ruleId)}, their lawyers' fees and your defense [Verify].`,
          s.caseId === "-" ? null : { id: s.caseId },
          s.cost >= 1e5 ? "Critical" : "High",
        ),
        a.events.push({
          day: e.day,
          kind: "suit",
          n: s.n,
          cost: s.cost,
          ruleId: s.ruleId,
        }));
    if (
      t >= n.penExamRisk &&
      e.day - a.lastExam > 365 &&
      e.prng.chance(n.penExamChance * (a.watch ? 2 : 1))
    ) {
      a.lastExam = e.day;
      let s = e.violations.filter(
          (d) =>
            nt(d) &&
            d.day > e.day - 365 &&
            (d.severity === "Critical" || d.severity === "High"),
        ).length,
        r = Math.min(n.penFineCap, Math.max(25e3, s * n.penFinePer));
      ((i += r), a.fines++, (a.fineCost += r));
      let u =
        e.s.structure === "agency"
          ? `The ${e.pack.state.name} ${e.pack.state.params.regulator || "licensing regulator"} examined the agency's license file`
          : `The ${e.pack.state.name} Attorney General opened an inquiry after consumer complaints`;
      (e.say(
        "penalty",
        `${u} and found ${s} serious rule breaks in the last year. Penalty and costs: ${N(r)} (state penalties run up to $10,000 per violation [Verify]).`,
        null,
        "Critical",
      ),
        a.events.push({ day: e.day, kind: "fine", cost: r }),
        e.queueManager?.({ type: "regulator", fine: r, serious: s }));
    }
    return i;
  }
  function jt(e, t) {
    if (!e.s.penalties || !e.pen || t < 2) return;
    let n = e.pack.rates,
      a = e.pen,
      i = Math.floor((t - 1) * 365.25),
      o = Math.floor(t * 365.25),
      s = e.violations.filter(
        (m) =>
          nt(m) &&
          m.day >= i &&
          m.day < o &&
          (m.severity === "Critical" || m.severity === "High"),
      ).length,
      r = 0;
    if (
      (s >= n.penAuditTrigger
        ? (r = -(s >= n.penAuditTrigger * 2.5 ? 2 : 1) * n.penClientCut)
        : s <= 3 && a.trust < 1 && (r = Math.min(0.05, 1 - a.trust)),
      !r)
    )
      return;
    let u = a.trust;
    a.trust = Math.max(n.penTrustFloor, Math.min(1, a.trust + r));
    let d = a.trust / u;
    if (!(Math.abs(d - 1) < 1e-9)) {
      for (let m = t; m < e.years; m++) e.adjust.volumeMult[m] *= d;
      (e.recompute(),
        r < 0
          ? (a.audits++,
            (a.lostShare = 1 - a.trust),
            e.say(
              "penalty",
              `Client audit: your clients found ${s} serious rule breaks in Year ${t - 1}. They moved ${Math.round((1 - d) * 100)}% of new placements to other firms. You now get ${Math.round(a.trust * 100)}% of the planned volume.`,
              null,
              "Critical",
            ),
            a.events.push({ day: e.day, kind: "audit", cut: 1 - d }))
          : e.say(
              "milestone",
              `Client audit: a clean Year ${t - 1} (${s} serious rule breaks). Clients sent back some placements; you now get ${Math.round(a.trust * 100)}% of the planned volume.`,
            ));
    }
  }
  function qt(e) {
    let t = e.pen;
    return t
      ? {
          on: !!e.s.penalties,
          suits: t.suits,
          suitCost: t.suitCost,
          fines: t.fines,
          fineCost: t.fineCost,
          audits: t.audits,
          lostShare: t.lostShare,
          total: t.suitCost + t.fineCost,
          pending: t.claims.reduce((n, a) => n + a.cost, 0),
          pendingSuits: t.claims.reduce((n, a) => n + a.n, 0),
        }
      : null;
  }
  var Ht = [
    {
      id: "NEW-LAW-NOTICE",
      kind: "law",
      severity: "High",
      cite: "Fictional new Minnesota pre-suit notice law (bad-luck event) [Verify any real equivalent]",
      title: "Send the new itemized pre-suit notice before filing",
      risk: "New law compliance",
      owner: "CO",
      check: () => null,
      fix: "Build the new notice into the suit checklist before the law takes effect; the suit gate blocks files without it.",
    },
    {
      id: "BREACH-NOTICE",
      kind: "law",
      severity: "Critical",
      cite: "Minn. Stat. 325E.61 (data breach notice); GLBA Safeguards Rule, 16 CFR 314.4(j) (FTC notice for 500+ people) [Verify]",
      title:
        "Tell affected consumers (and the FTC when 500+) about a data breach without unreasonable delay",
      risk: "Data security",
      owner: "DEV",
      check: () => null,
      fix: "Incident response plan with breach counsel on retainer; notice letters and FTC report templates ready.",
    },
  ];
  function Jt(e) {
    let t = e.blrng,
      n = e.s,
      a = {};
    if (n.badLuck === !1) return a;
    for (let i of it) {
      if (!t.chance(n.badLuckChance ?? 0.6)) continue;
      let o = t.int(i.fromYear ?? 2, 9);
      a[i.id] = Math.floor(o * 365.25) + t.int(30, 300);
    }
    return a;
  }
  var le = (e, t, n) =>
      [...Array(n).keys()].map((a) => t + a).filter((a) => a < e.w.years),
    it = [
      {
        id: "recession",
        kind: "badluck",
        badLuck: !0,
        title: "Recession: consumers are paying less",
        body: (e) =>
          `Unemployment is climbing across ${e.w.pack.state.name}. Your collectors hear "I lost my job" on a third of their calls, and payments are already slipping. In past downturns collection rates fell by roughly a sixth for a year or two [Verify]. Collections this year and next will drop about 15% if nothing changes.`,
        options: [
          {
            label: "Offer hardship payment plans; keep the team",
            consequence:
              "Smaller plans keep people paying: collections drop about 9% this year and next. $30k for training and plan tools.",
            effect: (e) => {
              for (let [t, n] of [
                [e.year, 0.91],
                [e.year + 1, 0.91],
                [e.year + 2, 0.96],
              ])
                e.collect(t, n);
              e.cost(e.year, 3e4);
            },
          },
          {
            label: "Cut the call team 20% to protect cash",
            consequence:
              "Collections drop 15% this year and next; fewer people carry the same accounts.",
            effect: (e) => {
              for (let [t, n] of [
                [e.year, 0.85],
                [e.year + 1, 0.85],
                [e.year + 2, 0.93],
              ])
                e.collect(t, n);
              e.addStaff(
                "CAR",
                -Math.max(
                  0.5,
                  Math.round((e.w.groupFte[e.year].CAR || 0) * 0.2 * 4) / 4,
                ),
                e.year,
              );
            },
          },
          {
            label: "Push harder: more calls, press for payment",
            consequence:
              "Collections drop 12%. Collectors will lean on people who say they can't pay.",
            effect: (e) => {
              for (let [t, n] of [
                [e.year, 0.88],
                [e.year + 1, 0.88],
                [e.year + 2, 0.95],
              ])
                e.collect(t, n);
              return {
                violation: {
                  ruleId: "DISTRESS",
                  msg: "collectors told to press consumers in hardship for payment during the recession",
                },
              };
            },
          },
        ],
        recommended: 0,
      },
      {
        id: "client-leaves",
        kind: "badluck",
        badLuck: !0,
        fromYear: 3,
        title: "Your biggest client was bought, and the buyer is leaving",
        body: (e) =>
          `Your largest client was acquired. The new owner collects in-house and will stop sending accounts at the end of this year. That is about a fifth of your new placements (${Math.round(e.accts[Math.min(e.year + 1, e.w.years - 1)] * 0.2).toLocaleString()} accounts next year).`,
        options: [
          {
            label: "Hire a business developer to replace them",
            consequence:
              "$150k a year for 3 years. Placements drop 20% next year, then recover to 5% below plan.",
            effect: (e) => {
              for (let t of le(e, e.year, 3)) e.cost(t, 15e4);
              e.volumeAt(e.year + 1, 0.8);
              for (let t of le(e, e.year + 2, 20)) e.volumeAt(t, 0.95);
            },
          },
          {
            label: "Cut costs and ride it out",
            consequence:
              "Placements stay 20% below plan from next year on. Staffing follows the work.",
            effect: (e) => {
              for (let t of le(e, e.year + 1, 20)) e.volumeAt(t, 0.8);
            },
          },
          {
            label: "Undercut other firms' fees by 3 points",
            consequence:
              "You win most of the volume back (5% below plan), but every account earns 3 points less.",
            effect: (e) => {
              e.fee(-0.03);
              for (let t of le(e, e.year + 1, 20)) e.volumeAt(t, 0.95);
            },
          },
        ],
        recommended: 0,
      },
      {
        id: "new-law",
        kind: "badluck",
        badLuck: !0,
        title: "A new law: an itemized notice before every suit",
        body: () =>
          "The Legislature passed a (fictional) law: before suing on a consumer debt, you must mail an itemized notice and wait 30 days. It takes effect in 90 days. Your systems, templates and suit checklist all need changes.",
        options: [
          {
            label: "Build it now, before the deadline",
            consequence:
              "$60k to build, then about $1.50 an account in extra mail and staff time.",
            effect: (e) => {
              e.cost(e.year, 6e4);
              for (let t of le(e, e.year, 20))
                e.cost(t, Math.round(e.accts[t] * 1.5));
            },
          },
          {
            label: "Wait and patch it after it takes effect",
            consequence:
              "Saves the build cost for now. Suits filed in the meantime break the new law.",
            effect: (e) => {
              e.cost(e.year + 1, 4e4);
              for (let t of le(e, e.year, 20))
                e.cost(t, Math.round(e.accts[t] * 1.5));
              return {
                violation: {
                  ruleId: "NEW-LAW-NOTICE",
                  msg: "suits filed without the new itemized pre-suit notice while the patch waited",
                },
              };
            },
          },
        ],
        recommended: 0,
      },
      {
        id: "breach",
        kind: "badluck",
        badLuck: !0,
        title: "Ransomware: consumer files may have been copied",
        body: (e) =>
          `Your systems were hit by ransomware. Forensics says names, addresses and account numbers for about ${Math.round(e.accts[e.year] * 0.4).toLocaleString()} consumers may have been copied. Breach counsel says notice is required without unreasonable delay [Verify].`,
        options: [
          {
            label: "Notify everyone and offer credit monitoring",
            consequence:
              "Forensics, notice letters and a year of monitoring: about $8 a person plus $120k.",
            effect: (e) => {
              e.cost(e.year, 12e4 + Math.round(e.accts[e.year] * 0.4 * 8));
            },
          },
          {
            label: "Notify only where the law clearly requires",
            consequence:
              "About half the cost. Some clients ask hard questions at renewal.",
            effect: (e) => {
              (e.cost(e.year, 8e4 + Math.round(e.accts[e.year] * 0.4 * 3)),
                e.rng.chance(0.5) &&
                  (e.volume(e.year + 1, 0.95),
                  e.say(
                    "A client moved 5% of its placements elsewhere after the breach.",
                  )));
            },
          },
          {
            label: "Restore from backup and stay quiet",
            consequence:
              "Only the forensics bill ($120k). Breaking the notice law is serious if it comes out.",
            effect: (e) => (
              e.cost(e.year, 12e4),
              {
                violation: {
                  ruleId: "BREACH-NOTICE",
                  msg: "data breach not reported to affected consumers",
                },
              }
            ),
          },
        ],
        recommended: 0,
      },
    ];
  var _ = 365.25,
    z = class {
      constructor(t, n = {}) {
        if (
          ((this.s = { ...t.settingsDefault, ...n }),
          (this.pack = $t(t, this.s)),
          (this.s.avgBalance = this.pack.finance.avgBalance),
          (this.rng = ve(this.s.seed)),
          (this.srng = ve(((this.s.seed >>> 0) ^ 2654435769) >>> 0)),
          (this.prng = ve(((this.s.seed >>> 0) ^ 1374496513) >>> 0)),
          Bt(this),
          (this.blrng = ve(((this.s.seed >>> 0) ^ 195940365) >>> 0)),
          (this.pace = 1),
          (this.today = { day: 0, steps: {}, pilot: 0, worked: [] }),
          (this.start = X(t.meta.startDate)),
          (this.years = t.finance.years),
          (this.endDay = Math.floor(this.years * _)),
          (this.day = 0),
          (this.feed = []),
          (this.violations = []),
          (this.gaps = []),
          (this.ruleExercised = {}),
          (this.queue = new Map()),
          (this.cases = []),
          (this.pendingCard = null),
          (this.cardsShown = new Set()),
          (this.decisions = []),
          (this.monthly = []),
          (this.adjust = {
            feeDelta: this.s.feeDelta,
            volumeMult: [...Array(this.years)].map(() => 1),
            extraAccts: [...Array(this.years)].map(() => 0),
            phaseDelayDays: { 2: 0, 3: 0 },
            groupAdd: {},
            extraCost: [...Array(this.years)].map(() => 0),
            collectMult: [...Array(this.years)].map(() => 1),
          }),
          (this.badLuckPlan = this.pack.badLuck ? Jt(this) : {}),
          this.s.firstClientMultiplier !== 1)
        )
          for (let i of [1, 2, 3])
            this.adjust.volumeMult[i] = this.s.firstClientMultiplier;
        ((this.cash = this.s.founderCapital),
          (this.creditDrawn = 0),
          (this.interestPaid = 0),
          (this.overtimeCost = 0));
        let a = this.partner();
        if (a) {
          this.adjust.groupAdd.ASSOC = [];
          for (let i = a.year; i < this.years; i++)
            this.adjust.groupAdd.ASSOC[i] = 1;
        }
        (this.recompute(),
          this.initStaff(),
          this.initCases(),
          this.say(
            "milestone",
            `Day 1. ${this.firmName()} begins (${this.s.structure === "agency" ? `you, ${this.playerName()}, own it as ${this.s.playerIsLawyer ? "CEO (a lawyer, but the agency practices no law)" : "a non-lawyer CEO"}; suits go to outside law firms` : `you, ${this.playerName()}, are the founding attorney, owner and CEO`}): ${t.phaseNames[0]}. Founder capital ${N(this.cash)}; credit line ${N(this.s.creditLine)}.`,
          ));
      }
      date(t = this.day) {
        return be(this.start, t);
      }
      openingDay() {
        return Math.ceil(_);
      }
      yearOf(t = this.day) {
        return Math.min(this.years - 1, Math.floor(t / _));
      }
      phaseStartDay(t) {
        let n = this.pack.phaseByYear.findIndex((a) => a >= t);
        return n < 0
          ? null
          : Math.floor(n * _) + (this.adjust.phaseDelayDays[t] || 0);
      }
      phaseNow(t = this.day) {
        let n = 0;
        for (let a = 0; a <= 5; a++) {
          let i = this.phaseStartDay(a);
          i != null && t >= i && (n = a);
        }
        return n;
      }
      accts() {
        return this.pack.finance.accts.map((n, a) =>
          Math.round(n * this.adjust.volumeMult[a] + this.adjust.extraAccts[a]),
        );
      }
      clients() {
        return this.pack.finance.clients.map(
          (t, n) => t + (this.adjust.extraAccts[n] > 0 ? 1 : 0),
        );
      }
      recompute() {
        let t = this.pack,
          n = this.accts(),
          a = this.clients();
        this.o = Ce(this.s);
        let i = this.s.staffingMode !== "v41" || this.o.agency;
        ((this.plan = i ? Y(t, n, a, this.o) : Pe(t)),
          (this.groupFte = this.plan.map((d, m) => {
            let p = { ...d };
            for (let [g, b] of Object.entries(this.adjust.groupAdd))
              p[g] = Math.max(0, (p[g] || 0) + (b[m] || 0));
            return p;
          })));
        let o =
            i || Object.keys(this.adjust.groupAdd).length
              ? this.groupFte.map($)
              : t.finance.fteV41.slice(),
          s = t.finance.fee.map((d, m) =>
            m === 0 ? d : d + this.adjust.feeDelta,
          ),
          r = Ae(t, this.o, n),
          u = this.adjust.extraCost.map(
            (d, m) =>
              d +
              r[m] +
              (this.s.correctedCosts ? this.correctedExtra(m, n) : 0),
          );
        this.fin = J(t.finance, o, {
          accts: n,
          fee: s,
          avgBalance: this.s.avgBalance,
          extraCost: u,
          collectMult: this.adjust.collectMult,
          ...we(t, this.o),
        });
      }
      correctedExtra(t, n) {
        let a = this.groupFte
          ? $(this.groupFte[t])
          : this.pack.finance.fteV41[t];
        return t === 0 ? 6e4 : 9e4 + n[t] * 1.5 + 2500 * a;
      }
      firmName() {
        return Ke(this.s.firmName, this.s.structure, this.pack.meta);
      }
      playerName() {
        return (
          (this.s.playerName || "").trim() ||
          (this.s.structure === "agency"
            ? "You"
            : this.pack.meta.ceo.replace(/, Esq\.$/, ""))
        );
      }
      partner() {
        let t = this.s;
        return !t.partnerName ||
          t.partnerJoinYear == null ||
          t.partnerJoinYear === "" ||
          t.structure === "agency"
          ? null
          : {
              name: t.partnerName,
              year: Number(t.partnerJoinYear),
              role: t.partnerRole === "owner" ? "owner" : "second",
            };
      }
      initStaff() {
        ((this.staff = []),
          this.s.structure === "agency" &&
            this.staff.push({
              id: "YOU",
              name: `${this.playerName()} (you)`,
              title: this.s.playerIsLawyer
                ? "Owner and CEO"
                : "Owner and CEO (non-lawyer)",
              group: "OPS",
              stress: 15,
              status: "active",
              fte: 0,
              hireDay: 0,
              out: 0,
              you: !0,
            }));
        let t = this.partner();
        t &&
          this.staff.push({
            id: "PARTNER",
            name: `${t.name}, Esq.`,
            title:
              t.role === "owner"
                ? "Co-owner and second attorney"
                : "Partner attorney (second attorney)",
            group: "ASSOC",
            backup1: "",
            stress: 15,
            status: t.year === 0 ? "active" : "pending",
            fte: 0,
            hireDay: 0,
            out: 0,
            partner: !0,
          });
        for (let n of this.pack.roster) {
          let a = this.pack.rosterGroup[n.key];
          if (!a) continue;
          let i =
            a === "SA" && this.s.structure !== "agency" && n.key === "MJL";
          this.staff.push({
            id: n.key,
            name: i ? `${this.playerName()}, Esq. (you)` : n.name,
            title: i ? "Founder, owner, CEO and Supervising Attorney" : n.title,
            group: a,
            backup1: n.backup1,
            stress: 20,
            status: "active",
            fte: 0,
            hireDay: 0,
            out: 0,
            you: i,
          });
        }
        this.syncStaff();
      }
      syncStaff() {
        let t = this.yearOf(),
          n = this.groupFte[t];
        for (let a of Object.keys(this.pack.groups)) {
          let i = n[a] || 0,
            o = this.staff.filter(
              (r) =>
                r.group === a && r.status !== "gone" && r.status !== "pending",
            );
          for (let r of o) {
            let u = Math.min(1, i);
            (u > 0 &&
              r.fte === 0 &&
              this.day > 0 &&
              r.status === "active" &&
              this.say("hire", `${r.name} joins as ${Aa(r.title)}.`),
              (r.fte = Math.max(0, u)),
              (i = Math.max(0, i - r.fte)));
          }
          let s = o.length + 1;
          for (; i > 0.001; ) {
            let r = Math.min(1, i),
              u = `${this.pack.groups[a].label} hire #${s++}`;
            (this.staff.push({
              id: `${a}-${s}`,
              name: u,
              title: this.pack.groups[a].label,
              group: a,
              stress: 15,
              status: "active",
              fte: r,
              hireDay: this.day,
              out: 0,
            }),
              this.day > 0 && this.say("hire", `New hire: ${u}.`),
              (i -= r));
          }
        }
      }
      groupCapacityFte(t) {
        return this.staff
          .filter((n) => n.group === t && n.status === "active" && n.out <= 0)
          .reduce((n, a) => n + a.fte, 0);
      }
      utilNow() {
        let t = this.yearOf(),
          n = Object.fromEntries(
            Object.keys(this.pack.groups).map((i) => [
              i,
              this.groupCapacityFte(i) + (this.tempFte?.[i] || 0),
            ]),
          ),
          { util: a } = Nt(
            this.pack,
            t,
            this.accts()[t],
            this.clients()[t],
            n,
            this.overtime || {},
            this.o,
          );
        return a;
      }
      isRush(t = this.day) {
        let n = this.pack.rates.monthEndRushDays ?? 0;
        if (!n) return !1;
        let a = this.date(t),
          o = new Date(Date.UTC(a.getUTCFullYear(), a.getUTCMonth() + 1, 0)),
          s = 0;
        for (; !(o.getUTCDay() !== 0 && o.getUTCDay() !== 6 && ++s === n); )
          o = new Date(o.getTime() - 864e5);
        return a.getTime() >= o.getTime();
      }
      delayDays(t) {
        let n = this.util?.[t] ?? 0;
        return (
          this.rush &&
            Be.includes(t) &&
            (n *=
              (this.pack.rates.monthEndRushLoad ?? 1) /
              (this.rushRelief ? 1.2 : 1)),
          n > 1 ? Math.min(60, Math.round((n - 1) * 30)) : 0
        );
      }
      initCases() {
        let t = this.pack;
        for (let o of t.pilotCases()) {
          ((o.tabletop = !0), this.cases.push(o));
          for (let r of o.recorded) this.act(o, { ...r, recorded: !0 });
          let s = t.pilotNextStep(o);
          s && this.schedule(o, s[1], s[0]);
        }
        this.dataChecks = t.pilotDataChecks(this.cases, this.start);
        let n = this.accts(),
          a = n.map((o, s) => [s, o]).filter(([, o]) => o > 0),
          i = n.reduce((o, s) => o + s, 0);
        this.caseWeight = i / Math.max(1, this.s.generatedCases);
        for (let o = 0; o < this.s.generatedCases; o++) {
          let s = this.rng.weighted(a),
            r = Math.floor(s * _ + this.rng.next() * _),
            u = this.generateCase(o + 1, r, s);
          (this.cases.push(u), this.scheduleAt(u, r, "place"));
        }
      }
      generateCase(t, n, a) {
        let i = this.rng,
          o = this.pack.rates,
          s = a <= 1 ? 0 : this.pack.gen.debtBuyerShare,
          r = i.chance(s) ? "Debt buyer" : "Direct placement",
          u = this.date(n),
          d = be(u, -i.int(60, r === "Debt buyer" ? 2200 : 900)),
          m = be(d, -i.int(30, 210)),
          p = new Date(m.getTime());
        p.setUTCFullYear(p.getUTCFullYear() + this.pack.state.params.solYears);
        let g =
          r === "Debt buyer" ? o.mediaIncompleteBuyer : o.mediaIncompleteDirect;
        return {
          id: `G${String(t).padStart(4, "0")}`,
          n: t,
          source: "generated",
          stage: "placed",
          placementDay: n,
          client:
            r === "Debt buyer"
              ? "Debt-buyer client (fictional)"
              : "Direct-placement client (fictional)",
          clientType: r,
          consumer: `Consumer ${t} (FAKE)`,
          balance:
            Math.round(
              Math.max(
                150,
                i.lognormal(
                  this.pack.gen.balanceMedian,
                  this.pack.gen.balanceSigma,
                ),
              ) * 100,
            ) / 100,
          chargeOff: d,
          lastPayment: m,
          solDate: p,
          media: i.chance(g) ? "incomplete" : "complete",
          outOfState: !1,
          flags: {
            bk: i.chance(o.bkAtPlacement),
            deceased: i.chance(o.deceasedAtPlacement),
            scra: i.chance(o.scraAtPlacement),
          },
          holds: new Set(),
          events: {},
          log: [],
        };
      }
      scheduleAt(t, n, a, i = {}) {
        n > this.endDay ||
          (this.queue.has(n) || this.queue.set(n, []),
          this.queue.get(n).push({ c: t, step: a, data: i }));
      }
      schedule(t, n, a, i = {}) {
        this.scheduleAt(t, this.day + Math.max(1, Math.round(n)), a, i);
      }
      get ctx() {
        let t = this;
        return {
          get day() {
            return t.day;
          },
          date: () => t.date(),
          rng: t.rng,
          rates: t.pack.rates,
          settings: t.s,
          state: t.pack.state.params,
          schedule: (n, a, i, o) => t.schedule(n, a, i, o),
          act: (n, a) => t.act(n, a),
          work: () => {},
          sla: (n, a) => a + (t.currentCase?.tabletop ? 0 : t.delayDays(n)),
          log: (n, a) => t.caseLog(n, a),
          close: (n, a) => {
            ((n.closed = !0), t.caseLog(n, a));
          },
          blocked: (n) =>
            [...n.holds].some((a) =>
              [
                "BK",
                "DISPUTE",
                "FRAUD",
                "CEASE",
                "ATTY",
                "DECEASED",
                "SCRA",
                "TB",
              ].includes(a),
            ),
          phaseOpen: (n) => t.phaseStart(n) != null && t.day >= t.phaseStart(n),
          daysUntilPhase: (n) => {
            let a = t.phaseStart(n);
            return a == null ? null : Math.max(1, a - t.day);
          },
          businessDaysSince: (n) => Mt(t.date(n), t.date()),
          isCovered: (n) => t.covered(n),
          fire: (n, a) => t.fire(n, a),
          flagGap: () => {},
          rollEvents: (n, a) => t.rollEvents(n, a),
        };
      }
      phaseStart(t) {
        return this.phaseStartDay(t);
      }
      covered(t) {
        return !!this.pack.sopCoverage[t]?.covered;
      }
      rollEvents(t, n) {
        for (let [a, i] of Object.entries(this.pack.events)) {
          if (!i.stages.includes(n)) continue;
          let o = this.pack.rates[i.rate] ?? 0;
          if (this.rng.chance(o)) {
            if (i.window[1] === 0) {
              t.events[a] = !0;
              continue;
            }
            this.schedule(t, this.rng.int(i.window[0], i.window[1]), "event", {
              key: a,
            });
          }
        }
      }
      fire(t, n) {
        let a = this.pack.events[n];
        if (
          !(!a || (t.closed && n !== "duplicatePlacement")) &&
          !(a.needs === "garnishing" && !t.garnishing) &&
          !(
            a.needs === "bankGarnish" &&
            !(t.garnishing && t.garnishKind === "bank")
          ) &&
          !(
            a.needs === "earningsGarnish" &&
            !(t.garnishing && t.garnishKind === "earnings")
          ) &&
          !(a.needs === "served" && !t.served) &&
          !(a.needs === "ai" && this.s.staffingMode !== "ai")
        ) {
          if (a.internal) {
            a.handle(t, this.ctx);
            return;
          }
          ((t.events[n] = !0),
            this.covered(n) || this.s.applyFixes
              ? (this.caseLog(
                  t,
                  `${a.label}${a.ex ? ` (${a.ex})` : ""}: handled per the playbook`,
                ),
                a.handle(t, this.ctx),
                this.isNewsworthy(n) &&
                  this.say(
                    "event",
                    `${t.id}: ${a.label}. Handled per ${a.ex || "SOP"}.`,
                    t,
                  ))
              : (this.gaps.push({
                  eventKey: n,
                  label: a.label,
                  caseId: t.id,
                  day: this.day,
                  date: q(this.date()),
                  fix: a.fix,
                  stage: t.stage,
                }),
                this.caseLog(
                  t,
                  `${a.label}: NO documented procedure in v4.1; staff kept working the file as normal`,
                ),
                this.say(
                  "gap",
                  `Blind spot: ${a.label} on ${t.id}. The SOPs have no step for this.`,
                  t,
                  "High",
                ),
                a.naive(t, this.ctx)));
        }
      }
      injectable() {
        return Object.entries(this.pack.events)
          .filter(([, t]) => !t.internal)
          .map(([t, n]) => ({
            key: t,
            label: n.label,
            stages: n.stages,
            call: !!n.call,
          }));
      }
      inject(t, { offScript: n = !1 } = {}) {
        let a = this.pack.events[t];
        if (!a) return null;
        let i = (r) =>
            !r.closed &&
            r.stage !== "placed" &&
            (!a.stages.length ||
              a.stages.includes(r.stage) ||
              (a.stages.includes("intake") && r.stage === "presuit")),
          o = this.cases.filter(
            (r) => r.source === "generated" && i(r) && !this.ctx.blocked(r),
          );
        if (
          (o.length ||
            (o = this.cases.filter((r) => i(r) && !this.ctx.blocked(r))),
          o.length || (o = this.cases.filter(i)),
          !o.length)
        )
          return (
            this.say(
              "event",
              `No open account is at the right stage for "${a.label}" yet. Try later in the run.`,
            ),
            null
          );
        let s = this.rng.pick(o);
        this.injecting = !0;
        try {
          if (
            (this.say(
              "event",
              `Injected: ${a.label} on ${s.id}${n ? " (the rep goes off script)" : ""}.`,
              s,
            ),
            n)
          )
            ((s.events[t] = !0),
              this.caseLog(s, `${a.label}: injected; staff went off script`),
              a.naive(s, this.ctx));
          else {
            let r = a.needs;
            (r === "ai" && (a.needs = null), this.fire(s, t), (a.needs = r));
          }
        } finally {
          this.injecting = !1;
        }
        return ((this.injected = (this.injected || 0) + 1), s.id);
      }
      eligible(t, n, a = !1) {
        return !(
          (t.source !== "generated" && !a) ||
          t.closed ||
          t.stage === "placed" ||
          this.ctx.blocked(t) ||
          (n.stages.length && !n.stages.includes(t.stage)) ||
          (n.needs === "ai" && this.s.staffingMode !== "ai") ||
          (n.needs === "served" && !t.served) ||
          (["garnishing", "bankGarnish", "earningsGarnish"].includes(n.needs) &&
            !t.garnishing)
        );
      }
      startRush() {
        let t = this.pack.rates.monthEndRushLoad ?? 1,
          n = Math.max(
            ...Be.map((i) => (isFinite(this.util?.[i]) ? this.util[i] : 0)),
          );
        if (
          (this.say(
            "info",
            `Month-end rush: dispute and fraud letters due before ${ya[this.date().getUTCMonth()]} closes. Disputes & Fraud, Media and the Mail Room are at about ${Math.round(n * t * 100)}% of capacity until month end.`,
          ),
          this.pendingCard ||
            this.s.cards === !1 ||
            this.s.managerMoments === !1 ||
            n * t < 1 ||
            this.day - (this.lastRushCard ?? -9999) < 80)
        )
          return;
        this.lastRushCard = this.day;
        let a = Be.reduce((i, o) =>
          (this.util?.[i] ?? 0) >= (this.util?.[o] ?? 0) ? i : o,
        );
        this.raise(
          {
            id: "month-end-rush",
            kind: "manager",
            title: "Month-end rush on the dispute desk",
            body: `${this.pack.groups.DISPUTES.label} lead: "Disputes and ID-theft claims piled up again. If we work them at the normal pace, some verification packets miss the 10-business-day deadline (D6) and some credit-bureau disputes run past 30 days."

The team is at about ${Math.round(n * t * 100)}% of capacity until month end. What do you do?`,
            options: [
              {
                label: "Approve overtime through month end",
                consequence:
                  "About 20% more capacity for the rush; costs about $6k and raises stress.",
                effect: (i) => {
                  ((i.w.rushRelief = !0),
                    (i.w.overtimeCost += 6e3),
                    i.stress((o) => Be.includes(o.group), 6));
                },
              },
              {
                label: "Pull two account reps onto the dispute desk",
                consequence:
                  "Same relief at no cost; call work slows and the reps' stress rises.",
                effect: (i) => {
                  ((i.w.rushRelief = !0),
                    i.stress((o) => o.group === "CAR", 8),
                    i.say(
                      "Two account reps moved to the dispute desk until month end.",
                    ));
                },
              },
              {
                label: "Work them at the normal pace",
                consequence:
                  "No cost. Packets that miss their deadline show up as rule breaks.",
                effect: () => {},
              },
            ],
            recommended: 0,
          },
          this.cardCtx(),
        );
      }
      surprise({ force: t = !1 } = {}) {
        let n = Object.entries(this.pack.events).filter(
            ([, r]) => !r.internal && r.stages.length,
          ),
          a = n.filter(([r]) => Vt[r]),
          i = n.filter(([r]) => ha.includes(r)),
          o =
            this.rush && this.srng.chance(0.7)
              ? i
              : this.srng.chance(0.65)
                ? a
                : n,
          s = t ? [...a, ...n].sort(() => this.srng.next() - 0.5) : null;
        for (let r = 0; r < (t ? s.length : 6); r++) {
          let [u, d] = t ? s[r] : this.srng.pick(o),
            m = this.cases.filter((v) => this.eligible(v, d));
          if (
            (!m.length &&
              t &&
              (m = this.cases.filter((v) => this.eligible(v, d, !0))),
            !m.length)
          )
            continue;
          let p = this.srng.pick(m),
            g = this.covered(u),
            b =
              {
                presuit: "before suit",
                postsuit: "in suit",
                postjudgment: "after judgment",
              }[p.stage] || p.stage,
            S = Vt[u],
            C = (v) => (I) => {
              let R = I.w;
              R.deciding = !0;
              try {
                if (((p.events[u] = !0), v))
                  (R.caseLog(
                    p,
                    `${d.label}: you had the team ${g ? `follow ${d.ex || "the playbook"}` : "handle it properly (no SOP existed)"}`,
                  ),
                    d.handle(p, R.ctx));
                else {
                  R.caseLog(
                    p,
                    `${d.label}: you told the team to keep working the file`,
                  );
                  let k = va[u];
                  (k
                    ? (p.holds.add(k[0]), R.act(p, { type: k[1] }))
                    : d.naive(p, R.ctx),
                    g ||
                      R.gaps.push({
                        eventKey: u,
                        label: d.label,
                        caseId: p.id,
                        day: R.day,
                        date: q(R.date()),
                        fix: d.fix,
                        stage: p.stage,
                      }));
                }
              } finally {
                R.deciding = !1;
              }
            },
            F = this.feed.length,
            L = this.raise(
              {
                id: `surprise-${u}`,
                kind: "manager",
                title: d.label,
                body: `${
                  S
                    ? `${S}

`
                    : ""
                }Account ${p.id}: ${p.consumer}, $${Math.round(p.balance).toLocaleString()}, ${b}. ${g ? `Your playbook covers this${d.ex ? ` (${d.ex})` : ""}.` : "Your SOPs have no step for this."} What do you tell the team?`,
                options: [
                  {
                    label: g
                      ? "Follow the playbook"
                      : "Step in and handle it properly",
                    consequence: d.fix || "Handle it the careful way.",
                    effect: C(!0),
                  },
                  {
                    label: "Keep working the file as normal",
                    consequence:
                      "No delay. The rules decide whether that was OK.",
                    effect: C(!1),
                  },
                ],
                recommended: 0,
              },
              this.cardCtx(),
            ),
            M = this.feed[F];
          return (
            M && !M.caseId && ((M.caseId = p.id), (M.text += ` on ${p.id}`)),
            L ?? !0
          );
        }
        return !1;
      }
      isNewsworthy(t) {
        return [
          "bkLater",
          "fraudClaim",
          "deceasedLater",
          "cfpbComplaint",
          "selfHarm",
          "idtPostJudgment",
          "exemptionClaim",
          "disputeWritten",
          "attyRep",
          "cease",
        ].includes(t);
      }
      act(t, n) {
        ((n = { ...n, date: n.date || this.date() }),
          (t.actions = t.actions || []),
          t.actions.push({
            day: this.day,
            type: n.type,
            recorded: !!n.recorded,
          }));
        for (let a of this.pack.rules) {
          if (this.o.agency && this.pack.agency.lawFirmOnlyRules.includes(a.id))
            continue;
          this.ruleExercised[a.id] = this.ruleExercised[a.id] || 0;
          let i = a.check(n, t, this.ctx);
          if ((ba(a, n) && this.ruleExercised[a.id]++, i)) {
            let o = {
              ruleId: a.id,
              severity: a.severity,
              kind: a.kind,
              cite: a.cite,
              title: a.title,
              caseId: t.id,
              day: this.day,
              date: q(this.date()),
              msg: i,
              source: n.recorded
                ? "pilot record"
                : n.decision || this.deciding
                  ? "your decision"
                  : this.injecting
                    ? "injected"
                    : "simulation",
              note: n.note || null,
            };
            (this.violations.push(o),
              at(this, o),
              this.caseLog(t, `RULE BROKEN ${a.id}: ${i}`),
              this.say(
                "violation",
                `${a.severity}: ${a.id} broken on ${t.id}. ${Ca(i)}.`,
                t,
                a.severity,
              ));
          }
        }
      }
      caseLog(t, n) {
        t.log.push({ day: this.day, date: q(this.date()), text: n });
      }
      say(t, n, a = null, i = null) {
        let o = this.sayDay ?? this.day;
        (this.feed.push({
          day: o,
          date: q(this.date(o)),
          kind: t,
          text: n,
          caseId: a?.id || null,
          severity: i,
        }),
          this.feed.length > 4e3 &&
            this.feed.splice(0, this.feed.length - 4e3));
      }
      step(t = 1) {
        let n = 0;
        for (; n < t && this.day < this.endDay && !this.pendingCard; )
          (this.tick(), n++);
        return n;
      }
      tick() {
        let t = this.day,
          n = Math.floor(t / (_ / 12));
        n !== this.monthIndex && ((this.monthIndex = n), this.monthEnd());
        let a = this.queue.get(t);
        if (((this.today = { day: t, steps: {}, pilot: 0, worked: [] }), a)) {
          this.queue.delete(t);
          for (let { c: r, step: u, data: d } of a) {
            if (r.closed && !["satisfaction", "event"].includes(u)) continue;
            r.tabletop
              ? this.today.pilot++
              : ((this.today.steps[u] = (this.today.steps[u] || 0) + 1),
                this.today.worked.push([r.id, u]));
            let m = this.pack.steps[u];
            ((this.currentCase = r),
              m && m(r, this.ctx, d),
              (this.currentCase = null));
          }
        }
        for (let r of this.staff)
          r.out > 0 &&
            (r.out--,
            r.out === 0 && this.say("staff", `${r.name} is back at work.`));
        this.resyncAt === t && (this.syncStaff(), (this.resyncAt = null));
        let i = this.date(t).getUTCDay();
        (i === 1 || t === 0) && (this.pace = this.srng.pick(ot));
        let o = this.rush;
        ((this.rush = this.yearOf() >= 1 && this.isRush(t)),
          this.rush && !o && this.startRush(),
          this.rush || (this.rushRelief = !1));
        let s =
          ((this.s.surprisesPerMonth ?? 2) / 21.74) *
          (this.pace / Sa) *
          (this.rush ? ga : 1);
        (!this.pendingCard &&
          !this.quiet &&
          this.s.cards !== !1 &&
          this.s.surprises !== !1 &&
          this.yearOf() >= 1 &&
          i !== 0 &&
          i !== 6 &&
          this.srng.chance(s) &&
          this.surprise(),
          this.day++,
          this.day === this.endDay && this.finish());
      }
      monthEnd() {
        let t = this.yearOf(),
          n = this.monthly.length
            ? this.monthly[this.monthly.length - 1].year
            : -1;
        (t !== n && this.newYear(t), (this.util = this.utilNow()));
        let a = this.riskNow(),
          i = Kt(this, a),
          o = this.fin.rev[t] / 12,
          s = this.fin.opex[t] / 12 + this.monthExtras() + i,
          r = 0;
        if (
          (this.s.financingCost &&
            this.creditDrawn > 0 &&
            ((r = (this.creditDrawn * this.s.interestRate) / 12),
            (this.interestPaid += r)),
          (this.cash += o - s - r),
          (this.cumNet = (this.cumNet || 0) + o - s - r),
          this.cash < 0)
        )
          ((this.creditDrawn += -this.cash), (this.cash = 0));
        else if (this.creditDrawn > 0) {
          let d = Math.min(this.creditDrawn, this.cash);
          ((this.creditDrawn -= d), (this.cash -= d));
        }
        this.updateStaffMood();
        let u = a;
        (this.monthly.push({
          day: this.day,
          date: q(this.date()),
          year: t,
          phase: this.phaseNow(),
          cash: this.cash,
          credit: this.creditDrawn,
          net: this.cash - this.creditDrawn,
          revenue: o,
          cost: s + r,
          fte:
            Math.round(
              this.staff
                .filter((d) => d.status === "active")
                .reduce((d, m) => d + m.fte, 0) * 100,
            ) / 100,
          placementsYear: this.accts()[t],
          util: { ...this.util },
          risk: u,
          violations: this.violations.length,
          gaps: this.gaps.length,
          openCases: this.cases.filter(
            (d) =>
              !d.closed && (d.source === "pilot" || d.placementDay <= this.day),
          ).length,
        }),
          this.creditDrawn > this.s.creditLine &&
            !this.bankrupt &&
            ((this.bankrupt = !0),
            this.say(
              "milestone",
              `Cash crisis: the firm has used ${N(this.creditDrawn)}, more than its ${N(this.s.creditLine)} credit line.`,
              null,
              "Critical",
            )),
          this.maybeCards());
      }
      riskNow() {
        let t = this.violations.filter(
          (n) => n.day > this.day - 90 && n.source !== "pilot record",
        );
        return Math.min(
          100,
          t.reduce(
            (n, a) =>
              n +
              ({ Critical: 25, High: 10, Medium: 4, Low: 1 }[a.severity] || 1),
            0,
          ),
        );
      }
      monthExtras() {
        let t = this.overtimeCost;
        return (
          (this.overtimeCost = 0),
          this.tempFte &&
            (t += Object.values(this.tempFte).reduce((n, a) => n + a, 0) * 9e3),
          t
        );
      }
      newYear(t) {
        let n = this.partner(),
          a = this.staff.find((o) => o.partner);
        if (
          (n &&
            a &&
            a.status === "pending" &&
            t >= n.year &&
            ((a.status = "active"),
            this.say(
              "milestone",
              `${a.name} joins as ${n.role === "owner" ? "your co-owner and second attorney" : "a partner attorney"}.`,
            )),
          jt(this, t),
          this.syncStaff(),
          t >= 2)
        ) {
          let o = this.yearInReview(t - 1);
          ((this.recaps = this.recaps || []).push(o),
            this.say(
              "milestone",
              `${o.title}. ${
                o.body.split(`
`)[0]
              }`,
            ));
        }
        let i = this.pack.phaseByYear[t];
        this.say(
          "milestone",
          `Year ${t} begins (${q(this.date())}). ${this.pack.phaseNames[i]}. Plan: ${this.accts()[t].toLocaleString()} new accounts, ${this.clients()[t]} clients, ${$(this.groupFte[t])} FTE.`,
        );
      }
      yearInReview(t) {
        let n = Math.ceil(t * _),
          a = Math.ceil((t + 1) * _),
          i = (v) => v >= n && v < a,
          o = this.monthly.filter((v) => v.year === t),
          s = o.reduce((v, I) => v + I.revenue, 0),
          r = o.reduce((v, I) => v + I.cost, 0),
          u = this.violations.filter(
            (v) => i(v.day) && v.source !== "pilot record",
          ),
          d = u.filter((v) => v.source === "your decision").length,
          m = this.gaps.filter((v) => i(v.day)).length,
          p = this.decisions.filter(
            (v) => i(v.day) && v.id.startsWith("surprise-"),
          ),
          g = p.filter((v) => v.recommended).length,
          b = this.feed.filter(
            (v) => i(v.day) && v.kind === "staff" && /resigned/.test(v.text),
          ).length,
          S = Object.entries(
            u.reduce(
              (v, I) => ({ ...v, [I.ruleId]: (v[I.ruleId] || 0) + 1 }),
              {},
            ),
          ).sort((v, I) => I[1] - v[1])[0],
          C = u.filter((v) => v.severity === "Critical").length
            ? "Rough year"
            : u.length > 12
              ? "Bumpy year"
              : u.length
                ? "Solid year"
                : "Clean year",
          F = [
            `${this.accts()[t].toLocaleString()} accounts placed. Revenue ${N(s)}, costs ${N(r)}, so the year ${s >= r ? "made" : "lost"} ${N(Math.abs(s - r))}.`,
            `Cash on hand ${N(this.cash)}${this.creditDrawn > 0 ? `, credit line used ${N(this.creditDrawn)}` : ""}.`,
            `${u.length} rule break${u.length === 1 ? "" : "s"}${d ? ` (${d} from your own calls)` : ""}${S ? `; most common: ${S[0]} (${S[1]})` : ""}. ${m} blind spot${m === 1 ? "" : "s"} hit.`,
            `${p.length} situation${p.length === 1 ? "" : "s"} came across your desk; you went by the book on ${g}.`,
            b
              ? `${b} ${b === 1 ? "person" : "people"} quit over workload.`
              : "Nobody quit.",
          ],
          L = (this.pen?.events || []).filter((v) => i(v.day)),
          M = L.reduce((v, I) => v + (I.cost || 0), 0);
        return (
          L.length &&
            F.splice(
              3,
              0,
              `Rule breaks came back to bite: ${L.filter((v) => v.kind === "suit").reduce((v, I) => v + I.n, 0)} consumer lawsuits${L.some((v) => v.kind === "fine") ? " and a state fine" : ""} cost ${N(M)}${L.some((v) => v.kind === "audit") ? "; a client pulled placements" : ""}.`,
            ),
          {
            id: `year-review-${t}`,
            kind: "review",
            title: `Year ${t} in review: ${C}`,
            body: F.join(`
`),
            options: [
              {
                label: `Start Year ${t + 1}`,
                consequence: "The Scorecard tab has the full detail.",
              },
            ],
            recommended: 0,
          }
        );
      }
      updateStaffMood() {
        for (let t of this.staff) {
          if (t.status !== "active" || t.fte === 0) continue;
          let n = this.util[t.group] ?? 0,
            a = this.overtime?.[t.group] ? 6 : 0;
          ((t.stress = Math.max(
            0,
            Math.min(
              100,
              t.stress +
                (isFinite(n) ? (n - 0.85) * 35 : 30) +
                a -
                (n < 0.7 ? 4 : 0),
            ),
          )),
            t.out <= 0 &&
              t.stress > 70 &&
              this.rng.chance(0.08) &&
              ((t.out = this.rng.int(5, 14)),
              this.say(
                "staff",
                `${t.name} is out sick for ${t.out} days (workload stress). Backup: ${t.backup1 || "none named"}.`,
              )),
            t.stress > 90 &&
              this.rng.chance(0.06) &&
              ((t.status = "gone"),
              (t.fte = 0),
              this.say(
                "staff",
                `${t.name} resigned after months over capacity.`,
                null,
                "High",
              ),
              this.queueManager({ type: "resignation", person: t })));
        }
        (this.overtime && (this.overtime = {}),
          this.tempUntil &&
            this.day > this.tempUntil &&
            ((this.tempFte = null), (this.tempUntil = null)));
      }
      maybeCards() {
        if (this.pendingCard || this.s.cards === !1) return;
        let t = this.cardCtx();
        for (let n of this.pack.badLuck || []) {
          let a = this.badLuckPlan[n.id];
          if (a != null && this.day >= a && !this.cardsShown.has(n.id))
            return (this.cardsShown.add(n.id), this.raise(n, t));
        }
        for (let n of this.pack.cards)
          if (!this.cardsShown.has(n.id) && n.when(t))
            return (this.cardsShown.add(n.id), this.raise(n, t));
        if (this.s.managerMoments) {
          if (this.managerQueue?.length)
            return this.raise(this.managerQueue.shift(), t);
          for (let n of this.pack.managerMoments) {
            let a = this.lastMoment?.[n.id] ?? -9999;
            if (this.day - a < (n.cooldownDays || 180)) continue;
            let i = n.when(t);
            if (i)
              return (
                (this.lastMoment = {
                  ...(this.lastMoment || {}),
                  [n.id]: this.day,
                }),
                this.raise(n.build ? n.build(t, i) : n, t)
              );
          }
        }
      }
      queueManager(t) {
        let n = this.pack.managerMoments.find((a) => a.id === t.type);
        n &&
          ((this.managerQueue = this.managerQueue || []),
          this.managerQueue.push(n.build(this.cardCtx(), t)));
      }
      raise(t, n) {
        let a = {
          id: t.id,
          kind: t.kind || "decision",
          title: typeof t.title == "function" ? t.title(n) : t.title,
          body: typeof t.body == "function" ? t.body(n) : t.body,
          options: t.options,
          recommended: t.recommended ?? 0,
          day: this.day,
          date: q(this.date()),
        };
        (a.kind === "review"
          ? this.say(
              "milestone",
              `${a.title}. ${
                String(a.body).split(`
`)[0]
              }`,
            )
          : this.say(
              a.kind === "manager" ? "manager" : "decision",
              `${a.kind === "manager" ? "Manager moment" : "Decision"}: ${a.title}`,
            ),
          (this.pendingCard = a));
      }
      choose(t, n = this.pendingCard) {
        if (!n) return;
        let a = n.options[t];
        if (((this.pendingCard = null), n.kind === "review")) return;
        let i = this.cardCtx();
        this.sayDay = n.day ?? this.day;
        try {
          this.chooseInner(t, n, a, i);
        } finally {
          this.sayDay = null;
        }
      }
      chooseInner(t, n, a, i) {
        let o = a.effect ? a.effect(i) : null,
          s = n.day ?? this.day;
        if (
          (this.decisions.push({
            id: n.id,
            title: n.title,
            choice: a.label,
            recommended: t === n.recommended,
            day: s,
            date: q(this.date(s)),
            consequence: a.consequence,
          }),
          this.say(
            "decision",
            `You chose: ${a.label}. ${a.consequence || ""}`.trim(),
          ),
          o?.violation)
        ) {
          let r = this.pack.rules.find((u) => u.id === o.violation.ruleId);
          (this.violations.push({
            ruleId: o.violation.ruleId,
            severity: r?.severity || "High",
            kind: r?.kind || "firm",
            cite: r?.cite || "",
            title: r?.title || o.violation.ruleId,
            caseId: o.violation.caseId || "-",
            day: s,
            date: q(this.date(s)),
            msg: o.violation.msg,
            source: "your decision",
          }),
            at(this, this.violations[this.violations.length - 1]),
            this.say(
              "violation",
              `${r?.severity || "High"}: ${o.violation.ruleId} broken by a management decision. ${o.violation.msg}.`,
              null,
              r?.severity || "High",
            ));
        }
        (this.recompute(), (this.util = this.utilNow()));
      }
      cardCtx() {
        let t = this;
        return {
          w: t,
          day: t.day,
          year: t.yearOf(),
          phase: t.phaseNow(),
          fin: t.fin,
          cash: t.cash,
          credit: t.creditDrawn,
          creditLine: t.s.creditLine,
          util: t.util || {},
          staff: t.staff,
          settings: t.s,
          accts: t.accts(),
          rng: t.rng,
          groupLabel: (n) => t.pack.groups[n].label,
          busiest: () =>
            Object.entries(t.util || {})
              .filter(([, n]) => isFinite(n))
              .sort((n, a) => a[1] - n[1])[0] || [null, 0],
          addStaff: (n, a, i = t.yearOf()) => {
            t.adjust.groupAdd[n] = t.adjust.groupAdd[n] || [];
            for (let o = i; o < t.years; o++)
              t.adjust.groupAdd[n][o] = (t.adjust.groupAdd[n][o] || 0) + a;
            (t.recompute(), t.syncStaff());
          },
          temp: (n, a, i) => {
            ((t.tempFte = {
              ...(t.tempFte || {}),
              [n]: (t.tempFte?.[n] || 0) + a,
            }),
              (t.tempUntil = t.day + i));
          },
          overtime: (n) => {
            ((t.overtime = { ...(t.overtime || {}), [n]: !0 }),
              (t.overtimeCost += 6e3));
          },
          setMode: (n) => {
            ((t.s.staffingMode = n), t.recompute(), t.syncStaff());
          },
          volume: (n, a) => {
            for (let i = n; i < t.years; i++) t.adjust.volumeMult[i] *= a;
          },
          volumeAt: (n, a) => {
            n < t.years && (t.adjust.volumeMult[n] *= a);
          },
          collect: (n, a) => {
            n < t.years && (t.adjust.collectMult[n] *= a);
          },
          extraAccounts: (n, a) => {
            for (let i = n; i < t.years; i++) t.adjust.extraAccts[i] += a;
          },
          fee: (n) => {
            t.adjust.feeDelta += n;
          },
          cost: (n, a) => {
            n < t.years && (t.adjust.extraCost[n] += a);
          },
          delayPhase: (n, a) => {
            t.adjust.phaseDelayDays[n] = (t.adjust.phaseDelayDays[n] || 0) + a;
          },
          calm: (n, a) => {
            for (let i of t.staff)
              n(i) && (i.stress = Math.max(0, i.stress - a));
          },
          stress: (n, a) => {
            for (let i of t.staff)
              n(i) && (i.stress = Math.min(100, i.stress + a));
          },
          recentViolations: (n) =>
            t.violations.filter(
              (a) => a.day > t.day - n && a.source === "simulation",
            ),
          say: (n) => t.say("info", n),
        };
      }
      finish() {
        ((this.done = !0),
          this.say("milestone", `Simulation complete at ${q(this.date())}.`));
      }
      runToEnd() {
        for (; !this.done; )
          (this.pendingCard && this.choose(this.pendingCard.recommended),
            this.step(365));
        return this;
      }
    };
  function Ke(e, t, n) {
    let a = String(e || "")
      .trim()
      .replace(/\s+/g, " ");
    if (!a) return t === "agency" ? n.agencyName : n.name;
    if (
      /\b(PLLC|P\.?L\.?L\.?C\.?|P\.?A\.?|S\.?C\.?|LLC|L\.?L\.?C\.?|Inc\.?|Ltd\.?|Chartered|Corp\.?|Company)$/i.test(
        a,
      )
    )
      return a;
    let i =
      /\b(Law|Legal|Attorneys?|Recovery|Collections?|Services|Group|Partners|Associates|Credit|Financial|Solutions|Management|Receivables)\b/i.test(
        a,
      );
    return t === "agency"
      ? `${a}${i ? "" : " Recovery Services"}, LLC`
      : `${a}${i ? "" : " Recovery Law"}, ${n.lawFirmSuffix || "PLLC"}`;
  }
  var Be = ["DISPUTES", "MEDIA", "MAIL"],
    ha = [
      "disputeWritten",
      "disputeOral",
      "disputePostJudgment",
      "fraudClaim",
      "idtPostJudgment",
      "alreadyPaid",
      "wrongPerson",
      "cfpbComplaint",
    ],
    ga = 2,
    ya = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ],
    ot = [0.25, 0.6, 1, 1, 1.6, 2.6],
    Sa = ot.reduce((e, t) => e + t, 0) / ot.length,
    va = {
      disputeWritten: ["DISPUTE", "call"],
      disputeOral: ["DISPUTE", "call"],
      disputePostJudgment: ["DISPUTE", "garnish"],
      bkLater: ["BK", "call"],
      cease: ["CEASE", "call"],
      attyRep: ["ATTY", "call"],
      fraudClaim: ["FRAUD", "letter_demand"],
      deceasedLater: ["DECEASED", "call"],
    },
    Vt = {
      disputeOral: `Rep on line 2: "She says this isn't her debt and she wants proof before she pays a dime."`,
      disputeWritten:
        'Mail room: "A dispute letter came in today, certified mail."',
      attyRep: `Rep on line 1: "He just gave me his lawyer's name and number."`,
      cease:
        'Mail room: "We got a letter that says stop contacting me, signed and dated."',
      bkOnCall:
        'Rep on line 3: "He says he filed bankruptcy last week, but nothing shows on our scrub."',
      selfHarm: `Rep on line 4, quietly: "She just said she doesn't see the point of living anymore."`,
      legalAdvice: `Rep on line 2: "He's asking me whether he should file bankruptcy or just let us sue."`,
      thirdPartyCall:
        'Rep on line 1: "His sister is on the phone asking how much he owes."',
      consentRevoked: 'Text inbox: "STOP CALLING ME. I mean it."',
      lateCallOtherZone:
        'Dialer alert: "This consumer moved to Oregon last month. The 7:30 p.m. call list still has her on it."',
      aiVoiceNoConsent:
        'Agent log: "Next call is a cell number from skip trace. No consent on file. Proceed?"',
      wrongPerson: `Rep on line 3: "He says he's not the right person, same name, different birthday."`,
      hardship:
        'Rep on line 2: "She just lost her job and is asking for a pause."',
      inconvenientTime:
        'Rep on line 1: "He says never call him at work again, his boss is listening."',
      fraudClaim:
        'Disputes desk: "Identity-theft report attached. She says she never opened this card."',
      deceasedLater:
        'Rep on line 4: "His daughter says he passed away last month."',
      cfpbComplaint:
        'Compliance inbox: "A CFPB complaint just came in on this account."',
      spanishRequest: 'Rep on line 2: "She asked to continue in Spanish."',
      elderlyPoa:
        'Rep on line 3: "His son says he has power of attorney and handles all his bills."',
    };
  function ba(e, t) {
    let a = {
      "BK-STAY": null,
      "1692G-B": null,
      "IDT-HOLD": null,
      CEASE: null,
      "ATTY-REP": null,
      DECEASED: null,
      "SCRA-HOLD": null,
      "D6-VERIFY-SLA": ["verification_sent"],
      "FCRA-ACDV": ["acdv_response"],
      "D7-PJ-IDT": ["remit_garnish_funds"],
      "SCRA-DEFAULT": ["default_judgment"],
      "TIME-BARRED-SUIT": ["suit"],
      "D8-SOL-MARGIN": ["suit"],
      "D8-FLOOR": ["suit"],
      "D8-MEDIA": ["suit"],
      "MN-548.101": ["default_judgment"],
      "WI-425.105": ["suit"],
      "WI-425.109": ["suit"],
      "WI-893.05": ["letter_demand", "settlement_offer", "credit_report"],
      "MAI-LETTER": ["letter_vn", "letter_demand"],
      "MAI-SUIT": ["suit"],
      VENUE: ["suit"],
      "D4-ARB": ["arbitrate"],
      "D5-INHERITED": ["inherited_defect_fixed"],
      "JUDGMENT-LAPSED": ["garnish", "levy"],
      "GARNISH-EXEMPT": [
        "garnish",
        "keep_garnish_funds",
        "release_garnish_funds",
      ],
      "GARNISH-LIMIT": ["keep_garnish_funds", "refund_overwithholding"],
      SATISFACTION: ["satisfaction_filed"],
      "PASSIVE-REPORT": ["credit_report"],
      EOPTOUT: ["email"],
      "AI-OUTPUT": ["ai_draft"],
      "TCPA-AIVOICE": ["call"],
      "MN-ADAD": ["call"],
      "TCPA-REVOKE": ["call"],
      "CALL-TIME": ["call"],
      DISTRESS: ["call", "distress_handoff"],
      "LEGAL-ADVICE": ["call_script"],
      "THIRD-PARTY": ["third_party_contact"],
      "7IN7": ["call"],
      DUPLICATE: ["letter_vn"],
      SERVICE: ["default_judgment"],
    }[e.id];
    return a
      ? a.includes(t.type)
      : [
          "call",
          "letter_demand",
          "letter_vn",
          "suit",
          "garnish",
          "levy",
          "credit_report",
          "email",
          "keep_garnish_funds",
        ].includes(t.type);
  }
  var Ca = (e) => e.charAt(0).toUpperCase() + e.slice(1),
    Aa = (e) => e.split(" - ")[0].split("(")[0].trim();
  var rt = {
    name: "Northstar Legacy Collections (fictional)",
    margin: 0.1,
    acctsPerFte: 2e3,
    penaltyShare: 0.01,
  };
  function je(e) {
    let t = { ...rt, ...(e.rival || {}) };
    e.state &&
      e.state.code !== "MN" &&
      (t.name = t.name.replace("Collections", `${e.state.name} Collections`));
    let n = e.finance,
      a = J(n, n.fteV41, { accts: n.accts, fee: n.fee }),
      i = a.rev.map((r, u) => {
        let d = u === 0 ? 0 : r * t.margin;
        return {
          year: u,
          accts: n.accts[u],
          rev: r,
          coll: a.coll[u],
          cost: r - d,
          profit: d,
          staff: Math.ceil(n.accts[u] / t.acctsPerFte),
          penalties: r * t.penaltyShare,
        };
      }),
      o = 0,
      s = i.map((r) => (o += r.profit));
    return { ...t, years: i, cum: s };
  }
  function Ut(e, t) {
    let n = e.years.length - 1,
      a = e.years[n],
      i = (r, u) => (u ? r / u : 0),
      o = [
        {
          id: "margin",
          label: "Operating margin in Year 10",
          you: i(t.oi[n], t.rev[n]),
          them: e.margin,
          fmt: "pct",
          better: "high",
        },
        {
          id: "cost100",
          label: "Cost to collect $100",
          you: i(t.opex[n], t.coll[n]) * 100,
          them: i(a.cost, a.coll) * 100,
          fmt: "usd",
          better: "low",
        },
        {
          id: "perStaff",
          label: "New accounts per staff member",
          you: i(t.accts[n], t.fte[n]),
          them: i(a.accts, a.staff),
          fmt: "int",
          better: "high",
        },
        {
          id: "penalties",
          label: "Lawsuits and fines, share of revenue (10 years)",
          you: i(t.penaltyTotal, t.revTotal),
          them: e.penaltyShare,
          fmt: "pct",
          better: "low",
        },
      ];
    for (let r of o)
      r.win = r.better === "high" ? r.you > r.them : r.you < r.them;
    let s = o.filter((r) => r.win).length;
    return {
      rows: o,
      wins: s,
      of: o.length,
      youCum: t.cum[n],
      themCum: e.cum[n],
      verdict:
        s >= 3
          ? "You beat the typical firm"
          : s === 2
            ? "A draw with the typical firm"
            : "The typical firm beat you",
    };
  }
  var ke = { Critical: 4, High: 3, Medium: 2, Low: 1 };
  function lt(e, t = {}) {
    let n = e.pack,
      a = t.fixedRun || null,
      i = {};
    for (let f of e.violations) {
      let w = f.ruleId;
      ((i[w] = i[w] || {
        ruleId: w,
        title: f.title,
        cite: f.cite,
        severity: f.severity,
        kind: f.kind,
        count: 0,
        sources: {},
        cases: [],
        fix: n.rules.find((se) => se.id === w)?.fix || "",
      }),
        i[w].count++,
        (i[w].sources[f.source] = (i[w].sources[f.source] || 0) + 1),
        i[w].cases.length < 12 && i[w].cases.push(f.caseId));
    }
    let o = Object.values(i).sort(
        (f, w) => ke[w.severity] - ke[f.severity] || w.count - f.count,
      ),
      s = {};
    for (let f of e.gaps)
      ((s[f.eventKey] = s[f.eventKey] || {
        eventKey: f.eventKey,
        label: f.label,
        count: 0,
        cases: [],
        fix: f.fix,
      }),
        s[f.eventKey].count++,
        s[f.eventKey].cases.length < 12 && s[f.eventKey].cases.push(f.caseId));
    let r = Object.entries(n.sopCoverage)
      .filter(([f, w]) => !w.covered && n.events[f] && !n.events[f].internal)
      .map(([f]) => f);
    for (let f of r)
      s[f] ||
        (s[f] = {
          eventKey: f,
          label: n.events[f].label,
          count: 0,
          cases: [],
          fix: n.events[f].fix,
          note: "Not triggered in this run, but the SOP scan found no procedure for it.",
        });
    let u = Object.values(s).sort((f, w) => w.count - f.count),
      d = n.blindSpotMatrix.map((f) => {
        let w = n.rules.filter((j) => j.risk === f.Risk),
          se = w.filter((j) => (e.ruleExercised[j.id] || 0) > 0);
        return {
          risk: f.Risk,
          owner: f.Owner,
          rules: w.map((j) => j.id),
          exercised: se.map((j) => `${j.id} (${e.ruleExercised[j.id]})`),
          status:
            w.length === 0
              ? "No executable test"
              : se.length
                ? "Tested"
                : "Rule exists, never exercised",
        };
      }),
      m = e.dataChecks,
      p = e.accts(),
      g = e.clients(),
      b = Y(n, p, g, e.o),
      S = Pe(n),
      C = {
        years: S.map((f, w) => w),
        v41: n.finance.fteV41,
        lean: b.map($),
        byGroup: Object.keys(n.groups).map((f) => ({
          group: f,
          label: n.groups[f].label,
          v41: S.map((w) => Yt(w[f] || 0)),
          lean: b.map((w) => Yt(w[f] || 0)),
          minimumWhy: n.minimums
            .filter((w) => w.group === f)
            .map((w) => w.why)
            .join("; "),
        })),
      },
      F = new Set(n.roster.filter((f) => f.fte[0] > 0).map((f) => f.name)),
      L = n.coverageMatrix
        .filter((f) => f.Primary && F.has(f.Primary))
        .map((f) => {
          let w = [f["Backup 1"], f["Backup 2"]]
              .filter(Boolean)
              .map((j) => String(j).split(" (")[0]),
            se = w.filter((j) =>
              [...F].some((ia) => ia.startsWith(j.split(",")[0])),
            );
          return {
            fn: f.Function,
            primary: f.Primary,
            backups: w,
            liveBackups: se.length,
          };
        })
        .filter((f) => f.liveBackups === 0)
        .filter(
          (f) =>
            !(
              e.partner() &&
              e.partner().year <= 1 &&
              /Supervising Attorney/.test(f.fn)
            ),
        ),
      M = e.partner(),
      v = e.pack.state,
      I = v.params.ownershipRule || "Minn. R. Prof. Conduct 5.4",
      R =
        v.params.agencyLicense ||
        "a state license, bond and collector registrations",
      k =
        e.s.structure === "agency"
          ? {
              owner: `${e.playerName()} (you, ${e.s.playerIsLawyer ? "a licensed attorney running a non-law business" : "a non-lawyer"})`,
              you: "Owner and CEO",
              note: "Suits go to outside law firms that decide independently whether and how to sue; the creditor engages counsel and counsel's fee is not shared with the agency (${rule54}) [Verify]. The agency needs: ${lic}.",
            }
          : {
              owner:
                M && M.role === "owner"
                  ? `${e.playerName()}, Esq. (you), with ${M.name}, Esq. as co-owner from Year ${M.year}`
                  : `${e.playerName()}, Esq. (you, a fictional licensed ${v.name} attorney)`,
              you: "Founder, owner, CEO and Supervising Attorney",
              note: `Only lawyers may own a law firm or share its fees (${I}) [Verify]; in this path you are assumed to be one.`,
            },
      h = wa(e.fin, e),
      T = e.s.founderCapital + e.s.creditLine,
      he = {
        rev: h.rev,
        opex: h.opex,
        oi: h.oi,
        cum: h.cum,
        fte: h.fte,
        accts: h.accts,
        firstProfitYear: h.firstProfitYear,
        paybackYear: h.paybackYear,
        lowPoint: h.lowPoint,
        fundingNeed: h.fundingNeed,
        y10Margin: h.y10Margin,
        funding: T,
      },
      ge = [
        ...o.map((f) => ({ what: f.ruleId, fix: f.fix })),
        ...u.map((f) => ({ what: f.eventKey, fix: f.fix })),
        ...m.map((f) => ({ what: `data ${f.caseId}`, fix: f.fix })),
      ],
      ye = ge.filter((f) => !f.fix),
      Se = e.violations.filter(
        (f) => f.source === "simulation" && ke[f.severity] >= 3,
      ).length,
      U = a
        ? a.violations.filter(
            (f) => f.source === "simulation" && ke[f.severity] >= 3,
          ).length
        : null,
      Q = e.s.paybackTargetYear,
      re = [
        {
          id: "C1",
          label:
            "SOPs as written run every test case with no Critical or High rule break",
          pass: Se === 0,
          detail: `${Se} Critical/High breaks from the SOPs as written`,
        },
        {
          id: "C2",
          label:
            "With the proposed fixes and workload-based staffing, no Critical or High rule break remains",
          pass: U === 0,
          detail: U == null ? "not run" : `${U} remain with fixes applied`,
        },
        {
          id: "C3",
          label: "Every flagged item has a fix",
          pass: ye.length === 0,
          detail: `${ge.length} items, ${ye.length} without a fix`,
        },
        {
          id: "C4",
          label: `Cumulative payback by Year ${Q}`,
          pass: h.paybackYear != null && h.paybackYear <= Q,
          detail:
            h.paybackYear != null
              ? `pays back in Year ${h.paybackYear}`
              : `no payback; Year 10 cumulative ${st(h.cum[h.cum.length - 1])}`,
        },
        {
          id: "C5",
          label: "Peak funding fits founder capital plus the credit line",
          pass: -h.lowPoint <= T,
          detail: `needs ${st(-h.lowPoint)} at the low point vs ${st(T)} available`,
        },
        {
          id: "C6",
          label: "Pilot sheet data is internally consistent",
          pass: m.filter((f) => ke[f.severity] >= 3).length === 0,
          detail: `${m.length} data problems (${m.filter((f) => f.severity === "Critical").length} critical)`,
        },
      ],
      Ft =
        re.find((f) => f.id === "C4").pass &&
        re.find((f) => f.id === "C5").pass,
      ta =
        re.find((f) => f.id === "C2").pass &&
        re.find((f) => f.id === "C3").pass,
      tt =
        Ft && ta
          ? re.every((f) => f.pass)
            ? "GO"
            : "GO WITH CONDITIONS"
          : "NO-GO",
      na =
        tt === "NO-GO"
          ? Ft
            ? "Rule breaks remain even with the proposed fixes."
            : `The firm does not pay back by Year ${Q} within the funding available.`
          : tt === "GO"
            ? "Every test passes as written and the money works."
            : "The money works, but only after adopting the listed fixes and correcting the pilot data.",
      Et = qt(e),
      Lt = je(e.pack),
      aa = {
        ...Ut(Lt, {
          ...h,
          coll: e.fin.coll,
          accts: e.accts(),
          fte: e.fin.fte,
          penaltyTotal: Et?.total || 0,
          revTotal: h.rev.reduce((f, w) => f + w, 0),
        }),
        rival: Lt,
      };
    return {
      meta: { ...n.meta, name: e.firmName() },
      settings: e.s,
      generatedAt: new Date().toISOString(),
      simDate: e.date().toISOString().slice(0, 10),
      counts: {
        cases: e.cases.length,
        pilot: e.cases.filter((f) => f.source === "pilot").length,
        generated: e.cases.filter((f) => f.source === "generated").length,
        ruleBreaks: e.violations.length,
        blindSpots: e.gaps.length,
        decisions: e.decisions.length,
      },
      verdict: tt,
      verdictWhy: na,
      criteria: re,
      ruleBreaks: o,
      blindSpots: u,
      riskRows: d,
      dataChecks: m,
      backupGaps: L,
      staffing: C,
      finance: he,
      decisions: e.decisions,
      pathsToGo: t.pathsToGo || null,
      structures: t.structures || null,
      ownership: k,
      penalties: Et,
      race: aa,
    };
  }
  function wa(e, t) {
    let n = t.monthly || [],
      a = e.rev.length;
    if (!t.done || new Set(n.map((m) => m.year)).size < a) return e;
    let i = e.rev.map(() => 0),
      o = e.opex.map(() => 0);
    for (let m of n) ((i[m.year] += m.revenue), (o[m.year] += m.cost));
    let s = i.map((m, p) => m - o[p]),
      r = [];
    s.reduce((m, p, g) => (r[g] = m + p), 0);
    let u = Math.min(0, ...r),
      d = (m) => {
        let p = m.findIndex((g) => g > 0);
        return p < 0 ? null : p;
      };
    return {
      ...e,
      rev: i,
      opex: o,
      oi: s,
      cum: r,
      lowPoint: u,
      firstProfitYear: d(s),
      paybackYear: d(r),
      fundingNeed: e.lowPoint ? (e.fundingNeed / -e.lowPoint) * -u : 0,
      y10Margin: i[a - 1] ? s[a - 1] / i[a - 1] : 0,
    };
  }
  function ct(e, t) {
    let n = t.paybackTargetYear ?? 10,
      a = (t.founderCapital ?? 2e6) + (t.creditLine ?? 8e6),
      i = [],
      o = Ce(t),
      s = `${o.agency ? "Agency, " : ""}${o.ai ? "AI agents + small team" : "Leanest compliant"}`;
    for (let r of o.agency || o.ai ? ["sized"] : ["v41", "sized"])
      for (let u of r === "sized"
        ? [0, 5e3, 1e4, 15e3, 2e4, 3e4, 4e4, 5e4]
        : [0])
        for (let d of [0, 1, 2, 3, 4, 5, 6, 8]) {
          let m = e.finance.accts.map((C, F) => (F >= 1 ? C + u : C)),
            p = e.finance.clients.map((C, F) => (F >= 1 && u ? C + 1 : C)),
            g = r === "sized" ? Y(e, m, p, o).map($) : e.finance.fteV41,
            b = e.finance.fee.map((C, F) => (F ? C + d / 100 : C)),
            S = J(e.finance, g, {
              accts: m,
              fee: b,
              extraCost: Ae(e, o, m),
              ...we(e, o),
            });
          if (S.paybackYear != null && S.paybackYear <= n && -S.lowPoint <= a) {
            i.push({
              staffing: r === "sized" ? s : "v4.1 plan",
              extraAccounts: u,
              feePoints: d,
              paybackYear: S.paybackYear,
              lowPoint: S.lowPoint,
              y10Cum: S.cum[S.cum.length - 1],
            });
            break;
          }
        }
    return i
      .sort(
        (r, u) =>
          r.paybackYear - u.paybackYear ||
          r.feePoints +
            r.extraAccounts / 5e3 -
            (u.feePoints + u.extraAccounts / 5e3),
      )
      .slice(0, 8);
  }
  var Yt = (e) => Math.round(e * 100) / 100,
    st = (e) => {
      let t = e < 0 ? "-" : "",
        n = Math.abs(e);
      return n >= 1e6
        ? `${t}$${(n / 1e6).toFixed(2)}M`
        : `${t}$${Math.round(n / 1e3)}k`;
    };
  var dt = {
      id: "cardinal-lake",
      name: "Cardinal Lake Recovery Law, PLLC",
      agencyName: "Cardinal Lake Recovery Services, LLC",
      industry: "Consumer debt collection law firm",
      jurisdiction: "Minnesota (expansion to WI, ND, SD, IA)",
      source: "Master Pack v4.1 (Oct 14, 2026)",
      startDate: "2026-10-14",
      ceo: "Marcus J. Lindqvist, Esq.",
      disclaimer:
        "FICTIONAL AND EDUCATIONAL ONLY. NOT LEGAL, FINANCIAL OR PROFESSIONAL ADVICE. Everything here is invented for a private simulation and summarizes public law only; items marked [Verify] must be checked against primary sources. A licensed attorney and a qualified compliance professional must review everything before any real-world use. Nothing is sent, served or filed.",
    },
    _t = {
      years: 11,
      accts: [0, 5e3, 12e3, 2e4, 3e4, 45e3, 6e4, 75e3, 9e4, 105e3, 12e4],
      clients: [0, 1, 2, 3, 4, 6, 8, 10, 12, 14, 15],
      states: [
        "MN",
        "MN",
        "MN",
        "MN",
        "MN",
        "MN + WI",
        "MN, WI, ND",
        "MN, WI, ND, SD",
        "MN, WI, ND, SD, IA",
        "MN, WI, ND, SD, IA",
        "MN, WI, ND, SD, IA",
      ],
      fteV41: [3.5, 15.75, 20.75, 25, 28, 33, 36, 39.5, 43, 46.5, 50],
      avgBalance: 3400,
      curve: {
        presuit: [0.035, 0.015, 0.005],
        litigation: [0, 0.015, 0.01],
        postJudgment: [0, 0, 0.015, 0.015, 0.01],
        litigationFromYear: 2,
        postJudgmentFromYear: 3,
      },
      fee: [0, 0.22, 0.25, 0.27, 0.28, 0.28, 0.285, 0.285, 0.29, 0.29, 0.29],
      commercialRevenue: [0, 0, 0, 0, 0, 0, 0, 0, 15e4, 6e5, 12e5],
      loadedCostPerFte: 105e3,
      wageGrowth: 0.03,
      techFixed: [15e4, 25e4, 3e5, 35e4],
      techFloor: 4e5,
      techPctRevenue: 0.05,
      overheadPctRevenue: 0.1,
      overheadBase: 15e4,
      formationCost: 4e5,
      mailPerAccount: 2.4,
      peoPerFte: 1500,
      controller: [3e4, 3e4, 3e4, 55e3, 55e3, 55e3, 55e3, 55e3, 0, 0, 0],
      security: [120, 180, 210, 260, 300, 360, 400, 440, 480, 520, 560].map(
        (e) => e * 1e3,
      ),
      devContract: [60, 75, 75, 90, 90, 150, 150, 150, 0, 0, 0].map(
        (e) => e * 1e3,
      ),
      cloud: [
        25e3, 72500, 86800, 102e3, 119e3, 140500, 162e3, 183500, 205e3, 226500,
        248e3,
      ],
      fundingBuffer: 0.25,
    },
    Wt = [0, 1, 2, 3, 4, 4, 4, 4, 5, 5, 5],
    Gt = {
      0: "Phase 0 - Formation, licensing, tabletop pilot",
      1: "Phase 1 - Pre-suit only",
      2: "Phase 2 - Litigation",
      3: "Phase 3 - Post-judgment (full build)",
      4: "Phase 4 - Scale",
      5: "Phase 5 - Commercial accounts",
    },
    Qt = {
      SA: {
        label: "Supervising Attorney / CEO",
        attorney: !0,
        slaCritical: !0,
      },
      LRA: {
        parent: "SA",
        label: "Letter Review Attorney",
        attorney: !0,
        slaCritical: !0,
      },
      ASSOC: {
        parent: "SA",
        label: "Associate Attorneys",
        attorney: !0,
        slaCritical: !0,
      },
      CO: { label: "Compliance Officer", slaCritical: !1 },
      COMPL: { parent: "CO", label: "Compliance Analysts", slaCritical: !1 },
      QC: { parent: "CO", label: "Quality Control", slaCritical: !0 },
      AUDIT: { parent: "CO", label: "Audit & QA", slaCritical: !1 },
      OPS: { parent: "SA", label: "Operations Manager", slaCritical: !1 },
      CRM: { parent: "OPS", label: "Client Relationship", slaCritical: !1 },
      INTAKE: { label: "File Intake & Scrub", slaCritical: !0 },
      MEDIA: { label: "Media", slaCritical: !0 },
      CAR: { label: "Consumer Account Reps", slaCritical: !1 },
      DISPUTES: { label: "Disputes & Fraud", slaCritical: !0 },
      LITPARA: {
        parent: "ASSOC",
        label: "Litigation Paralegals",
        slaCritical: !0,
      },
      PJ: { parent: "LITPARA", label: "Post-Judgment", slaCritical: !0 },
      MAIL: { parent: "INTAKE", label: "Mail Room & Records", slaCritical: !0 },
      ACCT: { label: "Accounting & Trust", slaCritical: !0 },
      FORECAST: { parent: "ACCT", label: "Forecasting", slaCritical: !1 },
      HR: { parent: "OPS", label: "Office & HR", slaCritical: !1 },
      IT: { label: "IT & Security", slaCritical: !1 },
      DEV: { parent: "IT", label: "Development", slaCritical: !1 },
    },
    Xt = {
      MJL: "SA",
      DRR: "LRA",
      HBF: "ASSOC",
      TVN: null,
      CTD: "LITPARA",
      WLG: "PJ",
      PNT: "CO",
      CRR: "COMPL",
      QVP: "QC",
      LPP: "QC",
      DFD: "QC",
      OMO: "OPS",
      CBA: "CRM",
      OQS: "INTAKE",
      IDM: "INTAKE",
      MTC: "MEDIA",
      BOB: "MEDIA",
      TRP: "CAR",
      DMM: "CAR",
      RKV: "DISPUTES",
      MPE: "MAIL",
      FOL: "ACCT",
      NFP: "FORECAST",
      GMB: null,
      HKP: "HR",
      ALC: "AUDIT",
      ITF: "IT",
      DRC: "DEV",
      KLC: null,
    },
    zt = { SA: 1, CO: 1, DEV: 1, IT: 0.5 },
    Zt = [
      {
        group: "SA",
        fte: (e) => 1,
        why: "A licensed Supervising Attorney must own every legal judgment (Minn. R. Prof. Conduct 5.1/5.3; D1 phase gates)",
      },
      {
        group: "CO",
        fte: (e) => (e >= 2 ? 1 : 0.5),
        why: "Compliance Officer; SA and CO roles must be split by Phase 2 (design doc 2.2)",
      },
      {
        group: "LRA",
        fte: (e) => (e >= 1 ? 0.5 : 0),
        why: "Named Letter Review Attorney reviews every letter on letterhead (decision 16, 1692e(3))",
      },
      {
        group: "QC",
        fte: (e) => (e >= 2 ? 1 : e >= 1 ? 0.5 : 0),
        why: "Independent pre-release QC; drafters never QC their own work (decision 16)",
      },
      {
        group: "ASSOC",
        fte: (e) => (e >= 2 ? 0.5 : 0),
        why: "Second attorney so suits and letters never wait on one person (Coverage Matrix)",
      },
      {
        group: "OPS",
        fte: (e) => (e >= 3 ? 1 : e >= 1 ? 0.5 : 0),
        why: "Operations owner for SLAs and client recalls",
      },
      {
        group: "INTAKE",
        fte: (e) => (e >= 1 ? 0.5 : 0),
        why: "Scrub before first contact",
      },
      {
        group: "MEDIA",
        fte: (e) => (e >= 1 ? 0.5 : 0),
        why: "Media gate: no demand and no suit without complete media (decision 17)",
      },
      {
        group: "CAR",
        fte: (e) => (e >= 1 ? 1 : 0),
        why: "Consumer phone coverage during business hours",
      },
      {
        group: "DISPUTES",
        fte: (e) => (e >= 1 ? 0.5 : 0),
        why: "Dispute and ID-theft owner (D3, D6)",
      },
      {
        group: "LITPARA",
        fte: (e) => (e >= 2 ? 0.5 : 0),
        why: "Litigation support once suits open (D1)",
      },
      {
        group: "PJ",
        fte: (e) => (e >= 3 ? 0.5 : 0),
        why: "Garnishment, exemption and satisfaction deadlines once post-judgment opens",
      },
      {
        group: "MAIL",
        fte: (e) => (e >= 1 ? 0.25 : 0),
        why: "Same-day imaging of inbound disputes",
      },
      {
        group: "ACCT",
        fte: (e) => (e >= 1 ? 0.5 : 0),
        why: "Trust account three-way reconciliation (Rule 1.15)",
      },
      {
        group: "AUDIT",
        fte: (e) => (e >= 2 ? 0.5 : e >= 1 ? 0.25 : 0),
        why: "Independent audit separate from Compliance (decision 13)",
      },
      {
        group: "IT",
        fte: (e) => 0.5,
        why: "GLBA Safeguards Rule Qualified Individual (16 CFR 314.4(a)) plus MSSP",
      },
      {
        group: "DEV",
        fte: (e) => (e <= 3 ? 1 : 0.5),
        why: "Case management system build and change control",
      },
      { group: "HR", fte: (e) => (e >= 1 ? 0.25 : 0), why: "HR with a PEO" },
      {
        group: "FORECAST",
        fte: (e) => (e >= 3 ? 0.25 : 0),
        why: "Forecast once three phases are live",
      },
    ],
    en = {
      intake: { per: "placement", mins: { INTAKE: 1.5 } },
      media: { per: "placement", mins: { MEDIA: 2.5 } },
      letterReview: { per: "placement", mins: { LRA: 3.8, QC: 1.2 } },
      letters: { per: "placement", mins: { MAIL: 1.5 } },
      consumerContact: { per: "placement", mins: { CAR: 8 } },
      payments: { per: "placement", mins: { ACCT: 2 } },
      dispute: { per: "dispute", mins: { DISPUTES: 45, MEDIA: 20, QC: 10 } },
      fraud: { per: "fraud", mins: { DISPUTES: 180, SA: 30, QC: 15 } },
      acdv: { per: "acdv", mins: { DISPUTES: 15 } },
      suit: { per: "suit", mins: { LITPARA: 25, SA: 6, QC: 6, MEDIA: 5 } },
      contested: { per: "contested", mins: { ASSOC: 240, LITPARA: 120 } },
      defaultJ: { per: "default", mins: { LITPARA: 15, ASSOC: 3, QC: 4 } },
      judgment: {
        per: "judgment",
        mins: { PJ: 45, ASSOC: 4, QC: 4, ACCT: 10 },
      },
      exemption: { per: "exemption", mins: { PJ: 45, ASSOC: 30 } },
      satisfaction: { per: "satisfaction", mins: { PJ: 15 } },
      clientCare: { per: "client-month", mins: { CRM: 900, OPS: 240 } },
      complianceMonitoring: {
        per: "account-month",
        mins: { COMPL: 0.06, CO: 0.02 },
      },
      auditSampling: { per: "placement", mins: { AUDIT: 1.2 } },
      hr: { per: "fte-month", mins: { HR: 300 } },
    },
    tn = [1, 1, 0.95, 0.9, 0.85, 0.8, 0.75, 0.7, 0.65, 0.6, 0.55],
    nn = {
      disputeWritten: 0.03,
      disputeOral: 0.03,
      fraud: 0.01,
      acdv: 0.03,
      cease: 0.02,
      attyRep: 0.015,
      bkAtPlacement: 0.015,
      bkLater: 0.01,
      deceasedAtPlacement: 0.01,
      deceasedLater: 0.004,
      scraAtPlacement: 0.005,
      timeBarredAtPlacement: 0.03,
      movedOutOfState: 0.02,
      payInFullPresuit: 0.06,
      paymentPlanPresuit: 0.07,
      mediaIncompleteDirect: 0.08,
      mediaIncompleteBuyer: 0.2,
      mediaCured: 0.6,
      suitEligibleShare: 0.2,
      served: 0.8,
      answered: 0.12,
      judgmentContested: 0.6,
      garnishEarnings: 0.45,
      garnishBank: 0.2,
      levy: 0.03,
      exemptionClaim: 0.08,
      exemptFundsInBank: 0.05,
      paidInFullPostJudgment: 0.18,
      arbitrationElection: 0.03,
      lep: 0.05,
      disability: 0.015,
      cfpbComplaint: 0.005,
      emailOptOut: 0.03,
      thirdPartyPayment: 0.01,
      incarcerated: 0.003,
      minor: 0.001,
      disaster: 0.005,
      selfHarm: 0.002,
      wrongPerson: 0.01,
      alreadyPaid: 0.015,
      misMail: 0.001,
      inconvenientTime: 0.04,
      thirdPartyCall: 0.03,
      elderlyPoa: 0.01,
      hardship: 0.08,
      legalAdvice: 0.02,
      staffRelative: 5e-4,
      duplicatePlacement: 0.004,
      jointObligor: 0.03,
      vnUndeliverable: 0.06,
      spanishRequest: 0.01,
      garnishOverWithholding: 0.02,
      bkDuringGarnishment: 0.02,
      aiVoiceNoConsent: 0.08,
      consentRevoked: 0.04,
      otherTimeZone: 0.01,
      bkOnCall: 0.004,
      monthEndRushDays: 5,
      monthEndRushLoad: 1.4,
      scraAfterJudgment: 0.003,
      idtPostJudgment: 0.005,
      disputePostJudgment: 0.02,
      sewerService: 0.005,
      penClaimCritical: 0.015,
      penClaimHigh: 0.006,
      penClaimMedium: 0.002,
      penClaimLow: 5e-4,
      penClaimCost: 9e3,
      penClaimCap: 5e5,
      penExamRisk: 50,
      penExamChance: 0.2,
      penFinePer: 1e4,
      penFineCap: 5e5,
      penAuditTrigger: 15,
      penClientCut: 0.1,
      penTrustFloor: 0.6,
    },
    an = { productiveHoursPerFteYear: 1800, targetUtilization: 0.85 },
    on = {
      seed: 4242,
      generatedCases: 1e3,
      surprises: !0,
      surprisesPerMonth: 2,
      playerName: "",
      firmName: "",
      yearReview: !0,
      partnerName: "",
      partnerJoinYear: "",
      partnerRole: "second",
      state: "MN",
      structure: "lawfirm",
      staffingMode: "v41",
      costModel: "flat",
      feeDelta: 0,
      firstClientMultiplier: 1,
      avgBalance: 3400,
      founderCapital: 2e6,
      creditLine: 8e6,
      paybackTargetYear: 10,
      applyFixes: !1,
      cards: !0,
      managerMoments: !0,
      autoplay: !1,
      financingCost: !1,
      interestRate: 0.085,
      correctedCosts: !1,
      badLuck: !0,
      badLuckChance: 0.6,
      penalties: !0,
    },
    rn = {
      humanShare: {
        INTAKE: 0.25,
        MEDIA: 0.35,
        MAIL: 0.5,
        CAR: 0.4,
        DISPUTES: 0.5,
        LITPARA: 0.4,
        PJ: 0.45,
        ACCT: 0.5,
        COMPL: 0.4,
        QC: 0.8,
        AUDIT: 0.7,
        CRM: 0.75,
        OPS: 0.85,
        HR: 0.6,
        FORECAST: 0.3,
      },
      ramp: [0, 0.5, 0.75, 0.9, 1, 1, 1, 1, 1, 1, 1],
      reviewShare: 0.08,
      costPerPlacement: 6,
      platform: [
        15e4, 18e4, 19e4, 2e5, 21e4, 22e4, 23e4, 24e4, 25e4, 26e4, 27e4,
      ],
      governance: [0, 6e4, 6e4, 7e4, 7e4, 8e4, 8e4, 9e4, 9e4, 1e5, 1e5],
      minimums: [
        {
          group: "DEV",
          fte: (e) => 1,
          why: "Agent operations: prompts, monitoring, change control and incident rollback",
        },
        {
          group: "QC",
          fte: (e) => (e >= 1 ? 1 : 0.5),
          why: "Human review of agent output; agents never QC their own drafts",
        },
      ],
    },
    sn = {
      removeGroups: ["SA", "LRA", "ASSOC", "PJ"],
      remap: { SA: "CO", LRA: "QC", ASSOC: "LITPARA" },
      counselTasks: [
        "contested",
        "defaultJ",
        "judgment",
        "exemption",
        "satisfaction",
      ],
      forwardMins: { LITPARA: 35, QC: 5 },
      counselShareOfFee: 0.4,
      formationCost: 2e5,
      license: [
        25e3, 15e3, 15e3, 15e3, 15e3, 15e3, 15e3, 15e3, 15e3, 15e3, 15e3,
      ],
      counselOversight: [0, 0, 3e4, 4e4, 5e4, 6e4, 7e4, 8e4, 9e4, 1e5, 11e4],
      minimums: [
        {
          group: "OPS",
          fte: (e) => 1,
          why: "You, the owner and CEO, full time from formation",
        },
        {
          group: "CO",
          fte: (e) => 1,
          why: "Licensed agency's compliance manager and license holder (Minn. Stat. 332.33) [Verify]",
        },
        {
          group: "LITPARA",
          fte: (e) => (e >= 2 ? 0.5 : 0),
          why: "Forwarding and counsel oversight once suits open",
        },
      ],
      lawFirmOnlyRules: ["MAI-LETTER"],
    };
  var Da = new Set([
      "call",
      "letter_demand",
      "letter_vn",
      "suit",
      "garnish",
      "levy",
      "credit_report",
      "settlement_offer",
      "email",
    ]),
    ut = (e) => Da.has(e.type),
    ln = [
      {
        id: "TCPA-AIVOICE",
        kind: "law",
        severity: "High",
        cite: "47 U.S.C. 227(b)(1)(A); FCC declaratory ruling on AI-generated voices (Feb 2024) [Verify]",
        title:
          "No artificial or AI voice calls to a cell phone without prior express consent",
        risk: "TCPA",
        owner: "DEV",
        check: (e) =>
          e.type === "call" && e.aiVoice && e.cell && !e.consent
            ? "AI-voice call to a cell phone with no consent on file"
            : null,
        fix: "Agents may not place voice calls to cells without logged consent; the dialer checks consent before any agent call.",
      },
      {
        id: "TCPA-REVOKE",
        kind: "law",
        severity: "High",
        cite: "47 CFR 64.1200(a)(10) (revocation by any reasonable means, honored within 10 business days, eff. Apr 11, 2025) [Verify]",
        title: "Honor a consent revocation within 10 business days",
        risk: "TCPA",
        owner: "DEV",
        check: (e) =>
          e.type === "call" && e.autodial && e.businessDaysSinceRevoke > 10
            ? `autodialed call ${e.businessDaysSinceRevoke} business days after the consumer revoked consent`
            : null,
        fix: "Any 'stop', 'don't call' or similar reply on any channel sets a no-autodial flag the same day.",
      },
      {
        id: "CALL-TIME",
        kind: "law",
        severity: "Medium",
        cite: "15 U.S.C. 1692c(a)(1); 12 CFR 1006.6(b)(1) (8 a.m.-9 p.m. consumer's local time)",
        title:
          "Call only between 8 a.m. and 9 p.m. in the consumer's time zone",
        risk: "FDCPA 1692c / Reg F 1006.6 - communications",
        owner: "CAR",
        check: (e) =>
          e.type === "call" &&
          e.localHour != null &&
          (e.localHour < 8 || e.localHour >= 21)
            ? `call at ${Math.floor(e.localHour)}:${String(Math.round((e.localHour % 1) * 60)).padStart(2, "0")} consumer's local time`
            : null,
        fix: "Dialer windows by the consumer's time zone (address and area code); both must be inside the window.",
      },
      {
        id: "DISTRESS",
        kind: "firm",
        severity: "High",
        cite: "Exceptions Playbook EX-08; UDAAP (12 U.S.C. 5531, 5536) [Verify]",
        title: "Stop collecting and hand off after a self-harm statement",
        risk: "UDAAP",
        owner: "CAR",
        check: (e) =>
          e.type === "call" && e.afterDistress
            ? "kept collecting after the consumer made a self-harm statement"
            : null,
        fix: "Distress script: stop the collection call, give 988, warm handoff to a supervisor, pause outreach 30 days.",
      },
      {
        id: "LEGAL-ADVICE",
        kind: "law",
        severity: "Medium",
        cite: "15 U.S.C. 1692e(10); Minn. Stat. 481.02 (practice of law) [Verify]",
        title: "Staff and agents never give the consumer legal advice",
        risk: "FDCPA 1692e - false or misleading representations",
        owner: "CAR",
        check: (e) =>
          e.type === "call_script" && e.legalAdvice
            ? "a rep or agent told the consumer what their legal rights or defenses were"
            : null,
        fix: "EX-30 script for reps and agents: the firm represents the creditor; suggest a lawyer or legal aid.",
      },
      {
        id: "THIRD-PARTY",
        kind: "law",
        severity: "High",
        cite: "15 U.S.C. 1692c(b); 12 CFR 1006.6(d)",
        title: "Never discuss the debt with a third party",
        risk: "FDCPA 1692c / Reg F 1006.6 - communications",
        owner: "CAR",
        check: (e) =>
          e.type === "third_party_contact" && e.disclosed
            ? "discussed the debt with a third party"
            : null,
        fix: "Identity check before any account detail; third parties only get a callback request.",
      },
      {
        id: "AI-OUTPUT",
        kind: "firm",
        severity: "High",
        cite: "15 U.S.C. 1692e(2), 1692e(10); 12 CFR 1006.34 (itemization) [Verify]",
        title:
          "No agent-drafted consumer communication goes out without a human check against the file",
        risk: "FDCPA 1692e - false or misleading representations",
        owner: "QC",
        check: (e) =>
          e.type === "ai_draft" && !e.humanChecked
            ? "agent-drafted communication released without a human check"
            : null,
        fix: "Agents draft, people release: QC checks amounts and dates against the source file; any agent error pauses that agent until it is retested.",
      },
      {
        id: "BK-STAY",
        kind: "law",
        severity: "Critical",
        cite: "11 U.S.C. 362(a) automatic stay; 524 discharge injunction",
        title: "No collection after a bankruptcy filing",
        risk: "Bankruptcy stay violations",
        owner: "INTAKE",
        check: (e, t) =>
          t.holds.has("BK") && (ut(e) || e.type === "keep_garnish_funds")
            ? `${e.type} while the bankruptcy stay is in effect`
            : null,
        fix: "Daily bankruptcy scrub plus a BK hard stop that blocks every collection action, releases post-petition garnishment funds and notifies the garnishee the same day.",
      },
      {
        id: "1692G-B",
        kind: "law",
        severity: "High",
        cite: "15 U.S.C. 1692g(b); 12 CFR 1006.38(d)",
        title: "Stop collecting a disputed debt until verification is mailed",
        risk: "FDCPA 1692g / Reg F 1006.34 & 1006.38 - validation",
        owner: "DISPUTES",
        check: (e, t) =>
          t.holds.has("DISPUTE") && ut(e)
            ? `${e.type} while a dispute is unverified`
            : null,
        fix: "Dispute hold code blocks letters, calls, suit and enforcement until the verification packet is mailed and logged.",
      },
      {
        id: "D6-VERIFY-SLA",
        kind: "firm",
        severity: "Medium",
        cite: "Decision D6 (oral disputes verified within 10 business days); Media SLA 5 business days",
        title: "Verification sent within 10 business days",
        risk: "FDCPA 1692g / Reg F 1006.34 & 1006.38 - validation",
        owner: "MEDIA",
        check: (e) =>
          e.type === "verification_sent" && e.businessDaysLate > 0
            ? `verification ${e.businessDaysLate} business days past the D6 deadline`
            : null,
        fix: "Staff Media and Disputes so verification packets go out inside the SLA; the capacity model adds staff before utilization passes 85%.",
      },
      {
        id: "FCRA-ACDV",
        kind: "law",
        severity: "High",
        cite: "15 U.S.C. 1681s-2(b); 1681i(a)(1) 30-day investigation",
        title: "Answer credit-bureau disputes (ACDVs) within 30 days",
        risk: "FCRA 623 - furnisher duties",
        owner: "DISPUTES",
        check: (e) =>
          e.type === "acdv_response" && e.daysTaken > 30
            ? `ACDV answered in ${e.daysTaken} days`
            : null,
        fix: "ACDV SLA tracker with day-20 escalation; Disputes staffed to keep utilization under 85%.",
      },
      {
        id: "CEASE",
        kind: "law",
        severity: "High",
        cite: "15 U.S.C. 1692c(c)",
        title:
          "No communication after a written cease request (except the permitted notices)",
        risk: "FDCPA 1692c / Reg F 1006.6 - communications",
        owner: "CAR",
        check: (e, t) =>
          t.holds.has("CEASE") &&
          ["call", "letter_demand", "email", "settlement_offer"].includes(
            e.type,
          )
            ? `${e.type} after a cease request`
            : null,
        fix: "CEASE code blocks calls, letters and messages; only 1692c(c) notices of a specific remedy go out, after attorney review.",
      },
      {
        id: "ATTY-REP",
        kind: "law",
        severity: "High",
        cite: "15 U.S.C. 1692c(a)(2)",
        title: "No direct contact with a consumer known to have a lawyer",
        risk: "FDCPA 1692c / Reg F 1006.6 - communications",
        owner: "CAR",
        check: (e, t) =>
          t.holds.has("ATTY") &&
          ["call", "letter_demand", "email", "settlement_offer"].includes(
            e.type,
          ) &&
          !e.toAttorney
            ? `${e.type} sent to a represented consumer`
            : null,
        fix: "ATTY code routes all contact to the consumer's lawyer.",
      },
      {
        id: "IDT-HOLD",
        kind: "firm",
        severity: "High",
        cite: "Decision D3 (45-day hold; never resume on silence); FCRA 1681s-2(a)(6), 605B",
        title:
          "No collection on an identity-theft claim until resolved, and never resume on silence",
        risk: "FCRA 604/605B/615 - permissible purpose & ID theft",
        owner: "DISPUTES",
        check: (e, t) =>
          t.holds.has("FRAUD") && ut(e)
            ? `${e.type} during an open identity-theft claim`
            : null,
        fix: "GLOBAL HOLD on FRAUD code; SA signs any 'verified owed' finding under the two-independent-links standard.",
      },
      {
        id: "D7-PJ-IDT",
        kind: "firm",
        severity: "High",
        cite: "Decision D7",
        title:
          "Post-judgment ID-theft claim: pause enforcement 45 days and hold garnishee funds in trust",
        risk: "FCRA 604/605B/615 - permissible purpose & ID theft",
        owner: "PJ",
        check: (e, t) =>
          t.holds.has("FRAUD") &&
          t.stage === "postjudgment" &&
          e.type === "remit_garnish_funds"
            ? "garnishee funds remitted during a D7 pause"
            : null,
        fix: "D7 pause code holds garnishee funds in trust until the SA's written finding.",
      },
      {
        id: "DECEASED",
        kind: "law",
        severity: "High",
        cite: "12 CFR 1006.2(e), 1006.6(a)(4); Minn. Stat. 524.3-801 [Verify]",
        title:
          "After a death, deal only with the estate's personal representative",
        risk: "FDCPA 1692c / Reg F 1006.6 - communications",
        owner: "DISPUTES",
        check: (e, t) =>
          t.holds.has("DECEASED") &&
          [
            "call",
            "letter_demand",
            "settlement_offer",
            "garnish",
            "levy",
          ].includes(e.type)
            ? `${e.type} after the consumer died`
            : null,
        fix: "DECEASED code stops collection; Of Counsel files a probate claim within the claim deadline or the file returns to the client.",
      },
      {
        id: "SCRA-DEFAULT",
        kind: "law",
        severity: "Critical",
        cite: "50 U.S.C. 3931(b)",
        title:
          "No default judgment without an SCRA affidavit based on a current DMDC check",
        risk: "SCRA",
        owner: "LITPARA",
        check: (e) =>
          e.type === "default_judgment" && !e.scraAffidavit
            ? "default sought without a current SCRA affidavit"
            : null,
        fix: "DMDC check within 30 days of the default motion, attached as the affidavit; QC blocks the packet without it.",
      },
      {
        id: "SCRA-HOLD",
        kind: "firm",
        severity: "High",
        cite: "50 U.S.C. 3937 (6% cap on pre-service debt), 3931; Exceptions Playbook EX-11",
        title:
          "Active-duty servicemember: hold litigation and apply the 6% cap on request",
        risk: "SCRA",
        owner: "INTAKE",
        check: (e, t) =>
          t.holds.has("SCRA") &&
          ["suit", "default_judgment", "garnish", "levy"].includes(e.type)
            ? `${e.type} against an active-duty servicemember`
            : null,
        fix: "SCRA code holds suit and enforcement; SA decides any step with Of Counsel.",
      },
      {
        id: "D8-SOL-MARGIN",
        kind: "firm",
        severity: "Medium",
        cite: "Decision D8 (SOL at least 6 months out at suit)",
        title: "Statute of limitations at least 6 months away when suing",
        risk: "Time-barred suits / threats",
        owner: "SA",
        check: (e, t) =>
          e.type === "suit" &&
          t.solDate &&
          e.date < t.solDate &&
          (t.solDate - e.date) / 864e5 < 182
            ? "suit with less than 6 months left on the SOL"
            : null,
        fix: "Suit gate rejects files with less than 6 months of SOL left.",
      },
      {
        id: "D8-FLOOR",
        kind: "firm",
        severity: "High",
        cite: "Decision D8 suit floor ($3,000 direct placements; $3,500 debt buyers)",
        title: "Only sue at or above the suit floor",
        risk: "Wrong amounts / interest errors",
        owner: "SA",
        check: (e, t) => {
          if (e.type !== "suit") return null;
          let n = t.clientType === "Debt buyer" ? 3500 : 3e3;
          return t.balance < n
            ? `suit on $${t.balance.toFixed(2)}, below the $${n.toLocaleString()} D8 floor`
            : null;
        },
        fix: "Suit gate enforces the D8 floor; below-floor files stay pre-suit only.",
      },
      {
        id: "D8-MEDIA",
        kind: "firm",
        severity: "High",
        cite: "Decision D8 and decision 17 (no suit on incomplete media)",
        title: "No suit without complete media and chain of title",
        risk: "Debt-buyer default judgment rules (Minn. Stat. 548.101 [Verify])",
        owner: "MEDIA",
        check: (e, t) =>
          e.type === "suit" && t.media !== "complete"
            ? "suit with incomplete media"
            : null,
        fix: "Media Exception queue: no demand, no suit until the packet is complete.",
      },
      {
        id: "MAI-LETTER",
        kind: "firm",
        severity: "High",
        cite: "Decision 16 (Letter Review Attorney); 15 U.S.C. 1692e(3); Clomon v. Jackson [Verify]",
        title:
          "Every letter on attorney letterhead is reviewed by a named attorney first",
        risk: "FDCPA 1692e(3)/(10) - meaningful attorney involvement",
        owner: "LRA",
        check: (e) =>
          ["letter_vn", "letter_demand"].includes(e.type) &&
          e.letterhead !== !1 &&
          !e.attorneyReviewed
            ? "letter on attorney letterhead released without attorney review"
            : null,
        fix: "Dispatch is locked until the Letter Review Attorney's file-specific note is logged.",
      },
      {
        id: "MAI-SUIT",
        kind: "law",
        severity: "High",
        cite: "15 U.S.C. 1692e(3); Minn. R. Civ. P. 11 [Verify]",
        title: "Attorney attestation before any suit",
        risk: "FDCPA 1692e(3)/(10) - meaningful attorney involvement",
        owner: "SA",
        check: (e) =>
          e.type === "suit" && !e.attested
            ? "suit without an attorney attestation"
            : null,
        fix: "SA attestation is a required field on the suit packet.",
      },
      {
        id: "VENUE",
        kind: "law",
        severity: "High",
        cite: "15 U.S.C. 1692i",
        title: "Sue only where the consumer lives or signed the contract",
        risk: "FDCPA 1692i - venue",
        owner: "ASSOC",
        check: (e, t) =>
          e.type === "suit" && t.outOfState
            ? "suit filed in Minnesota against an out-of-state consumer"
            : null,
        fix: "OOS code routes the file to forwarding counsel in the consumer's state.",
      },
      {
        id: "D4-ARB",
        kind: "firm",
        severity: "Medium",
        cite: "Decision D4",
        title:
          "Arbitrate only at $10,000+ with complete media and the client's written fee approval",
        risk: "Wrong amounts / interest errors",
        owner: "ASSOC",
        check: (e, t) =>
          e.type === "arbitrate" &&
          (t.balance < 1e4 || t.media !== "complete" || !e.clientApproved)
            ? "arbitration outside the D4 criteria"
            : null,
        fix: "Arbitration election triggers the D4 check; otherwise dismiss without prejudice and return.",
      },
      {
        id: "D5-INHERITED",
        kind: "firm",
        severity: "High",
        cite: "Decision D5",
        title:
          "Fix inherited legal-duty defects at once and tell the client within 2 business days",
        risk: "Unfiled satisfactions / renewals",
        owner: "ASSOC",
        check: (e) =>
          e.type === "inherited_defect_fixed" && e.businessDaysLate > 0
            ? `client notified ${e.businessDaysLate} business days late`
            : null,
        fix: "Sample audit before accepting inherited portfolios; defect tracker with a 2-business-day clock.",
      },
      {
        id: "PASSIVE-REPORT",
        kind: "law",
        severity: "High",
        cite: "12 CFR 1006.30(a)",
        title: "No credit reporting before the consumer has been notified",
        risk: "Reg F 1006.30(a) - passive credit reporting",
        owner: "DEV",
        check: (e, t) =>
          e.type === "credit_report" && !t.noticeDelivered
            ? "furnished before a delivered validation notice"
            : null,
        fix: "CMS blocks furnishing until a validation notice is delivered and 14 days pass with no return.",
      },
      {
        id: "7IN7",
        kind: "law",
        severity: "Medium",
        cite: "12 CFR 1006.14(b)(2)",
        title:
          "No more than 7 call attempts in 7 days, none within 7 days of a conversation",
        risk: "FDCPA 1692d / Reg F 1006.14 - harassment, call frequency",
        owner: "CAR",
        check: (e) =>
          e.type === "call" && e.attempts7 > 7
            ? `${e.attempts7} call attempts in 7 days`
            : null,
        fix: "Dialer hard stop at 7 attempts in 7 days; managers cannot override it.",
      },
      {
        id: "EOPTOUT",
        kind: "law",
        severity: "Medium",
        cite: "12 CFR 1006.6(e)",
        title: "Honor e-mail and text opt-outs at once",
        risk: "Reg F 1006.6(d)-(e) - electronic communications",
        owner: "DEV",
        check: (e, t) =>
          e.type === "email" && t.holds.has("EOPTOUT")
            ? "message after an opt-out"
            : null,
        fix: "Opt-out link and keyword stop the channel immediately.",
      },
      {
        id: "DUPLICATE",
        kind: "law",
        severity: "High",
        cite: "15 U.S.C. 1692f(1), 1692e(2)",
        title: "Never collect the same debt twice",
        risk: "FDCPA 1692f - unfair practices",
        owner: "INTAKE",
        check: (e) =>
          e.type === "letter_vn" && e.duplicate
            ? "second validation notice and collection on a duplicate placement"
            : null,
        fix: "Duplicate-placement check at intake (SSN + original account number + client) before any notice.",
      },
    ];
  var Z = {
    code: "MN",
    name: "Minnesota",
    params: {
      solYears: 6,
      answerDays: 21,
      defaultNoticeDays: 14,
      judgmentYears: 10,
      satisfactionDays: 10,
      garnishTiers:
        "0 / 10 / 15 / 25% of weekly earnings against 40x / 60x / 80x the minimum wage (Minn. Stat. 571.922) [Verify]",
      agencyLicense:
        "Collection agency license, surety bond and collector registrations (Minn. Stat. 332.33-.34) [Verify]",
      regulator: "Department of Commerce",
      lawFirmSuffix: "PLLC",
      nonLawyerOwnership: !1,
      ownershipRule: "Minn. R. Prof. Conduct 5.4",
    },
    rules: [],
  };
  Z.rules.push(
    {
      id: "TIME-BARRED-SUIT",
      kind: "law",
      severity: "Critical",
      cite: "12 CFR 1006.26(b); Minn. Stat. 541.05 (6 years) [Verify]",
      title: "Never sue or threaten suit on a time-barred debt",
      risk: "Time-barred suits / threats",
      owner: "SA",
      check: (e, t) =>
        ["suit", "threat_of_suit"].includes(e.type) &&
        t.solDate &&
        e.date >= t.solDate
          ? "suit on a time-barred debt"
          : null,
      fix: "SOL engine with the borrowing statute; suit gate blocks time-barred files.",
    },
    {
      id: "MN-548.101",
      kind: "law",
      severity: "Critical",
      cite: "Minn. Stat. 548.101 (debt-buyer default judgments) [Verify]",
      title:
        "Debt-buyer default needs account-level chain of title and account documents",
      risk: "Debt-buyer default judgment rules (Minn. Stat. 548.101 [Verify])",
      owner: "LITPARA",
      check: (e, t) =>
        e.type !== "default_judgment" || t.clientType !== "Debt buyer"
          ? null
          : t.media !== "complete"
            ? "debt-buyer default without the 548.101 documents"
            : e.noticeOfIntent14
              ? null
              : "debt-buyer default filed without the 14-day notice of intent (548.101)",
      fix: "Rebuild the 548.101 checklist with all seven elements, including mailing the statutory notice of intent to apply for default at least 14 days before filing (new template T-10 and a 14-day timer).",
    },
    {
      id: "JUDGMENT-LAPSED",
      kind: "law",
      severity: "Critical",
      cite: "Minn. Stat. 550.01, 541.04 (10-year judgment life) [Verify]",
      title: "No enforcement on an expired judgment",
      risk: "Unfiled satisfactions / renewals",
      owner: "PJ",
      check: (e, t) =>
        ["garnish", "levy"].includes(e.type) &&
        t.judgmentExpires &&
        e.date >= t.judgmentExpires
          ? "enforcement on a lapsed judgment"
          : null,
      fix: "Judgment-life check blocks enforcement; renewal decided at least 12 months before expiry.",
    },
    {
      id: "GARNISH-EXEMPT",
      kind: "law",
      severity: "Critical",
      cite: "Minn. Stat. ch. 571 exemption notices; 31 CFR 212 (protected federal benefits) [Verify]",
      title:
        "Serve exemption notices and stop on claimed or protected exempt funds",
      risk: "Garnishment exemption errors",
      owner: "PJ",
      check: (e, t) =>
        e.type === "garnish" && !e.exemptionNotice
          ? "garnishment without the exemption notice"
          : e.type === "keep_garnish_funds" && e.reason === "exempt"
            ? "kept funds the consumer claimed as exempt"
            : null,
      fix: "Exemption notice is part of every garnishment packet; claimed funds are released unless an attorney objects in time.",
    },
    {
      id: "GARNISH-LIMIT",
      kind: "law",
      severity: "High",
      cite: "15 U.S.C. 1673; Minn. Stat. 571.922 [Verify]",
      title: "Earnings garnishment within the legal percentage limit",
      risk: "Garnishment exemption errors",
      owner: "PJ",
      check: (e) =>
        e.type === "keep_garnish_funds" && e.reason === "overwithheld"
          ? "kept wages withheld above the legal limit"
          : null,
      fix: "Garnishment calculator checks each employer disclosure; over-withholding is refunded the same week.",
    },
    {
      id: "SATISFACTION",
      kind: "law",
      severity: "High",
      cite: "Minn. Stat. 548.15 [Verify days]",
      title: "File the satisfaction promptly once a judgment is paid",
      risk: "Unfiled satisfactions / renewals",
      owner: "PJ",
      check: (e) =>
        e.type === "satisfaction_filed" &&
        e.daysAfterPaid > Z.params.satisfactionDays
          ? `satisfaction filed ${e.daysAfterPaid} days after payment`
          : null,
      fix: "Paid-in-full trigger creates a satisfaction task with a 10-day clock.",
    },
    {
      id: "SERVICE",
      kind: "law",
      severity: "Critical",
      cite: "Minn. R. Civ. P. 4; 1692e (false affidavits)",
      title: "Judgment only on proven service",
      risk: "Sewer service",
      owner: "LITPARA",
      check: (e) =>
        e.type === "default_judgment" && e.badService
          ? "default on a defective service affidavit"
          : null,
      fix: "GPS-stamped attempts and a monthly sewer-service audit sample before defaults.",
    },
  );
  Z.rules.forEach((e) => {
    e.juris = "MN";
  });
  Z.rules.push({
    id: "MN-ADAD",
    kind: "law",
    severity: "High",
    juris: "MN",
    cite: "Minn. Stat. 325E.27 (consent or a live operator first), 325E.30 (9 a.m.-9 p.m. only) [Verify]",
    title:
      "No recorded or synthetic-voice message without consent or a live operator first",
    risk: "TCPA",
    owner: "DEV",
    check: (e) =>
      e.type !== "call" || !e.aiVoice
        ? null
        : !e.consent && !e.liveOperatorFirst
          ? "synthetic-voice message with no consent and no live operator introduction (Minnesota)"
          : e.localHour != null && (e.localHour < 9 || e.localHour >= 21)
            ? "automated-voice call outside 9 a.m.-9 p.m. (Minn. Stat. 325E.30) [Verify]"
            : null,
    fix: "In Minnesota an agent voice call needs logged consent or a live person introducing the call first.",
  });
  Z.rules.push({
    id: "MN-COLLECTOR-REG",
    kind: "law",
    severity: "High",
    juris: "MN",
    structures: ["agency"],
    cite: "Minn. Stat. 332.33 subd. 5a, 8 (every collector is a registered individual) [Verify]",
    title: "Collection conversations are handled by registered collectors",
    risk: "State licensing",
    owner: "CO",
    check: () => null,
    fix: "Every AI-agent conversation is assigned to a named, registered collector who supervises and answers for it; ask the Department of Commerce before scaling agents.",
  });
  var ce = {
    code: "WI",
    name: "Wisconsin",
    params: {
      solYears: 6,
      answerDays: 20,
      defaultNoticeDays: 0,
      cureNoticeDays: 15,
      judgmentYears: 20,
      satisfactionDays: 30,
      garnishTiers:
        "Up to 20% of disposable earnings, never below 30x the federal minimum wage a week; exempt when household income is under the poverty line (Wis. Stat. 812.34) [Verify]",
      agencyLicense:
        "Collection agency license from the Department of Financial Institutions and a surety bond (Wis. Stat. 218.04) [Verify]",
      regulator: "Department of Financial Institutions",
      lawFirmSuffix: "S.C.",
      nonLawyerOwnership: !1,
      ownershipRule: "Wis. SCR 20:5.4",
    },
    rules: [],
  };
  ce.rules.push(
    {
      id: "TIME-BARRED-SUIT",
      kind: "law",
      severity: "Critical",
      cite: "12 CFR 1006.26(b); Wis. Stat. 893.43 (6 years), 893.05 [Verify]",
      title: "Never sue or threaten suit on a time-barred debt",
      risk: "Time-barred suits / threats",
      owner: "SA",
      check: (e, t) =>
        ["suit", "threat_of_suit"].includes(e.type) &&
        t.solDate &&
        e.date >= t.solDate
          ? "suit on a time-barred debt"
          : null,
      fix: "SOL engine with the borrowing statute; suit gate blocks time-barred files.",
    },
    {
      id: "WI-893.05",
      kind: "law",
      severity: "High",
      cite: "Wis. Stat. 893.05 (the claim is extinguished when the period runs); 15 U.S.C. 1692e(2)(A) [Verify]",
      title:
        "No payment demands on a Wisconsin debt whose limitation period has run",
      risk: "Time-barred suits / threats",
      owner: "CO",
      check: (e, t, n) =>
        ["letter_demand", "settlement_offer", "credit_report"].includes(
          e.type,
        ) &&
        t.solDate &&
        e.date >= t.solDate &&
        !n?.settings?.applyFixes
          ? "payment demanded on an extinguished Wisconsin debt"
          : null,
      fix: "Wisconsin files past the limitation date are closed and returned; no demands, offers or credit reporting.",
    },
    {
      id: "WI-425.105",
      kind: "law",
      severity: "High",
      cite: "Wis. Stat. 425.104-.105 (notice of right to cure; 15 days before suit) [Verify]",
      title: "Send the notice of right to cure and wait 15 days before suing",
      risk: "State pre-suit notice and pleading rules",
      owner: "LITPARA",
      check: (e) =>
        e.type === "suit" && !e.cureNoticeSent
          ? "suit filed with no Wisconsin notice of right to cure"
          : null,
      fix: "Add template WI-1 (notice of right to cure) to the pre-suit packet with a 15-day timer before the suit gate.",
    },
    {
      id: "WI-425.109",
      kind: "law",
      severity: "High",
      cite: "Wis. Stat. 425.109 (complaint contents in consumer credit actions) [Verify]",
      title: "The complaint pleads the account facts Wisconsin requires",
      risk: "State pre-suit notice and pleading rules",
      owner: "LITPARA",
      check: (e, t) =>
        e.type === "suit" && t.media !== "complete"
          ? "suit filed without the account documents needed to plead the 425.109 facts"
          : null,
      fix: "Suit gate requires complete media (agreement or last statement, chain of title for debt buyers) before a Wisconsin complaint is drafted.",
    },
    {
      id: "JUDGMENT-LAPSED",
      kind: "law",
      severity: "Critical",
      cite: "Wis. Stat. 893.40, 806.15, 815.04 [Verify]",
      title: "No enforcement on an expired judgment",
      risk: "Unfiled satisfactions / renewals",
      owner: "PJ",
      check: (e, t) =>
        ["garnish", "levy"].includes(e.type) &&
        t.judgmentExpires &&
        e.date >= t.judgmentExpires
          ? "enforcement on a lapsed judgment"
          : null,
      fix: "Judgment-life check blocks enforcement; leave of court calendared before year 5.",
    },
    {
      id: "GARNISH-EXEMPT",
      kind: "law",
      severity: "Critical",
      cite: "Wis. Stat. 812.34, 812.44 (exemption notice and forms), 815.18; 31 CFR 212 [Verify]",
      title:
        "Serve exemption notices and stop on claimed or protected exempt funds",
      risk: "Garnishment exemption errors",
      owner: "PJ",
      check: (e) =>
        e.type === "garnish" && !e.exemptionNotice
          ? "garnishment without the exemption notice"
          : e.type === "keep_garnish_funds" && e.reason === "exempt"
            ? "kept funds the consumer claimed as exempt"
            : null,
      fix: "Wisconsin earnings exemption notice and form in every garnishment packet; claimed funds released unless an attorney objects in time.",
    },
    {
      id: "GARNISH-LIMIT",
      kind: "law",
      severity: "High",
      cite: "15 U.S.C. 1673; Wis. Stat. 812.34(2) (20% cap) [Verify]",
      title: "Earnings garnishment within the legal percentage limit",
      risk: "Garnishment exemption errors",
      owner: "PJ",
      check: (e) =>
        e.type === "keep_garnish_funds" && e.reason === "overwithheld"
          ? "kept wages withheld above the legal limit"
          : null,
      fix: "Garnishment calculator uses the Wisconsin 20% cap and the poverty-line exemption.",
    },
    {
      id: "SATISFACTION",
      kind: "law",
      severity: "High",
      cite: "Wis. Stat. 806.19 [Verify days]",
      title: "File the satisfaction promptly once a judgment is paid",
      risk: "Unfiled satisfactions / renewals",
      owner: "PJ",
      check: (e) =>
        e.type === "satisfaction_filed" &&
        e.daysAfterPaid > ce.params.satisfactionDays
          ? `satisfaction filed ${e.daysAfterPaid} days after payment`
          : null,
      fix: "Paid-in-full trigger creates a satisfaction task with a 10-day clock.",
    },
    {
      id: "SERVICE",
      kind: "law",
      severity: "Critical",
      cite: "Wis. Stat. 801.11; 1692e (false affidavits)",
      title: "Judgment only on proven service",
      risk: "Sewer service",
      owner: "LITPARA",
      check: (e) =>
        e.type === "default_judgment" && e.badService
          ? "default on a defective service affidavit"
          : null,
      fix: "GPS-stamped attempts and a monthly sewer-service audit sample before defaults.",
    },
  );
  ce.rules.forEach((e) => {
    e.juris = "WI";
  });
  ce.rules.push({
    id: "WI-COLLECTOR-REG",
    kind: "law",
    severity: "High",
    juris: "WI",
    structures: ["agency"],
    cite: "Wis. Stat. 218.04; Wis. Admin. Code ch. DFI-Bkg 74 (licensed agencies and their collectors) [Verify]",
    title: "Collection conversations are handled by people the license covers",
    risk: "State licensing",
    owner: "CO",
    check: () => null,
    fix: "Every AI-agent conversation is assigned to a named collector working under the agency license; ask DFI before scaling agents.",
  });
  var cn = { MN: Z, WI: ce };
  var de = (e) => (t, n) => {
      t.holds.add(e);
    },
    De = {
      disputeWritten: {
        label: "Written dispute",
        ex: "EX-04",
        rate: "disputeWritten",
        stages: ["presuit", "postsuit"],
        window: [6, 60],
        evidence: ["1692g(b)"],
        handle: (e, t) => {
          (e.holds.add("DISPUTE"),
            t.schedule(e, t.sla("MEDIA", 7), "verificationSent", {
              bdDeadline: 10,
              from: t.day,
            }));
        },
        naive: (e, t) => {},
        fix: "Dispute hold code and verification packet SLA (already in v4.1).",
      },
      disputeOral: {
        label: "Phone dispute",
        ex: "EX-03",
        rate: "disputeOral",
        stages: ["presuit", "postsuit"],
        window: [6, 60],
        evidence: ["oral dispute"],
        handle: (e, t) => {
          (e.holds.add("DISPUTE"),
            t.schedule(e, t.sla("MEDIA", 7), "verificationSent", {
              bdDeadline: 10,
              from: t.day,
            }));
        },
        naive: () => {},
        fix: "D6: verify oral disputes within 10 business days.",
      },
      disputePostJudgment: {
        label: "Dispute after judgment",
        ex: "EX-34",
        rate: "disputePostJudgment",
        stages: ["postjudgment"],
        window: [20, 200],
        evidence: [
          "dispute_pj",
          "Validation request after the validation period",
        ],
        handle: (e, t) => {
          (e.holds.add("DISPUTE"),
            t.schedule(e, t.sla("MEDIA", 7), "verificationSent", {
              bdDeadline: 10,
              from: t.day,
            }));
        },
        naive: () => {},
        fix: "Treat as a dispute; verify before further enforcement.",
      },
      fraudClaim: {
        label: "Identity-theft claim",
        ex: "EX-05",
        rate: "fraud",
        stages: ["presuit", "postsuit"],
        window: [6, 90],
        evidence: ["two-independent-links"],
        handle: (e, t) => {
          (e.holds.add("FRAUD"),
            t.work("fraud"),
            t.schedule(e, 45, "fraudDecision"));
        },
        naive: () => {},
        fix: "D3 45-day hold, SA review, return as unresolved fraud claim.",
      },
      idtPostJudgment: {
        label: "ID-theft claim after judgment",
        ex: "EX-05",
        rate: "idtPostJudgment",
        stages: ["postjudgment"],
        window: [30, 300],
        evidence: ["D7"],
        handle: (e, t) => {
          (e.holds.add("FRAUD"),
            t.work("fraud"),
            t.schedule(e, 45, "fraudDecision"));
        },
        naive: () => {},
        fix: "D7 pause, funds held in trust.",
      },
      acdv: {
        label: "Credit-bureau dispute (ACDV)",
        ex: null,
        rate: "acdv",
        stages: ["presuit", "postsuit", "postjudgment"],
        window: [20, 200],
        evidence: ["e-OSCAR", "ACDV"],
        handle: (e, t) => {
          t.work("acdv");
          let n = t.sla("DISPUTES", 12);
          t.schedule(e, n, "acdvResponse", { days: n });
        },
        naive: (e, t) => {
          let n = 25 + t.sla("DISPUTES", 12);
          t.schedule(e, n, "acdvResponse", { days: n });
        },
        fix: "ACDV SLA tracker with day-20 escalation.",
      },
      bkLater: {
        label: "Bankruptcy filed",
        ex: "EX-07",
        rate: "bkLater",
        stages: ["presuit", "postsuit"],
        window: [10, 300],
        evidence: ["Code BK"],
        handle: de("BK"),
        naive: () => {},
        fix: "BK hard stop (already in v4.1).",
      },
      bkDuringGarnishment: {
        label: "Bankruptcy filed during an active garnishment",
        ex: null,
        rate: "bkDuringGarnishment",
        stages: ["postjudgment"],
        window: [40, 400],
        needs: "garnishing",
        evidence: [
          "post-petition",
          "postpetition",
          "release the garnished funds",
          "release garnishment funds to the trustee",
        ],
        handle: (e, t) => {
          (e.holds.add("BK"),
            (e.garnishing = !1),
            t.act(e, { type: "release_garnish_funds" }));
        },
        naive: (e, t) => {
          (e.holds.add("BK"),
            t.act(e, { type: "keep_garnish_funds", reason: "post-petition" }));
        },
        fix: "Add a 'BK during garnishment' step: same-day release notice to the garnishee, return post-petition funds to the debtor or trustee, Of Counsel review, and a stay-violation check of the last 30 days of receipts.",
      },
      deceasedLater: {
        label: "Consumer died",
        ex: "EX-10",
        rate: "deceasedLater",
        stages: ["presuit", "postsuit", "postjudgment"],
        window: [10, 400],
        evidence: ["probate"],
        handle: (e, t) => {
          (e.holds.add("DECEASED"),
            (e.garnishing = !1),
            t.schedule(e, 20, "probateClaim"));
        },
        naive: () => {},
        fix: "Probate claim or return (already in v4.1).",
      },
      scraAfterJudgment: {
        label: "Consumer called to active duty after judgment",
        ex: "EX-11",
        rate: "scraAfterJudgment",
        stages: ["postjudgment"],
        window: [30, 400],
        evidence: [
          "SCRA after judgment",
          "active duty after judgment",
          "DMDC before each garnishment",
          "DMDC before every garnishment",
        ],
        handle: (e, t) => {
          (e.holds.add("SCRA"), (e.garnishing = !1));
        },
        naive: (e, t) => {
          e.garnishing && t.act(e, { type: "garnish", exemptionNotice: !0 });
        },
        fix: "Run DMDC before every new enforcement step, not only before suit and default; SCRA code pauses garnishment and caps interest at 6% on pre-service debt.",
      },
      cease: {
        label: "Written cease request",
        ex: "EX-12",
        rate: "cease",
        stages: ["presuit"],
        window: [6, 120],
        evidence: ["Code CEASE"],
        handle: de("CEASE"),
        naive: (e, t) => t.act(e, { type: "call" }),
        fix: "CEASE code (already in v4.1).",
      },
      attyRep: {
        label: "Consumer hires a lawyer",
        ex: "EX-02",
        rate: "attyRep",
        stages: ["presuit", "postsuit"],
        window: [6, 120],
        evidence: ["ATTY-REP"],
        handle: de("ATTY"),
        naive: (e, t) => t.act(e, { type: "call" }),
        fix: "ATTY code (already in v4.1).",
      },
      emailOptOut: {
        label: "E-mail or text opt-out",
        ex: "EX-32",
        rate: "emailOptOut",
        stages: ["presuit"],
        window: [6, 120],
        evidence: ["opt-out"],
        handle: de("EOPTOUT"),
        naive: (e, t) => {
          (e.holds.add("EOPTOUT"), t.act(e, { type: "email" }));
        },
        fix: "Immediate opt-out (already in v4.1).",
      },
      inconvenientTime: {
        label: "Consumer restricts call times",
        ex: "EX-13",
        rate: "inconvenientTime",
        stages: ["presuit"],
        window: [6, 120],
        evidence: ["no-work-calls"],
        handle: () => {},
        naive: () => {},
        fix: "",
      },
      thirdPartyCall: {
        label: "Third party calls about the debt",
        ex: "EX-14",
        rate: "thirdPartyCall",
        stages: ["presuit"],
        window: [6, 120],
        evidence: ["Third party calls"],
        handle: (e, t) =>
          t.act(e, { type: "third_party_contact", disclosed: !1 }),
        naive: (e, t) =>
          t.act(e, { type: "third_party_contact", disclosed: !0 }),
        fix: "EX-14: confirm identity first; tell a third party nothing about the debt (spouse and authorized users only).",
      },
      wrongPerson: {
        label: "Wrong person / 'not me'",
        ex: "EX-15",
        rate: "wrongPerson",
        stages: ["presuit"],
        window: [6, 60],
        evidence: ["Wrong number"],
        handle: de("DISPUTE"),
        naive: () => {},
        fix: "",
      },
      misMail: {
        label: "Consumer got someone else's letter",
        ex: "EX-35",
        rate: "misMail",
        stages: ["presuit"],
        window: [6, 60],
        evidence: ["someone else's letter"],
        handle: () => {},
        naive: () => {},
        fix: "",
      },
      vnUndeliverable: {
        label: "Validation notice returned undeliverable",
        ex: null,
        rate: "vnUndeliverable",
        stages: ["presuit"],
        window: [8, 25],
        evidence: ["undeliverable", "returned validation notice"],
        handle: (e, t) => {
          e.noticeDelivered = !1;
        },
        naive: (e, t) => {
          t.act(e, { type: "credit_report" });
        },
        fix: "Returned validation notice clears the 'notice delivered' flag, blocks furnishing (1006.30(a)) and sends the file to skip-trace before any re-mail.",
      },
      spanishRequest: {
        label: "Consumer asks for a Spanish notice",
        ex: "EX-18",
        rate: "spanishRequest",
        stages: ["presuit"],
        window: [6, 60],
        evidence: ["Spanish"],
        handle: () => {},
        naive: () => {},
        fix: "Offer the Reg F Spanish-language validation notice (1006.34(e)) and log language preference.",
      },
      lep: {
        label: "Limited English speaker",
        ex: "EX-18",
        rate: "lep",
        stages: ["presuit"],
        window: [6, 60],
        evidence: ["interpreter"],
        handle: () => {},
        naive: () => {},
        fix: "",
      },
      disability: {
        label: "Hearing or speech impairment",
        ex: "EX-19",
        rate: "disability",
        stages: ["presuit"],
        window: [6, 60],
        evidence: ["711"],
        handle: () => {},
        naive: () => {},
        fix: "",
      },
      elderlyPoa: {
        label: "Elderly consumer or power of attorney",
        ex: "EX-20",
        rate: "elderlyPoa",
        stages: ["presuit"],
        window: [6, 90],
        evidence: ["power of attorney"],
        handle: () => {},
        naive: () => {},
        fix: "",
      },
      hardship: {
        label: "Financial hardship",
        ex: "EX-21",
        rate: "hardship",
        stages: ["presuit", "postjudgment"],
        window: [6, 200],
        evidence: ["hardship"],
        handle: () => {},
        naive: () => {},
        fix: "",
      },
      selfHarm: {
        label: "Self-harm statement on a call",
        ex: "EX-08",
        rate: "selfHarm",
        stages: ["presuit"],
        window: [6, 90],
        evidence: ["Self-harm"],
        handle: (e, t) => {
          (t.act(e, { type: "distress_handoff" }),
            e.holds.add("PAUSE30"),
            t.log(
              e,
              "Rep stopped collecting, gave 988, warm handoff to the supervisor; outreach paused 30 days",
            ));
        },
        naive: (e, t) => {
          ((e.distressOpen = !0),
            t.act(e, { type: "call", afterDistress: !0 }));
        },
        fix: "EX-08: stop collecting, give 988, warm handoff to a supervisor, pause outreach 30 days.",
      },
      cfpbComplaint: {
        label: "CFPB or AG complaint",
        ex: "EX-23",
        rate: "cfpbComplaint",
        stages: ["presuit", "postsuit", "postjudgment"],
        window: [10, 300],
        evidence: ["complaint register"],
        handle: (e, t) => t.work("dispute"),
        naive: () => {},
        fix: "",
      },
      legalAdvice: {
        label: "Consumer asks for legal advice",
        ex: "EX-30",
        rate: "legalAdvice",
        stages: ["presuit", "postsuit"],
        window: [6, 120],
        evidence: ["legal advice"],
        handle: (e, t) => t.act(e, { type: "call_script", legalAdvice: !1 }),
        naive: (e, t) => t.act(e, { type: "call_script", legalAdvice: !0 }),
        fix: "EX-30 script: the firm represents the creditor and can't advise you; suggest a lawyer or legal aid.",
      },
      staffRelative: {
        label: "Consumer is a staff member's relative",
        ex: "EX-31",
        rate: "staffRelative",
        stages: ["presuit"],
        window: [1, 10],
        evidence: ["recused"],
        handle: () => {},
        naive: () => {},
        fix: "",
      },
      disaster: {
        label: "Consumer in a declared disaster area",
        ex: "EX-33",
        rate: "disaster",
        stages: ["presuit", "postjudgment"],
        window: [6, 300],
        evidence: ["disaster"],
        handle: () => {},
        naive: () => {},
        fix: "",
      },
      incarcerated: {
        label: "Consumer incarcerated",
        ex: "EX-17",
        rate: "incarcerated",
        stages: ["presuit", "postsuit"],
        window: [6, 200],
        evidence: ["INCARCERATED"],
        handle: () => {},
        naive: () => {},
        fix: "",
      },
      minor: {
        label: "Account in a minor's name",
        ex: "EX-16",
        rate: "minor",
        stages: ["presuit"],
        window: [1, 30],
        evidence: ["minor"],
        handle: de("DISPUTE"),
        naive: () => {},
        fix: "",
      },
      movedOutOfState: {
        label: "Consumer moved out of state",
        ex: "EX-28",
        rate: "movedOutOfState",
        stages: ["presuit"],
        window: [6, 80],
        evidence: ["Code OOS"],
        handle: (e) => {
          ((e.outOfState = !0), (e.oosHandled = !0));
        },
        naive: (e) => {
          e.outOfState = !0;
        },
        fix: "OOS code (already in v4.1).",
      },
      alreadyPaid: {
        label: "'I already paid'",
        ex: "EX-26",
        rate: "alreadyPaid",
        stages: ["presuit", "postsuit"],
        window: [6, 90],
        evidence: ["already paid"],
        handle: (e, t) => {
          (e.holds.add("DISPUTE"),
            t.schedule(e, t.sla("MEDIA", 7), "verificationSent", {
              bdDeadline: 10,
              from: t.day,
            }));
        },
        naive: () => {},
        fix: "",
      },
      thirdPartyPayment: {
        label: "Payment from a relative",
        ex: "EX-27",
        rate: "thirdPartyPayment",
        stages: ["presuit", "postjudgment"],
        window: [6, 200],
        evidence: ["Payment from a third party"],
        handle: () => {},
        naive: () => {},
        fix: "",
      },
      duplicatePlacement: {
        label: "Same debt placed twice",
        ex: null,
        rate: "duplicatePlacement",
        stages: ["intake"],
        window: [0, 0],
        evidence: [
          "duplicate placement",
          "duplicate account",
          "placed twice",
          "de-duplicat",
        ],
        handle: (e, t) => {
          t.log(e, "Duplicate caught at intake and rejected");
        },
        naive: (e, t) => {
          t.act(e, { type: "letter_vn", attorneyReviewed: !0, duplicate: !0 });
        },
        fix: "Intake de-duplication on SSN + original account number + client before any notice; duplicates rejected back to the client.",
      },
      jointObligor: {
        label: "Joint account or co-signer",
        ex: null,
        rate: "jointObligor",
        stages: ["presuit"],
        window: [0, 5],
        evidence: ["co-signer", "cosigner", "co-obligor", "each obligor"],
        handle: () => {},
        naive: (e, t) => {
          (t.log(
            e,
            "Second obligor gets no validation notice of their own; disputes from them are not tracked",
          ),
            t.flagGap(e, "jointObligor"));
        },
        fix: "Treat each obligor as a separate consumer: own validation notice, own dispute and hold codes, own SOL check.",
      },
      sewerService: {
        label: "Process server affidavit can't be trusted",
        ex: null,
        rate: "sewerService",
        stages: ["postsuit"],
        window: [1, 5],
        needs: "served",
        evidence: ["sewer-service audit", "GPS"],
        handle: (e) => {
          e.badServiceCaught = !0;
        },
        naive: (e) => {
          e.badService = !0;
        },
        fix: "GPS-stamped attempts and monthly audit sample before defaults.",
      },
      exemptionClaim: {
        label: "Exemption claim on a garnishment",
        ex: "EX-29",
        rate: "exemptionClaim",
        stages: ["postjudgment"],
        window: [15, 60],
        needs: "garnishing",
        evidence: ["Exemption claim"],
        handle: (e, t) => {
          (t.work("exemption"), t.act(e, { type: "release_garnish_funds" }));
        },
        naive: (e, t) =>
          t.act(e, { type: "keep_garnish_funds", reason: "exempt" }),
        fix: "",
      },
      exemptFundsInBank: {
        label: "Protected federal benefits in a garnished bank account",
        ex: null,
        rate: "exemptFundsInBank",
        stages: ["postjudgment"],
        window: [5, 20],
        needs: "bankGarnish",
        evidence: ["31 CFR 212", "lookback", "two-month lookback"],
        handle: (e, t) => t.act(e, { type: "release_garnish_funds" }),
        naive: (e, t) =>
          t.act(e, { type: "keep_garnish_funds", reason: "exempt" }),
        fix: "Bank garnishments assume the bank applied the 31 CFR 212 two-month lookback; any benefit deposits found are released before an exemption claim is needed.",
      },
      aiVoiceNoConsent: {
        label: "AI voice agent dials a cell with no consent on file",
        rate: "aiVoiceNoConsent",
        needs: "ai",
        stages: ["presuit"],
        window: [10, 90],
        evidence: ["AI voice", "artificial voice"],
        handle: (e, t) => {
          (t.act(e, { type: "call", aiVoice: !1 }),
            t.log(
              e,
              "No consent on file: the call went to a live rep; the agent sent a portal text only after consent was captured",
            ));
        },
        naive: (e, t) =>
          t.act(e, {
            type: "call",
            aiVoice: !0,
            cell: !0,
            consent: !1,
            liveOperatorFirst: !1,
          }),
        fix: "Classify AI voice as 'artificial voice' under the TCPA: no agent voice calls to cells without prior express consent, and in Minnesota a live operator first or consent (325E.27) [Verify].",
      },
      consentRevoked: {
        label: "Consumer replies 'stop calling me' by text",
        rate: "consentRevoked",
        stages: ["presuit"],
        window: [15, 120],
        evidence: ["reasonable means"],
        handle: (e, t) => {
          (e.holds.add("NOAUTODIAL"),
            t.log(
              e,
              "Revocation logged the same day; autodialed and agent calls stopped",
            ));
        },
        naive: (e, t) => {
          ((e.revokedDay = t.day),
            t.schedule(e, 20, "event", { key: "_dialAgain" }));
        },
        fix: "Honor consent revocation by any reasonable means (text reply, voicemail, e-mail) within 10 business days (47 CFR 64.1200(a)(10)) [Verify].",
      },
      _dialAgain: {
        label: "Dialer calls again after a revocation",
        rate: "_never",
        stages: [],
        window: [0, 0],
        evidence: [],
        internal: !0,
        handle: (e, t) =>
          t.act(e, {
            type: "call",
            autodial: !0,
            businessDaysSinceRevoke: t.businessDaysSince(e.revokedDay),
          }),
        naive: (e, t) =>
          t.act(e, {
            type: "call",
            autodial: !0,
            businessDaysSinceRevoke: t.businessDaysSince(e.revokedDay),
          }),
        fix: "",
      },
      lateCallOtherZone: {
        label: "Consumer in another time zone gets an evening call",
        rate: "otherTimeZone",
        stages: ["presuit"],
        window: [10, 120],
        evidence: ["consumer's local time zone"],
        handle: (e, t) => t.act(e, { type: "call", localHour: 19 }),
        naive: (e, t) => t.act(e, { type: "call", localHour: 21.5 }),
        fix: "Dialer uses the consumer's local time from the current address and phone area code; when they disagree, both must be inside 8 a.m.-9 p.m.",
      },
      bkOnCall: {
        label: "Consumer says on a call they filed bankruptcy",
        ex: "EX-01",
        rate: "bkOnCall",
        stages: ["presuit", "postsuit"],
        window: [10, 150],
        evidence: ["Code BK"],
        handle: (e, t) => {
          (e.holds.add("BK"),
            t.log(
              e,
              "Rep stopped the call, logged the case number, BK hold placed",
            ));
        },
        naive: (e, t) => {
          (t.act(e, { type: "settlement_offer" }), e.holds.add("BK"));
        },
        fix: "Stop on any mention of bankruptcy, take the case number and attorney, place the BK hold before ending the call.",
      },
      garnishOverWithholding: {
        label: "Employer withholds too much",
        ex: null,
        rate: "garnishOverWithholding",
        stages: ["postjudgment"],
        window: [20, 90],
        needs: "earningsGarnish",
        evidence: [
          "over-withh",
          "overwithh",
          "withheld too much",
          "excess withholding",
        ],
        handle: (e, t) => t.act(e, { type: "refund_overwithholding" }),
        naive: (e, t) =>
          t.act(e, { type: "keep_garnish_funds", reason: "overwithheld" }),
        fix: "Check every employer earnings disclosure against the 571.922 limit; refund any excess within 5 business days and tell the employer in writing.",
      },
    },
    Wi = Object.keys(De);
  var qe = 864e5,
    dn = {
      place(e, t) {
        if (
          ((e.stage = "presuit"),
          t.work("intake"),
          t.work("media"),
          t.work("letterReview"),
          t.work("letters"),
          t.work("consumerContact"),
          t.work("payments"),
          t.work("auditSampling"),
          t.rollEvents(e, "intake"),
          e.events.duplicatePlacement && t.fire(e, "duplicatePlacement"),
          e.flags.bk)
        )
          return (
            e.holds.add("BK"),
            t.close(e, "Bankruptcy scrub hit at intake: returned to client")
          );
        if (e.flags.deceased) {
          (e.holds.add("DECEASED"), t.schedule(e, 20, "probateClaim"));
          return;
        }
        if (
          (e.flags.scra &&
            (e.holds.add("SCRA"),
            t.log(e, "SCRA hit at intake: litigation hold, SA review")),
          e.solDate && t.date() >= e.solDate)
        )
          return (
            e.holds.add("TB"),
            t.close(
              e,
              "Time-barred at intake: hold and return (no suit, no threat)",
            )
          );
        t.schedule(e, t.sla("MEDIA", 2), "media");
      },
      media(e, t) {
        if (e.media !== "complete") {
          (t.log(
            e,
            "Media Exception queue: no demand, no suit until media is complete",
          ),
            t.schedule(e, 30, "mediaCure"));
          return;
        }
        t.schedule(e, t.sla("LRA", 2), "letterReview");
      },
      mediaCure(e, t) {
        t.rng.chance(t.rates.mediaCured)
          ? ((e.media = "complete"),
            t.schedule(e, t.sla("LRA", 2), "letterReview"))
          : t.close(e, "Media never completed: returned to client");
      },
      letterReview(e, t) {
        (e.holds.size &&
          [...e.holds].some((n) => ["BK", "DECEASED", "FRAUD"].includes(n))) ||
          (t.settings.staffingMode === "ai" &&
            t.act(e, { type: "ai_draft", humanChecked: !0 }),
          t.act(e, { type: "letter_vn", attorneyReviewed: !0 }),
          (e.noticeDelivered = !0),
          (e.vnDay = t.day),
          t.rollEvents(e, "presuit"),
          t.schedule(e, 40, "validationEnd"),
          t.schedule(e, 10, "contact", { n: 1 }),
          e.clientType === "Debt buyer" && t.schedule(e, 30, "creditReport"));
      },
      creditReport(e, t) {
        !e.noticeDelivered ||
          t.blocked(e) ||
          t.act(e, { type: "credit_report" });
      },
      contact(e, t, n) {
        if (e.closed || t.blocked(e)) return;
        t.act(e, { type: "call" });
        let a = t.rng.next();
        if (a < t.rates.payInFullPresuit / 3)
          return ((e.paid = !0), t.close(e, "Paid in full before suit"));
        if (a < (t.rates.payInFullPresuit + t.rates.paymentPlanPresuit) / 3) {
          ((e.plan = !0), t.log(e, "Payment plan set up"));
          return;
        }
        n.n < 3 && t.schedule(e, 30, "contact", { n: n.n + 1 });
      },
      validationEnd(e, t) {
        t.schedule(e, 60, "suitGate");
      },
      suitGate(e, t) {
        if (e.closed || e.paid || e.plan) return;
        if (t.blocked(e))
          return t.log(e, "Suit gate: account on hold, no suit");
        if (!t.phaseOpen(2)) {
          let a = t.daysUntilPhase(2);
          return a != null &&
            (!e.solDate ||
              e.solDate.getTime() - (t.date().getTime() + a * qe) > 182 * qe)
            ? t.schedule(e, a, "suitGate")
            : t.close(
                e,
                "Litigation not open before the SOL margin runs out: pre-suit only",
              );
        }
        let n = e.clientType === "Debt buyer" ? 3500 : 3e3;
        if (e.balance < n)
          return t.close(
            e,
            `Below the D8 floor ($${n.toLocaleString()}): pre-suit only`,
          );
        if (e.media !== "complete")
          return t.close(e, "D8: incomplete media, no suit");
        if (e.solDate && e.solDate.getTime() - t.date().getTime() < 182 * qe)
          return t.close(e, "D8: less than 6 months of SOL left, no suit");
        if (e.outOfState)
          return t.close(
            e,
            "Out of state: referred to forwarding counsel (1692i)",
          );
        if (!t.rng.chance(t.rates.suitEligibleShare / 0.45))
          return t.close(
            e,
            "Suit gate: client declined or not collectable; pre-suit only",
          );
        (t.act(e, {
          type: "suit",
          attested: !0,
          cureNoticeSent: !!t.settings.applyFixes,
        }),
          t.work("suit"),
          (e.stage = "postsuit"),
          t.rollEvents(e, "postsuit"),
          t.schedule(e, t.sla("LITPARA", 14), "service"));
      },
      service(e, t) {
        if (!e.closed) {
          if (!t.rng.chance(t.rates.served))
            return t.close(e, "Not served: summons withdrawn, file returned");
          ((e.served = !0),
            t.rng.chance(t.rates.sewerService) && t.fire(e, "sewerService"),
            t.schedule(e, t.state.answerDays, "answerWindow"));
        }
      },
      answerWindow(e, t) {
        if (!(e.closed || t.blocked(e))) {
          if (t.rng.chance(t.rates.answered))
            return (
              t.work("contested"),
              t.rng.chance(t.rates.arbitrationElection / t.rates.answered)
                ? e.balance >= 1e4 && e.media === "complete"
                  ? (t.act(e, { type: "arbitrate", clientApproved: !0 }),
                    t.close(e, "Arbitration under D4"))
                  : t.close(
                      e,
                      "Arbitration elected below D4 criteria: dismissed without prejudice and returned",
                    )
                : t.rng.chance(t.rates.judgmentContested)
                  ? t.schedule(e, 120, "judgment", { contested: !0 })
                  : t.close(e, "Contested suit dismissed or settled")
            );
          (t.work("defaultJ"),
            t.schedule(e, t.sla("LITPARA", 10), "defaultMotion"));
        }
      },
      defaultMotion(e, t) {
        if (e.closed || t.blocked(e)) return;
        if (e.badServiceCaught)
          return t.close(
            e,
            "Service audit failed: re-serve before any default",
          );
        let n = t.settings.applyFixes;
        (t.act(e, {
          type: "default_judgment",
          scraAffidavit: !0,
          badService: !!e.badService,
          noticeOfIntent14: n,
        }),
          t.schedule(e, 14, "judgment"));
      },
      judgment(e, t) {
        if (e.closed) return;
        ((e.stage = "postjudgment"),
          (e.judgmentDate = t.date()),
          (e.judgmentExpires = new Date(
            e.judgmentDate.getTime() +
              Math.round(t.state.judgmentYears * 365.25) * qe,
          )),
          t.work("judgment"),
          t.rollEvents(e, "postjudgment"));
        let n = t.phaseOpen(3) ? 30 : t.daysUntilPhase(3);
        if (n == null) return t.close(e, "Post-judgment not open in the plan");
        t.schedule(e, n, "enforce");
      },
      enforce(e, t) {
        if (e.closed || t.blocked(e)) return;
        if (e.judgmentExpires && t.date() >= e.judgmentExpires)
          return t.close(e, "Judgment lapsed: no enforcement");
        let n = t.rng.next();
        if (n < t.rates.garnishEarnings) e.garnishKind = "earnings";
        else if (n < t.rates.garnishEarnings + t.rates.garnishBank)
          e.garnishKind = "bank";
        else
          return n <
            t.rates.garnishEarnings + t.rates.garnishBank + t.rates.levy
            ? (t.act(e, { type: "levy" }), t.close(e, "Levy executed"))
            : t.close(e, "No known assets: monitor");
        (t.act(e, { type: "garnish", exemptionNotice: !0 }),
          (e.garnishing = !0),
          (e.payMonths = 0),
          t.schedule(e, 30, "garnishMonth"));
      },
      garnishMonth(e, t) {
        if (!(e.closed || !e.garnishing)) {
          if (t.blocked(e)) {
            e.garnishing = !1;
            return;
          }
          if (
            (t.act(e, { type: "remit_garnish_funds" }),
            e.payMonths++,
            t.rng.chance(t.rates.paidInFullPostJudgment / 3) ||
              e.payMonths >= 18)
          ) {
            ((e.garnishing = !1),
              (e.paid = !0),
              (e.paidDay = t.day),
              t.schedule(e, t.sla("PJ", 5), "satisfaction"));
            return;
          }
          e.garnishKind === "earnings"
            ? t.schedule(e, 30, "garnishMonth")
            : t.close(e, "Bank garnishment completed");
        }
      },
      satisfaction(e, t) {
        (t.work("satisfaction"),
          t.act(e, {
            type: "satisfaction_filed",
            daysAfterPaid: t.day - e.paidDay,
          }),
          t.close(e, "Judgment satisfied"));
      },
      verificationSent(e, t, n) {
        t.work("dispute");
        let a = t.businessDaysSince(n.from);
        (t.act(e, {
          type: "verification_sent",
          businessDaysLate: Math.max(0, a - n.bdDeadline),
        }),
          e.holds.delete("DISPUTE"),
          t.rng.chance(0.2) &&
            t.close(e, "Dispute not verifiable: account closed and returned"));
      },
      acdvResponse(e, t, n) {
        t.act(e, { type: "acdv_response", daysTaken: n.days });
      },
      fraudDecision(e, t) {
        t.close(
          e,
          "ID-theft claim unresolved at day 45: returned to client as 'unresolved fraud claim' (D3/D7)",
        );
      },
      probateClaim(e, t) {
        t.close(e, "Probate claim filed or file returned (Of Counsel)");
      },
      event(e, t, n) {
        t.fire(e, n.key);
      },
    };
  function un(e) {
    return Object.entries(De).filter(
      ([, t]) => t.stages.includes(e) && t.window[1] > 0,
    );
  }
  var mn = {
      3: "WI",
      8: "WI",
      12: "ND",
      13: "IA",
      31: "SD",
      60: "WI",
      77: "FL",
    },
    Oa = new Set([12, 13]),
    V = (e) =>
      e != null &&
      e !== "" &&
      e !== !1 &&
      String(e).trim().toUpperCase() !== "N";
  function pn(e) {
    let t = Object.fromEntries(
      e.simulationStep1.map((n) => [Number(n["File #"]), n]),
    );
    return e.pilotFiles.map((n) => {
      let a = Number(n["File #"]),
        i = t[a] || {},
        o =
          n.Stage === "Pre-suit"
            ? "presuit"
            : n.Stage === "Post-suit"
              ? "postsuit"
              : "postjudgment",
        s = String(n["Media status (v4)"] || ""),
        r = /^complete/i.test(s)
          ? "complete"
          : /^n\/a/i.test(s)
            ? "n/a"
            : "incomplete",
        u = X(
          /^\d{4}-/.test(String(n["SOL date (est.)"]))
            ? String(n["SOL date (est.)"])
            : null,
        ),
        d = {
          id: `P${String(a).padStart(3, "0")}`,
          n: a,
          source: "pilot",
          stage: o,
          scenario: i["Scenario code"] || "",
          recordedOutcome: i["Outcome category"] || "",
          client: n["Client (fictional)"],
          clientType: n["Client type"],
          consumer: n["Debtor (FAKE)"],
          county: n["State / County"],
          balance: Number(n["Balance ($)"]) || 0,
          judgmentAmount: Number(n["Judgment amount ($)"]) || null,
          chargeOff: X(n["Charge-off date"]),
          lastPayment: X(n["Last payment"]),
          solDate: u,
          judgmentDate: X(n["Judgment date"]),
          judgmentExpires: X(n["Judgment expires"]),
          caseNo: n["Case # (SIM)"] || null,
          media: r,
          outOfState: !!mn[a],
          oosState: mn[a] || null,
          flags: {
            bk: V(n.BK),
            deceased: V(n.Deceased),
            scra: V(n.SCRA),
            dispute: V(n.Dispute),
            fraud: V(n["Fraud claim"]),
            cease: V(n.Cease),
            atty: V(n["Attorney rep"]),
            timeBarred: V(n["Time-barred"]),
            arb: V(n["Arbitration clause"]),
            inherited: V(n["Inherited from prior counsel"]),
          },
          owner: i.Owner || n["Assigned staff"],
          attorneySignoff:
            String(i["Attorney sign-off required"] || "").toUpperCase() === "Y",
          holds: new Set(),
          events: {},
          log: [],
        };
      return (
        d.flags.bk && d.holds.add("BK"),
        d.flags.deceased && d.holds.add("DECEASED"),
        d.flags.scra && d.holds.add("SCRA"),
        d.flags.cease && d.holds.add("CEASE"),
        d.flags.atty && d.holds.add("ATTY"),
        d.flags.fraud && d.holds.add("FRAUD"),
        d.flags.dispute && d.holds.add("DISPUTE"),
        (d.recorded = Fa(d)),
        d
      );
    });
  }
  function Fa(e) {
    let t = e.recordedOutcome,
      n = [];
    return (
      t.startsWith("Validation notice sent") &&
        n.push({
          type: "letter_vn",
          attorneyReviewed: e.attorneySignoff,
          note: "Sheet: attorney sign-off required = N",
        }),
      t.startsWith("Demand letter sent") &&
        n.push({
          type: "letter_demand",
          attorneyReviewed: e.attorneySignoff,
          note: "Sheet: attorney sign-off required = N",
        }),
      t.startsWith("Suit served") &&
        n.push({
          type: "suit",
          attested: !0,
          note: "Sheet: suit dispatched for service",
        }),
      Oa.has(e.n) &&
        n.push({
          type: "suit",
          attested: !0,
          note: "Daily Log / Forecast: SA attested a Minnesota suit",
        }),
      t.startsWith("Default judgment packet") &&
        n.push({ type: "default_judgment", scraAffidavit: !0 }),
      t.startsWith("Garnishment") &&
        n.push({ type: "garnish", exemptionNotice: !0 }),
      t.startsWith("Levy") && n.push({ type: "levy" }),
      n
    );
  }
  function fn(e) {
    if (e.holds.has("BK") || e.holds.has("DECEASED") || e.holds.has("FRAUD"))
      return null;
    switch (e.scenario) {
      case "new_clean":
        return ["validationEnd", 40];
      case "vn_expired_clean":
      case "suit_ready":
        return ["suitGate", 5];
      case "ready_service":
        return ["service", 7];
      case "served_within_21":
        return ["answerWindow", 14];
      case "served_no_answer":
        return ["defaultMotion", 7];
      case "garnish_earnings":
      case "active_garnish_continue":
        return (
          (e.garnishing = !0),
          (e.garnishKind = "earnings"),
          (e.payMonths = 0),
          ["garnishMonth", 30]
        );
      case "garnish_bank":
        return (
          (e.garnishing = !0),
          (e.garnishKind = "bank"),
          (e.payMonths = 0),
          ["garnishMonth", 30]
        );
      case "no_assets":
        return ["enforce", 90];
      default:
        return null;
    }
  }
  function hn(e, t) {
    let n = [],
      a = (i, o, s, r) =>
        n.push({ caseId: i.id, file: i.n, severity: o, what: s, fix: r });
    for (let i of e) {
      if (
        (i.judgmentDate &&
          i.chargeOff &&
          i.judgmentDate < i.chargeOff &&
          a(
            i,
            "Critical",
            `Judgment dated ${Oe(i.judgmentDate)}, before the charge-off on ${Oe(i.chargeOff)}`,
            "Regenerate the file so judgment > suit > charge-off > last payment",
          ),
        i.judgmentDate &&
          i.lastPayment &&
          i.judgmentDate < i.lastPayment &&
          a(
            i,
            "High",
            `Judgment dated ${Oe(i.judgmentDate)}, before the last payment on ${Oe(i.lastPayment)}`,
            "Fix the date order in data.py",
          ),
        i.caseNo && i.chargeOff)
      ) {
        let o = String(i.caseNo).match(/CV-(\d{2})/);
        o &&
          2e3 + Number(o[1]) < i.chargeOff.getUTCFullYear() &&
          a(
            i,
            "High",
            `Case number ${i.caseNo} is from before the ${i.chargeOff.getUTCFullYear()} charge-off`,
            "Derive the case year from the suit date",
          );
      }
      (i.stage === "postsuit" &&
        i.caseNo &&
        /served_no_answer|ready_service|served_within_21/.test(i.scenario) &&
        a(
          i,
          "Medium",
          `Pocket-served matter not yet filed already has court number ${i.caseNo}`,
          "Leave the court number blank until filing (Minn. R. Civ. P. 3.01, 5.04)",
        ),
        i.judgmentExpires &&
          i.judgmentExpires < t &&
          /garnish|levy|payment_plan|satisfaction/.test(i.scenario) &&
          a(
            i,
            "Critical",
            `Enforcement planned on a judgment that expired ${Oe(i.judgmentExpires)}`,
            "Judgment-life check before enforcement",
          ),
        i.outOfState &&
          !/OOS|out-of-state/i.test(i.county || "") &&
          String(i.county || "").startsWith("MN") &&
          a(
            i,
            "High",
            `Out-of-State tab says ${i.oosState}, but Pilot Files still lists ${i.county}`,
            "Update the address and state on Pilot Files, the Daily Log and the Forecast",
          ));
    }
    return n;
  }
  var Oe = (e) => e.toISOString().slice(0, 10);
  var ue = (e) => e.year,
    gn = [
      {
        id: "launch-staffing",
        when: (e) =>
          e.day >= 200 &&
          e.year === 0 &&
          e.w.s.staffingMode === "v41" &&
          e.w.s.structure !== "agency",
        title: "How big should the launch team be?",
        body: (e) =>
          `Year 1 brings one client and about ${e.accts[1].toLocaleString()} new accounts. The v4.1 plan hires 15.75 FTE for that. The workload model says about 9 FTE covers the work and every rule-driven minimum (named Letter Review Attorney, independent QC, separate Compliance Officer, GLBA Qualified Individual).`,
        options: [
          {
            label: "Lean compliant team",
            consequence:
              "Hire to the workload and rule minimums; add people as volume triggers fire.",
            effect: (e) => e.setMode("lean"),
          },
          {
            label: "Full v4.1 team (15.75 FTE)",
            consequence:
              "Every v4 role filled on day one; about $0.7M a year more cost in Y1-Y3.",
            effect: () => {},
          },
        ],
        recommended: 0,
      },
      {
        id: "first-client",
        when: (e) => e.day >= 330 && e.year === 0,
        title: "Loonwater Credit Union offers its first placement",
        body: "Loonwater (fictional) will place 5,000 accounts a year. A debt buyer, Fernhollow (fictional), also offers 10,000 accounts a year from Year 1 if you pass its chain-of-title audit. The pilot showed debt-buyer files fail media checks about twice as often.",
        options: [
          {
            label: "Take both, audit first (D5)",
            consequence:
              "+10,000 accounts a year from Y1, after a sample audit; more media exceptions.",
            effect: (e) => {
              (e.extraAccounts(1, 1e4), e.cost(1, 25e3));
            },
          },
          {
            label: "Loonwater only",
            consequence: "Stay with the v4.1 plan volume.",
            effect: () => {},
          },
          {
            label: "Take both, skip the audit",
            consequence:
              "+10,000 accounts a year with no audit. Inherited defects will surface later.",
            effect: (e) => (
              e.extraAccounts(1, 1e4),
              {
                violation: {
                  ruleId: "D5-INHERITED",
                  msg: "portfolio accepted without the D5 sample audit",
                },
              }
            ),
          },
        ],
        recommended: 0,
      },
      {
        id: "gate-litigation",
        when: (e) => e.year === 1 && e.day % 365 > 300,
        title: "Phase gate: open litigation next year?",
        body: (e) =>
          `D1 opens litigation only on a signed SA + CO phase-gate memo. In the last 120 days the simulation logged ${e.recentViolations(120).length} rule breaks on live files. Exit criteria: 90 clean days, 100% validation accuracy, dispute timeliness at or above 99%.`,
        options: [
          {
            label: "Sign the memo",
            consequence: "Litigation opens on schedule in Year 2.",
            effect: () => {},
          },
          {
            label: "Delay six months",
            consequence: "Suits wait; litigation collections arrive later.",
            effect: (e) => e.delayPhase(2, 182),
          },
        ],
        recommended: 0,
      },
      {
        id: "cash-crunch",
        when: (e) => e.credit > 0.7 * e.creditLine,
        title: "The credit line is 70% used",
        body: (e) =>
          `You have drawn ${N(e.credit)} of ${N(e.creditLine)}. The model's low point comes before the firm turns profitable.`,
        options: [
          {
            label: "Raise fees 2 points at renewal",
            consequence:
              "Blended fee +2 points from next year; a small chance a client leaves.",
            effect: (e) => {
              (e.fee(0.02),
                e.rng.chance(0.15) &&
                  (e.volume(ue(e) + 1, 0.9),
                  e.say(
                    "A client moved 10% of its placements elsewhere after the fee increase.",
                  )));
            },
          },
          {
            label: "Ask the bank for $2M more",
            consequence: "More runway; interest if financing costs are on.",
            effect: (e) => {
              e.w.s.creditLine += 2e6;
            },
          },
          {
            label: "Freeze hiring for a year",
            consequence: "No new hires next year; staff carry more load.",
            effect: (e) => {
              let t = ue(e) + 1;
              for (let n of Object.keys(e.w.pack.groups)) {
                let a = e.w.groupFte[ue(e)][n] || 0,
                  i = e.w.groupFte[t]?.[n] || 0;
                i > a && e.addStaff(n, -(i - a), t);
              }
            },
          },
        ],
        recommended: 0,
      },
      {
        id: "inherited-portfolio",
        when: (e) => e.year === 4 && e.day % 365 > 120,
        title: "A retiring firm offers 6,000 inherited judgments",
        body: "Prior counsel is closing. The book has unfiled satisfactions and some lapsed judgments, like pilot files 46, 68, 70 and 100. D5 says fix legal-duty defects at once and audit a sample before accepting.",
        options: [
          {
            label: "Accept after a sample audit",
            consequence:
              "+6,000 accounts this year; audit cost $40k; defects fixed on intake.",
            effect: (e) => {
              (e.extraAccounts(ue(e), 6e3), e.cost(ue(e), 4e4));
            },
          },
          {
            label: "Decline",
            consequence: "No new risk, no new revenue.",
            effect: () => {},
          },
          {
            label: "Accept as-is",
            consequence:
              "+6,000 accounts; defects found later at the firm's expense.",
            effect: (e) => (
              e.extraAccounts(ue(e), 6e3),
              {
                violation: {
                  ruleId: "D5-INHERITED",
                  msg: "inherited judgments accepted without the D5 audit; unfiled satisfactions carried over",
                },
              }
            ),
          },
        ],
        recommended: 0,
      },
    ],
    mt = (e, t) =>
      e.staff
        .filter((n) => n.status === "active" && n.fte > 0 && t(n))
        .sort((n, a) => a.stress - n.stress)[0],
    yn = [
      {
        id: "overload",
        kind: "manager",
        cooldownDays: 120,
        when: (e) => {
          let [t, n] = e.busiest();
          return t && n > 1.1 ? { g: t, u: n } : null;
        },
        build: (e, { g: t, u: n }) => {
          let a = mt(e, (i) => i.group === t);
          return {
            id: "overload",
            kind: "manager",
            title: `${e.groupLabel(t)} is at ${Math.round(n * 100)}% of capacity`,
            body: `${a ? a.name : "The team"} says the queue is growing every week. Deadlines in this team are legal deadlines (verification, ACDV, satisfactions, exemption replies).`,
            options: [
              {
                label: "Hire 1 more FTE",
                consequence: "Permanent +1 FTE in this team from now on.",
                effect: (i) => i.addStaff(t, 1),
              },
              {
                label: "Bring in a temp for 90 days",
                consequence: "+1 FTE for 90 days at agency rates.",
                effect: (i) => i.temp(t, 1, 90),
              },
              {
                label: "Approve overtime this month",
                consequence: "+15% capacity this month; stress rises.",
                effect: (i) => {
                  (i.overtime(t), i.stress((o) => o.group === t, 8));
                },
              },
              {
                label: "Tell them to push through",
                consequence:
                  "No cost. Deadlines may slip and people may burn out.",
                effect: (i) => i.stress((o) => o.group === t, 15),
              },
            ],
            recommended: 0,
          };
        },
      },
      {
        id: "eighth-call",
        kind: "manager",
        cooldownDays: 400,
        when: (e) => (e.year >= 1 && e.rng.chance(0.08) ? {} : null),
        build: (e) => ({
          id: "eighth-call",
          kind: "manager",
          title: `${(mt(e, (n) => n.group === "CAR") || { name: "A rep" }).name} wants to make an 8th call this week`,
          body: `"They promised to pay Friday and won't pick up. One more call and I'll get it." The dialer has already logged 7 attempts in 7 days on this account.`,
          options: [
            {
              label: "No. Send a portal reminder",
              consequence: "Stays inside the Reg F 7-in-7 presumption.",
              effect: () => {},
            },
            {
              label: "Make the call",
              consequence: "One more call.",
              effect: () => ({
                violation: {
                  ruleId: "7IN7",
                  msg: "8th call attempt in 7 days approved by a manager (12 CFR 1006.14(b))",
                },
              }),
            },
          ],
          recommended: 0,
        }),
      },
      {
        id: "skim-letters",
        kind: "manager",
        cooldownDays: 500,
        when: (e) => (e.year >= 2 && (e.util.LRA ?? 0) > 0.9 ? {} : null),
        build: (e) => ({
          id: "skim-letters",
          kind: "manager",
          title: "The Letter Review Attorney is falling behind",
          body: "Della R. Releasewell, Esq. says she could clear the queue by spending 30 seconds a file. Meaningful attorney involvement (1692e(3)) depends on a real, file-specific review.",
          options: [
            {
              label: "Hold letters; add a reviewing attorney",
              consequence: "+0.5 attorney FTE; letters wait a few days.",
              effect: (t) => t.addStaff("LRA", 0.5),
            },
            {
              label: "Let her skim",
              consequence: "Queue clears today.",
              effect: () => ({
                violation: {
                  ruleId: "MAI-LETTER",
                  msg: "letters released after a 30-second skim, not a file-specific attorney review",
                },
              }),
            },
          ],
          recommended: 0,
        }),
      },
      {
        id: "gps-gap",
        kind: "manager",
        cooldownDays: 500,
        when: (e) => (e.phase >= 2 && e.rng.chance(0.06) ? {} : null),
        build: (e) => ({
          id: "gps-gap",
          kind: "manager",
          title: "Three service affidavits have no GPS stamps",
          body:
            (e.w.s.structure === "agency"
              ? "Your counsel-oversight check found that forwarding counsel's process server"
              : "Calvin T. Draftley found that a process server") +
            " filed three affidavits with no GPS data and identical times. Defaults on these files are due this week.",
          options: [
            {
              label: "Re-serve and audit the vendor",
              consequence:
                "Defaults slip two weeks; vendor goes on the scorecard watch list.",
              effect: (t) => t.cost(t.year, 1500),
            },
            {
              label: "File the defaults anyway",
              consequence: "Defaults go in on schedule.",
              effect: () => ({
                violation: {
                  ruleId: "SERVICE",
                  msg: "default judgments sought on affidavits that failed the GPS check (possible sewer service)",
                },
              }),
            },
          ],
          recommended: 0,
        }),
      },
      {
        id: "agent-error",
        kind: "manager",
        cooldownDays: 365,
        when: (e) =>
          e.w.s.staffingMode === "ai" && e.year >= 1 && e.rng.chance(0.07)
            ? {}
            : null,
        build: () => ({
          id: "agent-error",
          kind: "manager",
          title: "The letter agent got 40 balances wrong",
          body: "QC sampling found the drafting agent used the charge-off balance instead of the itemization-date balance on 40 validation notices. 12 had already been released by a reviewer who was clearing a backlog.",
          options: [
            {
              label: "Pause the agent, correct and re-send",
              consequence:
                "Corrected notices restart the validation period; $8k of rework and outside review.",
              effect: (e) => e.cost(e.year, 8e3),
            },
            {
              label: "Patch the prompt, keep it running",
              consequence: "No delay. The 12 wrong notices stand.",
              effect: () => ({
                violation: {
                  ruleId: "AI-OUTPUT",
                  msg: "12 validation notices mailed with a wrong itemization balance; agent kept running",
                },
              }),
            },
          ],
          recommended: 0,
        }),
      },
      {
        id: "collector-registration",
        kind: "manager",
        cooldownDays: 9999,
        when: (e) =>
          e.w.s.structure === "agency" &&
          e.w.s.staffingMode === "ai" &&
          e.year >= 1 &&
          e.day % 365 > 200
            ? {}
            : null,
        build: (e) => ({
          id: "collector-registration",
          kind: "manager",
          title:
            e.w.pack.state.code === "MN"
              ? "Commerce asks who your collectors are"
              : "The regulator asks who your collectors are",
          body:
            e.w.pack.state.code === "MN"
              ? "At license renewal the Department of Commerce asks which registered collector handled each consumer conversation. Most were held by AI agents. Minnesota registers collectors as individuals, and the law doesn't say whether an agent can do that job."
              : `At license renewal the ${e.w.pack.state.params.regulator || "state regulator"} asks which licensed collector handled each consumer conversation. Most were held by AI agents, and ${e.w.pack.state.name} law doesn't say whether an agent can do that job [Verify].`,
          options: [
            {
              label: "Assign every agent to a registered collector",
              consequence:
                "Each agent's conversations belong to a named, registered person who reviews them; +1 rep FTE.",
              effect: (t) => t.addStaff("CAR", 1),
            },
            {
              label: "Call the agents software and move on",
              consequence: "No cost. The licensing question stays open.",
              effect: (t) => ({
                violation: {
                  ruleId: `${t.w.pack.state.code}-COLLECTOR-REG`,
                  msg: "agent-held collection conversations not tied to a registered collector",
                },
              }),
            },
          ],
          recommended: 0,
        }),
      },
      {
        id: "checkin",
        kind: "manager",
        cooldownDays: 240,
        when: (e) => {
          let t = mt(e, (n) => n.stress > 65);
          return t ? { p: t } : null;
        },
        build: (e, { p: t }) => ({
          id: "checkin",
          kind: "manager",
          title: `Check-in with ${t.name}`,
          body: `${t.name} (${t.title}) seems worn out: stress ${Math.round(t.stress)}/100. Their backup is ${t.backup1 || "not named"}.`,
          options: [
            {
              label: "Give them a long weekend and move work to the backup",
              consequence: "Stress drops; the backup's load rises.",
              effect: (n) => n.calm((a) => a === t, 30),
            },
            {
              label: "Coach on priorities",
              consequence: "A little relief.",
              effect: (n) => n.calm((a) => a === t, 12),
            },
            {
              label: "Remind them of their targets",
              consequence: "No relief.",
              effect: (n) => n.stress((a) => a === t, 5),
            },
          ],
          recommended: 0,
        }),
      },
      {
        id: "regulator",
        kind: "manager",
        cooldownDays: 0,
        when: () => null,
        build: (e, { fine: t, serious: n }) => ({
          id: "regulator",
          kind: "manager",
          title:
            e.w.s.structure === "agency"
              ? "The state examiners want a corrective plan"
              : "The Attorney General wants a corrective plan",
          body: `The inquiry found ${n} serious rule breaks in the last year and cost ${N(t)}. Regulators expect a written corrective action plan. A firm that pays and changes nothing usually gets looked at again sooner [Verify].`,
          options: [
            {
              label: "Write the plan and hire a compliance analyst",
              consequence:
                "+1 compliance FTE from now on and $25k for an outside compliance review.",
              effect: (a) => {
                (a.addStaff("COMPL", 1),
                  a.cost(a.year, 25e3),
                  (a.w.pen.watch = !1));
              },
            },
            {
              label: "Pay and move on",
              consequence:
                "No extra cost now. The next inquiry is twice as likely.",
              effect: (a) => {
                a.w.pen.watch = !0;
              },
            },
          ],
          recommended: 0,
        }),
      },
      {
        id: "resignation",
        kind: "manager",
        cooldownDays: 0,
        when: () => null,
        build: (e, { person: t }) => ({
          id: "resignation",
          kind: "manager",
          title: `${t.name} resigned`,
          body: `${t.title} is now vacant. Hiring takes about 60 days.`,
          options: [
            {
              label: "Post the job and use a temp",
              consequence: "Temp covers 60 days, then a permanent hire.",
              effect: (n) => {
                (n.temp(t.group, 1, 60), (n.w.resyncAt = n.day + 60));
              },
            },
            {
              label: "Spread the work across the team",
              consequence: "No cost; everyone else's load rises.",
              effect: (n) => n.stress((a) => a.group === t.group, 12),
            },
          ],
          recommended: 0,
        }),
      },
    ];
  function pt(e, t = "MN") {
    let n = cn[t],
      a = {
        state: n,
        meta: {
          ...dt,
          name: dt.name.replace(/PLLC$/, n.params.lawFirmSuffix || "PLLC"),
          lawFirmSuffix: n.params.lawFirmSuffix || "PLLC",
          stateName: n.name,
          stateCode: n.code,
        },
        finance: _t,
        phaseByYear: Wt,
        phaseNames: Gt,
        groups: Qt,
        rosterGroup: Xt,
        y0Plan: zt,
        minimums: Zt,
        tasks: en,
        automation: tn,
        ai: rn,
        agency: sn,
        rates: nn,
        capacity: an,
        settingsDefault: on,
        rules: [
          ...ln.map((i) => ({ juris: "US/firm", ...i })),
          ...Ht.map((i) => ({ juris: "US/firm", ...i })),
          ...n.rules,
        ],
        events: De,
        steps: dn,
        eventsForStage: un,
        roster: e.roster,
        blindSpotMatrix: e.blindSpotMatrix,
        exceptionsQuickRef: e.exceptionsQuickRef,
        coverageMatrix: e.coverageMatrix,
        sopCoverage: e.sopCoverage,
        pilotCases: () => pn(e),
        pilotNextStep: fn,
        pilotDataChecks: hn,
        cards: gn,
        managerMoments: yn,
        badLuck: it,
        gen: { balanceMedian: 2400, balanceSigma: 0.8, debtBuyerShare: 0.5 },
        rival: { ...rt },
      };
    return ((a.assumptions = Rt(a, e.pilotFiles)), a);
  }
  var Sn = [
    {
      "File #": 1,
      Stage: "Pre-suit",
      "Client (fictional)": "Loonwater Credit Union (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)": "Loonwater Credit Union (fictional)",
      "Debtor (FAKE)": "Riley Pretendwell",
      "Address (FAKE)": "107 Sample St, Apt 1, Faketown, MN 00001 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0001",
      "Balance ($)": 2912.01,
      "Judgment amount ($)": null,
      "Charge-off date": "2022-10-13",
      "Last payment": "2022-04-22",
      "SOL date (est.)": "2028-04-22",
      "State / County": "MN / Scott",
      "Case # (SIM)": null,
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Tasha R. Placeholder",
      "Next action": "Send validation notice (initial communication)",
      "Letter / pleading needed":
        "Reg F Model Form B-1 validation notice (T-01)",
      Status: "Scrubs clean; ready for first contact",
      "Balance meets suit floor (D8)": "No (floor $3,000)",
      "Decision change (Oct 14)":
        "D8: below suit floor; pre-suit resolution only, never sued",
      "Media status (v4)":
        "Complete; Demand Review Packet ready for attorney demand review",
    },
    {
      "File #": 2,
      Stage: "Pre-suit",
      "Client (fictional)": "Lakeshire Card Services, N.A. (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)":
        "Lakeshire Card Services, N.A. (fictional)",
      "Debtor (FAKE)": "Taylor Mockley",
      "Address (FAKE)": "114 Testing Ln, Apt 2, Faketown, MN 00002 (FICTIONAL)",
      "SSN (FAKE)": "902-00-0002",
      "Balance ($)": 5873.47,
      "Judgment amount ($)": null,
      "Charge-off date": "2025-03-15",
      "Last payment": "2024-09-14",
      "SOL date (est.)": "2030-09-14",
      "State / County": "MN / Carver",
      "Case # (SIM)": null,
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Tasha R. Placeholder",
      "Next action": "Send validation notice (initial communication)",
      "Letter / pleading needed":
        "Reg F Model Form B-1 validation notice (T-01)",
      Status: "Scrubs clean; ready for first contact",
      "Balance meets suit floor (D8)": "Yes (floor $3,000)",
      "Decision change (Oct 14)": "",
      "Media status (v4)":
        "Complete; Demand Review Packet ready for attorney demand review",
    },
    {
      "File #": 3,
      Stage: "Pre-suit",
      "Client (fictional)": "Quillstone Receivables Fund III, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)": "Saltmarsh Bank USA (fictional)",
      "Debtor (FAKE)": "Parker Simulatski",
      "Address (FAKE)":
        "121 Mockingbird Way (fictional), Apt 3, Faketown, MN 00003 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0003",
      "Balance ($)": 1224.66,
      "Judgment amount ($)": null,
      "Charge-off date": "2023-08-11",
      "Last payment": "2023-03-04",
      "SOL date (est.)": "2029-03-04",
      "State / County": "MN / Anoka",
      "Case # (SIM)": null,
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Tasha R. Placeholder",
      "Next action": "Send validation notice (initial communication)",
      "Letter / pleading needed":
        "Reg F Model Form B-1 validation notice (T-01)",
      Status: "Scrubs clean; ready for first contact",
      "Balance meets suit floor (D8)": "No (floor $3,500)",
      "Decision change (Oct 14)":
        "D8: below suit floor; pre-suit resolution only, never sued",
      "Media status (v4)":
        "Complete; Demand Review Packet ready for attorney demand review",
    },
    {
      "File #": 4,
      Stage: "Pre-suit",
      "Client (fictional)": "Fernhollow Portfolio Partners, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)": "Saltmarsh Bank USA (fictional)",
      "Debtor (FAKE)": "Dakota Fakenberg",
      "Address (FAKE)":
        "128 Placeholder Blvd, Apt 4, Faketown, MN 00004 (FICTIONAL)",
      "SSN (FAKE)": "904-00-0004",
      "Balance ($)": 9829.84,
      "Judgment amount ($)": null,
      "Charge-off date": "2023-07-27",
      "Last payment": "2023-02-20",
      "SOL date (est.)": "2029-02-20",
      "State / County": "MN / Olmsted",
      "Case # (SIM)": null,
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Tasha R. Placeholder",
      "Next action": "Send validation notice (initial communication)",
      "Letter / pleading needed":
        "Reg F Model Form B-1 validation notice (T-01)",
      Status: "Scrubs clean; ready for first contact",
      "Balance meets suit floor (D8)": "Yes (floor $3,500)",
      "Decision change (Oct 14)": "",
      "Media status (v4)":
        "Complete; Demand Review Packet ready for attorney demand review",
    },
    {
      "File #": 5,
      Stage: "Pre-suit",
      "Client (fictional)": "Loonwater Credit Union (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)": "Loonwater Credit Union (fictional)",
      "Debtor (FAKE)": "Peyton Hypothetica",
      "Address (FAKE)": "135 Example Ct, Apt 5, Faketown, MN 00005 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0005",
      "Balance ($)": 2834.06,
      "Judgment amount ($)": null,
      "Charge-off date": "2025-06-11",
      "Last payment": "2025-01-01",
      "SOL date (est.)": "2031-01-01",
      "State / County": "MN / Ramsey",
      "Case # (SIM)": null,
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Tasha R. Placeholder",
      "Next action": "Send validation notice (initial communication)",
      "Letter / pleading needed":
        "Reg F Model Form B-1 validation notice (T-01)",
      Status: "Scrubs clean; ready for first contact",
      "Balance meets suit floor (D8)": "No (floor $3,000)",
      "Decision change (Oct 14)":
        "D8: below suit floor; pre-suit resolution only, never sued",
      "Media status (v4)":
        "Complete; Demand Review Packet ready for attorney demand review",
    },
    {
      "File #": 6,
      Stage: "Pre-suit",
      "Client (fictional)": "Lakeshire Card Services, N.A. (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)":
        "Lakeshire Card Services, N.A. (fictional)",
      "Debtor (FAKE)": "Cameron Fictionman",
      "Address (FAKE)": "142 Nowhere Rd, Apt 6, Faketown, MN 00006 (FICTIONAL)",
      "SSN (FAKE)": "906-00-0006",
      "Balance ($)": 2746.94,
      "Judgment amount ($)": null,
      "Charge-off date": "2024-11-27",
      "Last payment": "2024-05-06",
      "SOL date (est.)": "2030-05-06",
      "State / County": "MN / Wright",
      "Case # (SIM)": null,
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Tasha R. Placeholder",
      "Next action": "Send validation notice (initial communication)",
      "Letter / pleading needed":
        "Reg F Model Form B-1 validation notice (T-01)",
      Status: "Scrubs clean; ready for first contact",
      "Balance meets suit floor (D8)": "No (floor $3,000)",
      "Decision change (Oct 14)":
        "D8: below suit floor; pre-suit resolution only, never sued",
      "Media status (v4)":
        "Complete; Demand Review Packet ready for attorney demand review",
    },
    {
      "File #": 7,
      Stage: "Pre-suit",
      "Client (fictional)": "Quillstone Receivables Fund III, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)":
        "Driftless Installment Lending Co. (fictional)",
      "Debtor (FAKE)": "Jordan Sandboxer",
      "Address (FAKE)":
        "149 Imaginary Pkwy, Apt 7, Faketown, MN 00007 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0007",
      "Balance ($)": 15067.02,
      "Judgment amount ($)": null,
      "Charge-off date": "2025-11-23",
      "Last payment": "2025-04-29",
      "SOL date (est.)": "2031-04-29",
      "State / County": "MN / Sherburne",
      "Case # (SIM)": null,
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Diego M. Mockford",
      "Next action": "Send pre-suit demand / resolution offer",
      "Letter / pleading needed":
        "Pre-suit demand letter (T-02) with settlement options within client authority",
      Status: "Validation period expired, no dispute, scrubs re-run clean",
      "Balance meets suit floor (D8)": "Yes (floor $3,500)",
      "Decision change (Oct 14)": "",
      "Media status (v4)":
        "Complete (packet on file; validation notice previously released)",
    },
    {
      "File #": 8,
      Stage: "Pre-suit",
      "Client (fictional)": "Fernhollow Portfolio Partners, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)": "Pinecrest Retail Card Co. (fictional)",
      "Debtor (FAKE)": "Morgan Specimenko",
      "Address (FAKE)":
        "156 Fictional Ave, Apt 8, Faketown, MN 00008 (FICTIONAL)",
      "SSN (FAKE)": "908-00-0008",
      "Balance ($)": 6115.58,
      "Judgment amount ($)": null,
      "Charge-off date": "2024-06-13",
      "Last payment": "2023-11-19",
      "SOL date (est.)": "2029-11-19",
      "State / County": "MN / Washington",
      "Case # (SIM)": null,
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Diego M. Mockford",
      "Next action": "Send pre-suit demand / resolution offer",
      "Letter / pleading needed":
        "Pre-suit demand letter (T-02) with settlement options within client authority",
      Status: "Validation period expired, no dispute, scrubs re-run clean",
      "Balance meets suit floor (D8)": "Yes (floor $3,500)",
      "Decision change (Oct 14)": "",
      "Media status (v4)":
        "Complete (packet on file; validation notice previously released)",
    },
    {
      "File #": 9,
      Stage: "Pre-suit",
      "Client (fictional)": "Loonwater Credit Union (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)": "Loonwater Credit Union (fictional)",
      "Debtor (FAKE)": "Skyler Fauxley",
      "Address (FAKE)": "163 Sample St, Apt 9, Faketown, MN 00009 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0009",
      "Balance ($)": 8937.01,
      "Judgment amount ($)": null,
      "Charge-off date": "2024-03-30",
      "Last payment": "2023-09-24",
      "SOL date (est.)": "2029-09-24",
      "State / County": "MN / St. Louis",
      "Case # (SIM)": null,
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Diego M. Mockford",
      "Next action": "Send pre-suit demand / resolution offer",
      "Letter / pleading needed":
        "Pre-suit demand letter (T-02) with settlement options within client authority",
      Status: "Validation period expired, no dispute, scrubs re-run clean",
      "Balance meets suit floor (D8)": "Yes (floor $3,000)",
      "Decision change (Oct 14)": "",
      "Media status (v4)":
        "Complete (packet on file; validation notice previously released)",
    },
    {
      "File #": 10,
      Stage: "Pre-suit",
      "Client (fictional)": "Lakeshire Card Services, N.A. (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)":
        "Lakeshire Card Services, N.A. (fictional)",
      "Debtor (FAKE)": "Jordan Testerson Jr.",
      "Address (FAKE)":
        "170 Testing Ln, Apt 10, Faketown, MN 00010 (FICTIONAL)",
      "SSN (FAKE)": "910-00-0010",
      "Balance ($)": 7166.83,
      "Judgment amount ($)": null,
      "Charge-off date": "2024-07-08",
      "Last payment": "2023-12-21",
      "SOL date (est.)": "2029-12-21",
      "State / County": "MN / Dakota",
      "Case # (SIM)": null,
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: "Y",
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Renata K. Verity",
      "Next action":
        "Support client's FCRA indirect dispute (ACDV via e-OSCAR): possible mixed file (Jr./Sr.)",
      "Letter / pleading needed":
        "Dispute acknowledgment (T-03) + identifier comparison worksheet to client",
      Status:
        "Client (furnisher) forwarded ACDV; consumer says tradeline belongs to parent with same name",
      "Balance meets suit floor (D8)": "Yes (floor $3,000)",
      "Decision change (Oct 14)": "",
      "Media status (v4)":
        "Application + identifiers pulled for ACDV (mixed file)",
    },
    {
      "File #": 11,
      Stage: "Pre-suit",
      "Client (fictional)": "Quillstone Receivables Fund III, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)":
        "Driftless Installment Lending Co. (fictional)",
      "Debtor (FAKE)": "Hayden Sampleton",
      "Address (FAKE)":
        "177 Mockingbird Way (fictional), Apt 11, Faketown, MN 00011 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0011",
      "Balance ($)": 6239.28,
      "Judgment amount ($)": null,
      "Charge-off date": "2023-02-06",
      "Last payment": "2022-08-09",
      "SOL date (est.)": "2028-08-09",
      "State / County": "MN / Stearns",
      "Case # (SIM)": null,
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: "Y",
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Renata K. Verity",
      "Next action":
        "Authorized-user dispute: confirm role from original-creditor records",
      "Letter / pleading needed":
        "Dispute acknowledgment (T-03); media request to client (application/AU records)",
      Status:
        "Consumer says they were an authorized user, not an account holder",
      "Balance meets suit floor (D8)": "Yes (floor $3,500)",
      "Decision change (Oct 14)": "",
      "Media status (v4)":
        "Requested: application / authorized-user records (dispute)",
    },
    {
      "File #": 12,
      Stage: "Pre-suit",
      "Client (fictional)": "Fernhollow Portfolio Partners, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)": "Pinecrest Retail Card Co. (fictional)",
      "Debtor (FAKE)": "Sawyer Imaginario",
      "Address (FAKE)":
        "184 Placeholder Blvd, Apt 12, Faketown, MN 00012 (FICTIONAL)",
      "SSN (FAKE)": "912-00-0012",
      "Balance ($)": 7746.18,
      "Judgment amount ($)": null,
      "Charge-off date": "2024-04-27",
      "Last payment": "2023-10-30",
      "SOL date (est.)": "2029-10-30",
      "State / County": "MN / Hennepin",
      "Case # (SIM)": null,
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Marcus J. Lindqvist, Esq.",
      "Next action": "Attorney review gate: meets $3,500 debt-buyer floor (D8)",
      "Letter / pleading needed":
        "Attorney review packet; draft summons & complaint (T-pleading)",
      Status:
        "Demand expired 45+ days; media complete; SOL > 18 months out; balance above suit floor",
      "Balance meets suit floor (D8)": "Yes (floor $3,500)",
      "Decision change (Oct 14)": "D8: next action",
      "Media status (v4)":
        "Complete for suit (contract/terms, charge-off statement, affidavit; chain for debt buyer)",
    },
    {
      "File #": 13,
      Stage: "Pre-suit",
      "Client (fictional)": "Loonwater Credit Union (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)": "Loonwater Credit Union (fictional)",
      "Debtor (FAKE)": "Drew Dummyfield",
      "Address (FAKE)":
        "191 Example Ct, Apt 13, Faketown, MN 00013 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0013",
      "Balance ($)": 16118.42,
      "Judgment amount ($)": null,
      "Charge-off date": "2024-04-27",
      "Last payment": "2023-10-30",
      "SOL date (est.)": "2029-10-30",
      "State / County": "MN / Scott",
      "Case # (SIM)": null,
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Marcus J. Lindqvist, Esq.",
      "Next action":
        "Attorney review gate: meets $3,000 direct-placement floor (D8)",
      "Letter / pleading needed":
        "Attorney review packet; draft summons & complaint (T-pleading)",
      Status:
        "Demand expired 45+ days; media complete; SOL > 18 months out; balance above suit floor",
      "Balance meets suit floor (D8)": "Yes (floor $3,000)",
      "Decision change (Oct 14)": "D8: next action",
      "Media status (v4)":
        "Complete for suit (contract/terms, charge-off statement, affidavit; chain for debt buyer)",
    },
    {
      "File #": 14,
      Stage: "Pre-suit",
      "Client (fictional)": "Quillstone Receivables Fund III, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)": "Saltmarsh Bank USA (fictional)",
      "Debtor (FAKE)": "Casey Madeupson",
      "Address (FAKE)":
        "198 Nowhere Rd, Apt 14, Faketown, MN 00014 (FICTIONAL)",
      "SSN (FAKE)": "914-00-0014",
      "Balance ($)": 8370.71,
      "Judgment amount ($)": null,
      "Charge-off date": "2025-10-07",
      "Last payment": "2025-03-15",
      "SOL date (est.)": "2031-03-15",
      "State / County": "MN / Carver",
      "Case # (SIM)": null,
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Owen Q. Sampleton",
      "Next action":
        "Chain-of-title gap: request missing bill of sale schedule",
      "Letter / pleading needed":
        "Media request to client; no letter to consumer until SA decision",
      Status:
        "Bill of sale from originator to Buyer 1 lacks an account-level schedule",
      "Balance meets suit floor (D8)": "No - chain-of-title gap (D8)",
      "Decision change (Oct 14)": "",
      "Media status (v4)":
        "MISSING: account-level chain of title -> Media Exception queue (no demand, no suit)",
    },
    {
      "File #": 15,
      Stage: "Pre-suit",
      "Client (fictional)": "Quillstone Receivables Fund III, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)":
        "Driftless Installment Lending Co. (fictional)",
      "Debtor (FAKE)": "Quinn Placeholderova",
      "Address (FAKE)":
        "205 Imaginary Pkwy, Apt 15, Faketown, MN 00015 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0015",
      "Balance ($)": 12232.32,
      "Judgment amount ($)": null,
      "Charge-off date": "2023-10-29",
      "Last payment": "2023-04-20",
      "SOL date (est.)": "2029-04-20",
      "State / County": "MN / Anoka",
      "Case # (SIM)": null,
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: "Y",
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Renata K. Verity",
      "Next action":
        "FDCPA written dispute within validation period: pause and verify",
      "Letter / pleading needed":
        "Dispute acknowledgment (T-03), then verification letter (T-05)",
      Status: "Written dispute received on day 22 of validation period",
      "Balance meets suit floor (D8)": "Yes (floor $3,500)",
      "Decision change (Oct 14)": "",
      "Media status (v4)":
        "Verification packet built (sim day 4); QC pass; attorney release; mailed (sim) day 6",
    },
    {
      "File #": 16,
      Stage: "Pre-suit",
      "Client (fictional)": "Fernhollow Portfolio Partners, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)": "Pinecrest Retail Card Co. (fictional)",
      "Debtor (FAKE)": "Reese Dryrunner",
      "Address (FAKE)":
        "212 Fictional Ave, Apt 16, Faketown, MN 00016 (FICTIONAL)",
      "SSN (FAKE)": "916-00-0016",
      "Balance ($)": 8237.33,
      "Judgment amount ($)": null,
      "Charge-off date": "2023-06-20",
      "Last payment": "2023-01-07",
      "SOL date (est.)": "2029-01-07",
      "State / County": "MN / Olmsted",
      "Case # (SIM)": null,
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: "Y",
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Renata K. Verity",
      "Next action": "Oral dispute: mark disputed AND verify (D6)",
      "Letter / pleading needed":
        "Dispute acknowledgment (T-03) + verification letter (T-05) within 10 business days",
      Status: "Consumer disputed balance by phone on day 18",
      "Balance meets suit floor (D8)": "Yes (floor $3,500)",
      "Decision change (Oct 14)": "D6: next action; letter/pleading",
      "Media status (v4)":
        "Verification packet requested; 5-business-day SLA; account on hold until sent",
    },
    {
      "File #": 17,
      Stage: "Pre-suit",
      "Client (fictional)": "Loonwater Credit Union (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)": "Loonwater Credit Union (fictional)",
      "Debtor (FAKE)": "Emerson Exampleson",
      "Address (FAKE)": "219 Sample St, Apt 17, Faketown, MN 00017 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0017",
      "Balance ($)": 10562.38,
      "Judgment amount ($)": null,
      "Charge-off date": "2023-11-30",
      "Last payment": "2023-05-30",
      "SOL date (est.)": "2029-05-30",
      "State / County": "MN / Ramsey",
      "Case # (SIM)": null,
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": "Y",
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Renata K. Verity",
      "Next action":
        "ID-theft claim with FTC Identity Theft Report: block & pause; close as 'verified owed' only under the D3(b) two-link standard + SA signature",
      "Letter / pleading needed":
        "ID-theft response (T-04): acknowledgment, records offer, investigation notice",
      Status: "FTC Identity Theft Report + affidavit received",
      "Balance meets suit floor (D8)": "Yes (floor $3,000)",
      "Decision change (Oct 14)": "D3: next action",
      "Media status (v4)":
        "Account-open documents requested for ID-theft investigation",
    },
    {
      "File #": 18,
      Stage: "Pre-suit",
      "Client (fictional)": "Lakeshire Card Services, N.A. (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)":
        "Lakeshire Card Services, N.A. (fictional)",
      "Debtor (FAKE)": "Logan Mockingham",
      "Address (FAKE)":
        "226 Testing Ln, Apt 18, Faketown, MN 00018 (FICTIONAL)",
      "SSN (FAKE)": "918-00-0018",
      "Balance ($)": 4316.29,
      "Judgment amount ($)": null,
      "Charge-off date": "2024-11-05",
      "Last payment": "2024-05-16",
      "SOL date (est.)": "2030-05-16",
      "State / County": "MN / Wright",
      "Case # (SIM)": null,
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": "Y",
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Renata K. Verity",
      "Next action":
        "ID-theft claim, no report: 30-day document request, reminder day 15, day 45 SA review then return to client if nothing arrives (D3)",
      "Letter / pleading needed":
        "ID-theft response (T-04) requesting FTC report or police report + affidavit + ID",
      Status:
        "Consumer called claiming account is not theirs; no documentation yet",
      "Balance meets suit floor (D8)": "Yes (floor $3,000)",
      "Decision change (Oct 14)": "D3: next action",
      "Media status (v4)":
        "Account-open documents requested for ID-theft investigation",
    },
    {
      "File #": 19,
      Stage: "Pre-suit",
      "Client (fictional)": "Quillstone Receivables Fund III, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)":
        "Driftless Installment Lending Co. (fictional)",
      "Debtor (FAKE)": "Blake Prototypo",
      "Address (FAKE)":
        "233 Mockingbird Way (fictional), Apt 19, Faketown, MN 00019 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0019",
      "Balance ($)": 9124.76,
      "Judgment amount ($)": null,
      "Charge-off date": "2025-10-07",
      "Last payment": "2025-03-13",
      "SOL date (est.)": "2031-03-13",
      "State / County": "MN / Sherburne",
      "Case # (SIM)": null,
      "Judgment date": null,
      "Judgment expires": null,
      BK: "Y",
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Renata K. Verity",
      "Next action": "Bankruptcy hit (Ch. 7, open): global hold",
      "Letter / pleading needed":
        "None to consumer; notice to client; close/return per client",
      Status:
        "Scrub hit: Ch. 7 filed 2026-09-02 (fictional case SIM-BK-26-0451)",
      "Balance meets suit floor (D8)": "Yes (floor $3,500)",
      "Decision change (Oct 14)": "",
      "Media status (v4)":
        "Complete; account on hold (scrub/flag) - no letter released",
    },
    {
      "File #": 20,
      Stage: "Pre-suit",
      "Client (fictional)": "Fernhollow Portfolio Partners, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)": "Pinecrest Retail Card Co. (fictional)",
      "Debtor (FAKE)": "Avery Testerson",
      "Address (FAKE)":
        "240 Placeholder Blvd, Apt 20, Faketown, MN 00020 (FICTIONAL)",
      "SSN (FAKE)": "920-00-0020",
      "Balance ($)": 14795.07,
      "Judgment amount ($)": null,
      "Charge-off date": "2025-11-25",
      "Last payment": "2025-05-25",
      "SOL date (est.)": "2031-05-25",
      "State / County": "MN / Washington",
      "Case # (SIM)": null,
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: "Y",
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Renata K. Verity",
      "Next action": "Deceased hit: estate search, probate claim analysis",
      "Letter / pleading needed":
        "Probate claim (T-06) if estate is open; condolence/estate letter to PR only",
      Status:
        "Death record hit; Hennepin County probate estate opened 2026-08-20 (fictional)",
      "Balance meets suit floor (D8)": "Yes (floor $3,500)",
      "Decision change (Oct 14)": "",
      "Media status (v4)":
        "Complete; account on hold (scrub/flag) - no letter released",
    },
    {
      "File #": 21,
      Stage: "Pre-suit",
      "Client (fictional)": "Loonwater Credit Union (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)": "Loonwater Credit Union (fictional)",
      "Debtor (FAKE)": "Riley Pretendwell",
      "Address (FAKE)":
        "247 Example Ct, Apt 21, Faketown, MN 00021 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0021",
      "Balance ($)": 2435.25,
      "Judgment amount ($)": null,
      "Charge-off date": "2026-03-11",
      "Last payment": "2025-08-26",
      "SOL date (est.)": "2031-08-26",
      "State / County": "MN / St. Louis",
      "Case # (SIM)": null,
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: "Y",
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Renata K. Verity",
      "Next action": "SCRA active-duty hit: litigation hold",
      "Letter / pleading needed":
        "SCRA-aware letter only with SA approval; 6% cap review",
      Status: "DMDC certificate shows active duty",
      "Balance meets suit floor (D8)": "No (floor $3,000)",
      "Decision change (Oct 14)": "",
      "Media status (v4)":
        "Complete; account on hold (scrub/flag) - no letter released",
    },
    {
      "File #": 22,
      Stage: "Pre-suit",
      "Client (fictional)": "Lakeshire Card Services, N.A. (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)":
        "Lakeshire Card Services, N.A. (fictional)",
      "Debtor (FAKE)": "Taylor Mockley",
      "Address (FAKE)":
        "254 Nowhere Rd, Apt 22, Faketown, MN 00022 (FICTIONAL)",
      "SSN (FAKE)": "922-00-0022",
      "Balance ($)": 12389.7,
      "Judgment amount ($)": null,
      "Charge-off date": "2019-08-17",
      "Last payment": "2019-02-13",
      "SOL date (est.)": "2025-02-13",
      "State / County": "MN / Dakota",
      "Case # (SIM)": null,
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": "Y",
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Owen Q. Sampleton",
      "Next action": "Time-barred: no suit, no threat of suit",
      "Letter / pleading needed":
        "Return to client (default) or SA-approved time-barred disclosure letter",
      Status:
        "SOL engine: last payment > 6 years ago (Minn. Stat. 541.05 [Verify])",
      "Balance meets suit floor (D8)": "No - time-barred",
      "Decision change (Oct 14)": "",
      "Media status (v4)":
        "Complete; account on hold (scrub/flag) - no letter released",
    },
    {
      "File #": 23,
      Stage: "Pre-suit",
      "Client (fictional)": "Quillstone Receivables Fund III, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)":
        "Driftless Installment Lending Co. (fictional)",
      "Debtor (FAKE)": "Parker Simulatski",
      "Address (FAKE)":
        "261 Imaginary Pkwy, Apt 23, Faketown, MN 00023 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0023",
      "Balance ($)": 13264.43,
      "Judgment amount ($)": null,
      "Charge-off date": "2019-09-15",
      "Last payment": "2019-03-14",
      "SOL date (est.)": "2025-03-14",
      "State / County": "MN / Stearns",
      "Case # (SIM)": null,
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": "Y",
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Owen Q. Sampleton",
      "Next action": "Time-barred: no suit, no threat of suit",
      "Letter / pleading needed":
        "Return to client (default) or SA-approved time-barred disclosure letter",
      Status:
        "SOL engine: last payment > 6 years ago (Minn. Stat. 541.05 [Verify])",
      "Balance meets suit floor (D8)": "No - time-barred",
      "Decision change (Oct 14)": "",
      "Media status (v4)":
        "Complete; account on hold (scrub/flag) - no letter released",
    },
    {
      "File #": 24,
      Stage: "Pre-suit",
      "Client (fictional)": "Fernhollow Portfolio Partners, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)": "Pinecrest Retail Card Co. (fictional)",
      "Debtor (FAKE)": "Dakota Fakenberg",
      "Address (FAKE)":
        "268 Fictional Ave, Apt 24, Faketown, MN 00024 (FICTIONAL)",
      "SSN (FAKE)": "924-00-0024",
      "Balance ($)": 8462.68,
      "Judgment amount ($)": null,
      "Charge-off date": "2025-01-08",
      "Last payment": "2024-06-13",
      "SOL date (est.)": "2030-06-13",
      "State / County": "MN / Hennepin",
      "Case # (SIM)": null,
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: "Y",
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Priya N. Testwell",
      "Next action": "Cease-and-desist received: stop communications",
      "Letter / pleading needed":
        "Final permitted notice only (1692c(c)): no further contact / specific remedy notice",
      Status: "Written cease letter received",
      "Balance meets suit floor (D8)": "Yes (floor $3,500)",
      "Decision change (Oct 14)": "",
      "Media status (v4)":
        "Complete; account on hold (scrub/flag) - no letter released",
    },
    {
      "File #": 25,
      Stage: "Pre-suit",
      "Client (fictional)": "Loonwater Credit Union (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)": "Loonwater Credit Union (fictional)",
      "Debtor (FAKE)": "Peyton Hypothetica",
      "Address (FAKE)": "275 Sample St, Apt 25, Faketown, MN 00025 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0025",
      "Balance ($)": 6357.55,
      "Judgment amount ($)": null,
      "Charge-off date": "2025-04-30",
      "Last payment": "2024-10-11",
      "SOL date (est.)": "2030-10-11",
      "State / County": "MN / Scott",
      "Case # (SIM)": null,
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": "Y",
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Priya N. Testwell",
      "Next action": "Attorney representation: counsel-only communications",
      "Letter / pleading needed": "Letter to consumer's counsel only",
      Status: "Consumer's counsel sent letter of representation",
      "Balance meets suit floor (D8)": "Yes (floor $3,000)",
      "Decision change (Oct 14)": "",
      "Media status (v4)":
        "Complete; account on hold (scrub/flag) - no letter released",
    },
    {
      "File #": 26,
      Stage: "Post-suit",
      "Client (fictional)": "Lakeshire Card Services, N.A. (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)":
        "Lakeshire Card Services, N.A. (fictional)",
      "Debtor (FAKE)": "Cameron Fictionman",
      "Address (FAKE)":
        "282 Testing Ln, Apt 26, Faketown, MN 00026 (FICTIONAL)",
      "SSN (FAKE)": "926-00-0026",
      "Balance ($)": 13415.89,
      "Judgment amount ($)": null,
      "Charge-off date": "2025-07-14",
      "Last payment": "2025-01-13",
      "SOL date (est.)": "2031-01-13",
      "State / County": "MN / Carver",
      "Case # (SIM)": "SIM-CAR-CV-25-0026",
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Calvin T. Draftley",
      "Next action": "No answer after 21 days: file action and default packet",
      "Letter / pleading needed":
        "Summons & complaint for filing; default judgment packet (affidavit of service, affidavit of default, SCRA affidavit + DMDC cert, affidavit of debt, 548.101 debt-buyer docs [Verify])",
      Status: "Pocket-served; 21-day answer period expired",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - litigation media set",
    },
    {
      "File #": 27,
      Stage: "Post-suit",
      "Client (fictional)": "Quillstone Receivables Fund III, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)": "Saltmarsh Bank USA (fictional)",
      "Debtor (FAKE)": "Jordan Sandboxer",
      "Address (FAKE)":
        "289 Mockingbird Way (fictional), Apt 27, Faketown, MN 00027 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0027",
      "Balance ($)": 10828.98,
      "Judgment amount ($)": null,
      "Charge-off date": "2024-03-12",
      "Last payment": "2023-08-24",
      "SOL date (est.)": "2029-08-24",
      "State / County": "MN / Anoka",
      "Case # (SIM)": "SIM-ANO-CV-25-0027",
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Calvin T. Draftley",
      "Next action": "No answer after 21 days: file action and default packet",
      "Letter / pleading needed":
        "Summons & complaint for filing; default judgment packet (affidavit of service, affidavit of default, SCRA affidavit + DMDC cert, affidavit of debt, 548.101 debt-buyer docs [Verify])",
      Status: "Pocket-served; 21-day answer period expired",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - litigation media set",
    },
    {
      "File #": 28,
      Stage: "Post-suit",
      "Client (fictional)": "Fernhollow Portfolio Partners, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)": "Saltmarsh Bank USA (fictional)",
      "Debtor (FAKE)": "Morgan Specimenko",
      "Address (FAKE)":
        "296 Placeholder Blvd, Apt 28, Faketown, MN 00028 (FICTIONAL)",
      "SSN (FAKE)": "928-00-0028",
      "Balance ($)": 8142.71,
      "Judgment amount ($)": null,
      "Charge-off date": "2023-09-16",
      "Last payment": "2023-04-01",
      "SOL date (est.)": "2029-04-01",
      "State / County": "MN / Olmsted",
      "Case # (SIM)": "SIM-OLM-CV-25-0028",
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Calvin T. Draftley",
      "Next action": "No answer after 21 days: file action and default packet",
      "Letter / pleading needed":
        "Summons & complaint for filing; default judgment packet (affidavit of service, affidavit of default, SCRA affidavit + DMDC cert, affidavit of debt, 548.101 debt-buyer docs [Verify])",
      Status: "Pocket-served; 21-day answer period expired",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - litigation media set",
    },
    {
      "File #": 29,
      Stage: "Post-suit",
      "Client (fictional)": "Loonwater Credit Union (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)": "Loonwater Credit Union (fictional)",
      "Debtor (FAKE)": "Skyler Fauxley",
      "Address (FAKE)":
        "303 Example Ct, Apt 29, Faketown, MN 00029 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0029",
      "Balance ($)": 9177.84,
      "Judgment amount ($)": null,
      "Charge-off date": "2023-08-11",
      "Last payment": "2023-03-05",
      "SOL date (est.)": "2029-03-05",
      "State / County": "MN / Ramsey",
      "Case # (SIM)": "SIM-RAM-CV-25-0029",
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Calvin T. Draftley",
      "Next action": "No answer after 21 days: file action and default packet",
      "Letter / pleading needed":
        "Summons & complaint for filing; default judgment packet (affidavit of service, affidavit of default, SCRA affidavit + DMDC cert, affidavit of debt, 548.101 debt-buyer docs [Verify])",
      Status: "Pocket-served; 21-day answer period expired",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - litigation media set",
    },
    {
      "File #": 30,
      Stage: "Post-suit",
      "Client (fictional)": "Lakeshire Card Services, N.A. (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)":
        "Lakeshire Card Services, N.A. (fictional)",
      "Debtor (FAKE)": "Rowan Notarealis",
      "Address (FAKE)":
        "310 Nowhere Rd, Apt 30, Faketown, MN 00030 (FICTIONAL)",
      "SSN (FAKE)": "930-00-0030",
      "Balance ($)": 1247.57,
      "Judgment amount ($)": null,
      "Charge-off date": "2025-01-16",
      "Last payment": "2024-08-16",
      "SOL date (est.)": "2030-08-16",
      "State / County": "MN / Wright",
      "Case # (SIM)": "SIM-WRI-CV-25-0030",
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Calvin T. Draftley",
      "Next action":
        "Summons approved: dispatch process server (pocket service)",
      "Letter / pleading needed":
        "Summons & complaint (unfiled); process-server instructions",
      Status: "SA attestation complete; complaint signed",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - litigation media set",
    },
    {
      "File #": 31,
      Stage: "Post-suit",
      "Client (fictional)": "Quillstone Receivables Fund III, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)": "Saltmarsh Bank USA (fictional)",
      "Debtor (FAKE)": "Hayden Sampleton",
      "Address (FAKE)":
        "317 Imaginary Pkwy, Apt 31, Faketown, MN 00031 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0031",
      "Balance ($)": 2867.98,
      "Judgment amount ($)": null,
      "Charge-off date": "2024-12-05",
      "Last payment": "2024-06-18",
      "SOL date (est.)": "2030-06-18",
      "State / County": "MN / Sherburne",
      "Case # (SIM)": "SIM-SHE-CV-25-0031",
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Calvin T. Draftley",
      "Next action":
        "Summons approved: dispatch process server (pocket service)",
      "Letter / pleading needed":
        "Summons & complaint (unfiled); process-server instructions",
      Status: "SA attestation complete; complaint signed",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - litigation media set",
    },
    {
      "File #": 32,
      Stage: "Post-suit",
      "Client (fictional)": "Fernhollow Portfolio Partners, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)": "Pinecrest Retail Card Co. (fictional)",
      "Debtor (FAKE)": "Sawyer Imaginario",
      "Address (FAKE)":
        "324 Fictional Ave, Apt 32, Faketown, MN 00032 (FICTIONAL)",
      "SSN (FAKE)": "932-00-0032",
      "Balance ($)": 13505.91,
      "Judgment amount ($)": null,
      "Charge-off date": "2024-09-02",
      "Last payment": "2024-03-30",
      "SOL date (est.)": "2030-03-30",
      "State / County": "MN / Washington",
      "Case # (SIM)": "SIM-WAS-CV-25-0032",
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Calvin T. Draftley",
      "Next action": "Monitor answer period",
      "Letter / pleading needed": "None; calendar answer deadline",
      Status: "Served 2026-10-01; answer due 2026-10-22",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - litigation media set",
    },
    {
      "File #": 33,
      Stage: "Post-suit",
      "Client (fictional)": "Loonwater Credit Union (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)": "Loonwater Credit Union (fictional)",
      "Debtor (FAKE)": "Drew Dummyfield",
      "Address (FAKE)": "331 Sample St, Apt 33, Faketown, MN 00033 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0033",
      "Balance ($)": 8053.28,
      "Judgment amount ($)": null,
      "Charge-off date": "2023-10-29",
      "Last payment": "2023-05-31",
      "SOL date (est.)": "2029-05-31",
      "State / County": "MN / St. Louis",
      "Case # (SIM)": "SIM-ST.-CV-25-0033",
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: "Y",
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Helena B. Fictio, Esq.",
      "Next action":
        "Pro se answer (general denial, disputes amount): file action, verify, offer conference",
      "Letter / pleading needed":
        "Verification letter (T-05); notice of filing; settlement conference letter",
      Status: "Answer received disputing amount",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - litigation media set",
    },
    {
      "File #": 34,
      Stage: "Post-suit",
      "Client (fictional)": "Lakeshire Card Services, N.A. (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)":
        "Lakeshire Card Services, N.A. (fictional)",
      "Debtor (FAKE)": "Casey Madeupson",
      "Address (FAKE)":
        "338 Testing Ln, Apt 34, Faketown, MN 00034 (FICTIONAL)",
      "SSN (FAKE)": "934-00-0034",
      "Balance ($)": 16347.01,
      "Judgment amount ($)": null,
      "Charge-off date": "2024-11-11",
      "Last payment": "2024-05-01",
      "SOL date (est.)": "2030-05-01",
      "State / County": "MN / Dakota",
      "Case # (SIM)": "SIM-DAK-CV-25-0034",
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": "Y",
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Helena B. Fictio, Esq.",
      "Next action": "Answer with FDCPA counterclaim by consumer counsel",
      "Letter / pleading needed":
        "Answer to counterclaim (draft); notice to client & carrier",
      Status: "Represented answer + FDCPA counterclaim",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - litigation media set",
    },
    {
      "File #": 35,
      Stage: "Post-suit",
      "Client (fictional)": "Quillstone Receivables Fund III, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)": "Saltmarsh Bank USA (fictional)",
      "Debtor (FAKE)": "Quinn Placeholderova",
      "Address (FAKE)":
        "345 Mockingbird Way (fictional), Apt 35, Faketown, MN 00035 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0035",
      "Balance ($)": 2348.01,
      "Judgment amount ($)": null,
      "Charge-off date": "2023-09-06",
      "Last payment": "2023-03-29",
      "SOL date (est.)": "2029-03-29",
      "State / County": "MN / Stearns",
      "Case # (SIM)": "SIM-STE-CV-25-0035",
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": "Y",
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Calvin T. Draftley",
      "Next action": "Discovery received: responses due in 30 days",
      "Letter / pleading needed":
        "Answers to interrogatories, responses to RFPs/RFAs (draft)",
      Status: "Consumer counsel served interrogatories, RFPs, RFAs",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - litigation media set",
    },
    {
      "File #": 36,
      Stage: "Post-suit",
      "Client (fictional)": "Fernhollow Portfolio Partners, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)": "Saltmarsh Bank USA (fictional)",
      "Debtor (FAKE)": "Reese Dryrunner",
      "Address (FAKE)":
        "352 Placeholder Blvd, Apt 36, Faketown, MN 00036 (FICTIONAL)",
      "SSN (FAKE)": "936-00-0036",
      "Balance ($)": 3010.1,
      "Judgment amount ($)": null,
      "Charge-off date": "2025-05-09",
      "Last payment": "2024-12-01",
      "SOL date (est.)": "2030-12-01",
      "State / County": "MN / Hennepin",
      "Case # (SIM)": "SIM-HEN-CV-25-0036",
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": "AAA",
      "Inherited from prior counsel": null,
      "Assigned staff": "Theodore V. Notreal, Esq.",
      "Next action":
        "Balance $3,010 < $10,000 arbitration minimum: dismiss court action without prejudice; return to client (D4)",
      "Letter / pleading needed":
        "Notice of voluntary dismissal without prejudice; client notice",
      Status: "Contract has AAA consumer arbitration clause; consumer elected",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "D4: next action; letter/pleading; outcome",
      "Media status (v4)": "n/a - returned to client (decision D4/D8)",
    },
    {
      "File #": 37,
      Stage: "Post-suit",
      "Client (fictional)": "Loonwater Credit Union (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)": "Loonwater Credit Union (fictional)",
      "Debtor (FAKE)": "Emerson Exampleson",
      "Address (FAKE)":
        "359 Example Ct, Apt 37, Faketown, MN 00037 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0037",
      "Balance ($)": 9828.63,
      "Judgment amount ($)": null,
      "Charge-off date": "2023-03-31",
      "Last payment": "2022-10-26",
      "SOL date (est.)": "2028-10-26",
      "State / County": "MN / Scott",
      "Case # (SIM)": "SIM-SCO-CV-25-0037",
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": "Y",
      "Time-barred": null,
      "Arbitration clause": "JAMS",
      "Inherited from prior counsel": null,
      "Assigned staff": "Theodore V. Notreal, Esq.",
      "Next action":
        "Balance $9,829 < $10,000: do not oppose motion to compel; dismiss without prejudice; return (D4)",
      "Letter / pleading needed":
        "Notice of voluntary dismissal without prejudice; client notice",
      Status: "JAMS clause; motion to compel filed; hearing in 28 days",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "D4: next action; letter/pleading; outcome",
      "Media status (v4)": "n/a - returned to client (decision D4/D8)",
    },
    {
      "File #": 38,
      Stage: "Post-suit",
      "Client (fictional)": "Lakeshire Card Services, N.A. (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)":
        "Lakeshire Card Services, N.A. (fictional)",
      "Debtor (FAKE)": "Logan Mockingham",
      "Address (FAKE)":
        "366 Nowhere Rd, Apt 38, Faketown, MN 00038 (FICTIONAL)",
      "SSN (FAKE)": "938-00-0038",
      "Balance ($)": 12576.44,
      "Judgment amount ($)": null,
      "Charge-off date": "2025-01-12",
      "Last payment": "2024-07-29",
      "SOL date (est.)": "2030-07-29",
      "State / County": "MN / Carver",
      "Case # (SIM)": "SIM-CAR-CV-25-0038",
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: "Y",
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Theodore V. Notreal, Esq.",
      "Next action": "Defendant died after service: stop case, probate claim",
      "Letter / pleading needed":
        "Suggestion of death; probate claim (T-06); dismissal without prejudice",
      Status:
        "Death confirmed post-service; estate open in Ramsey County (fictional)",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - litigation media set",
    },
    {
      "File #": 39,
      Stage: "Post-suit",
      "Client (fictional)": "Quillstone Receivables Fund III, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)": "Saltmarsh Bank USA (fictional)",
      "Debtor (FAKE)": "Blake Prototypo",
      "Address (FAKE)":
        "373 Imaginary Pkwy, Apt 39, Faketown, MN 00039 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0039",
      "Balance ($)": 3979.73,
      "Judgment amount ($)": null,
      "Charge-off date": "2023-12-31",
      "Last payment": "2023-06-10",
      "SOL date (est.)": "2029-06-10",
      "State / County": "MN / Anoka",
      "Case # (SIM)": "SIM-ANO-CV-25-0039",
      "Judgment date": null,
      "Judgment expires": null,
      BK: "Y",
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Theodore V. Notreal, Esq.",
      "Next action": "Ch. 13 filed after suit: stay; proof of claim",
      "Letter / pleading needed":
        "Notice of stay to court; Official Form 410 proof of claim (draft)",
      Status: "Ch. 13 filed 2026-09-15 (fictional SIM-BK-26-0612)",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - litigation media set",
    },
    {
      "File #": 40,
      Stage: "Post-suit",
      "Client (fictional)": "Fernhollow Portfolio Partners, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)": "Saltmarsh Bank USA (fictional)",
      "Debtor (FAKE)": "Avery Testerson",
      "Address (FAKE)":
        "380 Fictional Ave, Apt 40, Faketown, MN 00040 (FICTIONAL)",
      "SSN (FAKE)": "940-00-0040",
      "Balance ($)": 3842,
      "Judgment amount ($)": null,
      "Charge-off date": "2024-01-17",
      "Last payment": "2023-07-15",
      "SOL date (est.)": "2029-07-15",
      "State / County": "MN / Olmsted",
      "Case # (SIM)": "SIM-OLM-CV-25-0040",
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: "Y",
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Helena B. Fictio, Esq.",
      "Next action": "SCRA active duty found before default: no default",
      "Letter / pleading needed":
        "SCRA affidavit (active duty); request for stay / appointment of counsel [Verify 50 U.S.C. 3931]",
      Status: "Default packet drafted; DMDC re-check shows active duty",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - litigation media set",
    },
    {
      "File #": 41,
      Stage: "Post-suit",
      "Client (fictional)": "Loonwater Credit Union (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)": "Loonwater Credit Union (fictional)",
      "Debtor (FAKE)": "Riley Pretendwell",
      "Address (FAKE)": "387 Sample St, Apt 41, Faketown, MN 00041 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0041",
      "Balance ($)": 7158.7,
      "Judgment amount ($)": null,
      "Charge-off date": "2024-03-19",
      "Last payment": "2023-10-15",
      "SOL date (est.)": "2029-10-15",
      "State / County": "MN / Ramsey",
      "Case # (SIM)": "SIM-RAM-CV-25-0041",
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": "Y",
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Renata K. Verity",
      "Next action":
        "ID theft raised in answer: pause litigation, investigate; close as 'verified owed' only under the D3(b) two-link standard + SA signature",
      "Letter / pleading needed":
        "ID-theft response (T-04); stipulation to stay (draft)",
      Status: "Answer asserts identity theft; police report attached",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "D3: next action",
      "Media status (v4)":
        "Account-open documents requested for ID-theft investigation",
    },
    {
      "File #": 42,
      Stage: "Post-suit",
      "Client (fictional)": "Lakeshire Card Services, N.A. (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)":
        "Lakeshire Card Services, N.A. (fictional)",
      "Debtor (FAKE)": "Taylor Mockley",
      "Address (FAKE)":
        "394 Testing Ln, Apt 42, Faketown, MN 00042 (FICTIONAL)",
      "SSN (FAKE)": "942-00-0042",
      "Balance ($)": 13582.28,
      "Judgment amount ($)": null,
      "Charge-off date": "2024-10-25",
      "Last payment": "2024-04-26",
      "SOL date (est.)": "2030-04-26",
      "State / County": "MN / Wright",
      "Case # (SIM)": "SIM-WRI-CV-25-0042",
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: "Y",
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Renata K. Verity",
      "Next action": "Written FDCPA dispute after service",
      "Letter / pleading needed": "Verification letter (T-05) to consumer",
      Status: "Written dispute received 12 days after service",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)":
        "Verification packet requested; 5-business-day SLA; account on hold until sent",
    },
    {
      "File #": 43,
      Stage: "Post-suit",
      "Client (fictional)": "Quillstone Receivables Fund III, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)": "Saltmarsh Bank USA (fictional)",
      "Debtor (FAKE)": "Parker Simulatski",
      "Address (FAKE)":
        "401 Mockingbird Way (fictional), Apt 43, Faketown, MN 00043 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0043",
      "Balance ($)": 11867.09,
      "Judgment amount ($)": null,
      "Charge-off date": "2025-05-21",
      "Last payment": "2024-11-03",
      "SOL date (est.)": "2030-11-03",
      "State / County": "MN / Sherburne",
      "Case # (SIM)": "SIM-SHE-CV-25-0043",
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": "Y (Prior Counsel A, fictional)",
      "Assigned staff": "Calvin T. Draftley",
      "Next action":
        "Inherited suit: substitution of counsel; re-scrub; docket review",
      "Letter / pleading needed":
        "Notice of substitution of counsel; client transfer checklist",
      Status:
        "Transferred from Prior Counsel A (fictional); global hold on arrival",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)":
        "Inherited: prior-counsel media indexed; gaps checked by Media",
    },
    {
      "File #": 44,
      Stage: "Post-suit",
      "Client (fictional)": "Fernhollow Portfolio Partners, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)": "Pinecrest Retail Card Co. (fictional)",
      "Debtor (FAKE)": "Dakota Fakenberg",
      "Address (FAKE)":
        "408 Placeholder Blvd, Apt 44, Faketown, MN 00044 (FICTIONAL)",
      "SSN (FAKE)": "944-00-0044",
      "Balance ($)": 14905.32,
      "Judgment amount ($)": null,
      "Charge-off date": "2023-11-04",
      "Last payment": "2023-04-08",
      "SOL date (est.)": "2029-04-08",
      "State / County": "MN / Washington",
      "Case # (SIM)": "SIM-WAS-CV-25-0044",
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": "Y (Prior Counsel A, fictional)",
      "Assigned staff": "Calvin T. Draftley",
      "Next action":
        "Inherited suit: substitution of counsel; re-scrub; docket review",
      "Letter / pleading needed":
        "Notice of substitution of counsel; client transfer checklist",
      Status:
        "Transferred from Prior Counsel A (fictional); global hold on arrival",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)":
        "Inherited: prior-counsel media indexed; gaps checked by Media",
    },
    {
      "File #": 45,
      Stage: "Post-suit",
      "Client (fictional)": "Loonwater Credit Union (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)": "Loonwater Credit Union (fictional)",
      "Debtor (FAKE)": "Peyton Hypothetica",
      "Address (FAKE)":
        "415 Example Ct, Apt 45, Faketown, MN 00045 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0045",
      "Balance ($)": 3730.8,
      "Judgment amount ($)": null,
      "Charge-off date": "2023-06-12",
      "Last payment": "2022-11-26",
      "SOL date (est.)": "2028-11-26",
      "State / County": "MN / St. Louis",
      "Case # (SIM)": "SIM-ST.-CV-25-0045",
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": "Y (Prior Counsel A, fictional)",
      "Assigned staff": "Calvin T. Draftley",
      "Next action":
        "Inherited suit: substitution of counsel; re-scrub; docket review",
      "Letter / pleading needed":
        "Notice of substitution of counsel; client transfer checklist",
      Status:
        "Transferred from Prior Counsel A (fictional); global hold on arrival",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)":
        "Inherited: prior-counsel media indexed; gaps checked by Media",
    },
    {
      "File #": 46,
      Stage: "Post-suit",
      "Client (fictional)": "Lakeshire Card Services, N.A. (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)":
        "Lakeshire Card Services, N.A. (fictional)",
      "Debtor (FAKE)": "Cameron Fictionman",
      "Address (FAKE)":
        "422 Nowhere Rd, Apt 46, Faketown, MN 00046 (FICTIONAL)",
      "SSN (FAKE)": "946-00-0046",
      "Balance ($)": 12752.79,
      "Judgment amount ($)": null,
      "Charge-off date": "2018-09-03",
      "Last payment": "2018-03-02",
      "SOL date (est.)": "2024-03-02",
      "State / County": "MN / Dakota",
      "Case # (SIM)": "SIM-DAK-CV-25-0046",
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": "Y",
      "Arbitration clause": null,
      "Inherited from prior counsel": "Y (Prior Counsel A, fictional)",
      "Assigned staff": "Helena B. Fictio, Esq.",
      "Next action":
        "Dismiss with prejudice NOW; written client notice within 2 business days; SA-approved consumer letter (D5)",
      "Letter / pleading needed":
        "Notice of dismissal with prejudice; client notice; consumer letter",
      Status:
        "SOL engine: last payment 2018-03-02; prior counsel served 2025-06-10",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "D5: next action; letter/pleading",
      "Media status (v4)":
        "Inherited: prior-counsel media indexed; gaps checked by Media",
    },
    {
      "File #": 47,
      Stage: "Post-suit",
      "Client (fictional)": "Fernhollow Portfolio Partners, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)": "Pinecrest Retail Card Co. (fictional)",
      "Debtor (FAKE)": "Jordan Sandboxer",
      "Address (FAKE)":
        "429 Imaginary Pkwy, Apt 47, Faketown, MN 00047 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0047",
      "Balance ($)": 1497.56,
      "Judgment amount ($)": null,
      "Charge-off date": "2024-04-03",
      "Last payment": "2023-10-01",
      "SOL date (est.)": "2029-10-01",
      "State / County": "MN / Stearns",
      "Case # (SIM)": "SIM-STE-CV-25-0047",
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": "Y (Prior Counsel A, fictional)",
      "Assigned staff": "Calvin T. Draftley",
      "Next action": "Inherited default motion pending; 548.101 docs missing",
      "Letter / pleading needed":
        "Withdraw/continue default motion; media request",
      Status: "Bill of sale schedule missing from prior counsel's file",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)":
        "MISSING: account-level chain of title -> Media Exception queue (no demand, no suit)",
    },
    {
      "File #": 48,
      Stage: "Post-suit",
      "Client (fictional)": "Fernhollow Portfolio Partners, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)": "Pinecrest Retail Card Co. (fictional)",
      "Debtor (FAKE)": "Morgan Specimenko",
      "Address (FAKE)":
        "436 Fictional Ave, Apt 48, Faketown, MN 00048 (FICTIONAL)",
      "SSN (FAKE)": "948-00-0048",
      "Balance ($)": 3427.94,
      "Judgment amount ($)": null,
      "Charge-off date": "2025-03-09",
      "Last payment": "2024-08-11",
      "SOL date (est.)": "2030-08-11",
      "State / County": "MN / Hennepin",
      "Case # (SIM)": "SIM-HEN-CV-25-0048",
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: "Y",
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": "Y (Prior Counsel A, fictional)",
      "Assigned staff": "Priya N. Testwell",
      "Next action": "Inherited suit with cease letter on file",
      "Letter / pleading needed":
        "Communications via court filings only; no collection letters",
      Status: "Cease letter predates transfer",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)":
        "Inherited: prior-counsel media indexed; gaps checked by Media",
    },
    {
      "File #": 49,
      Stage: "Post-suit",
      "Client (fictional)": "Loonwater Credit Union (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)": "Loonwater Credit Union (fictional)",
      "Debtor (FAKE)": "Skyler Fauxley",
      "Address (FAKE)": "443 Sample St, Apt 49, Faketown, MN 00049 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0049",
      "Balance ($)": 5913.93,
      "Judgment amount ($)": null,
      "Charge-off date": "2024-05-07",
      "Last payment": "2023-10-27",
      "SOL date (est.)": "2029-10-27",
      "State / County": "MN / Scott",
      "Case # (SIM)": "SIM-SCO-CV-25-0049",
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": "Y (Prior Counsel A, fictional)",
      "Assigned staff": "Helena B. Fictio, Esq.",
      "Next action": "Inherited: settlement in principle",
      "Letter / pleading needed":
        "Stipulation for dismissal / payment agreement",
      Status: "Prior counsel reached a $2,400 settlement in principle",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)":
        "Inherited: prior-counsel media indexed; gaps checked by Media",
    },
    {
      "File #": 50,
      Stage: "Post-suit",
      "Client (fictional)": "Lakeshire Card Services, N.A. (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)":
        "Lakeshire Card Services, N.A. (fictional)",
      "Debtor (FAKE)": "Rowan Notarealis",
      "Address (FAKE)":
        "450 Testing Ln, Apt 50, Faketown, MN 00050 (FICTIONAL)",
      "SSN (FAKE)": "950-00-0050",
      "Balance ($)": 11184.5,
      "Judgment amount ($)": null,
      "Charge-off date": "2024-07-22",
      "Last payment": "2024-01-23",
      "SOL date (est.)": "2030-01-23",
      "State / County": "MN / Carver",
      "Case # (SIM)": "SIM-CAR-CV-25-0050",
      "Judgment date": null,
      "Judgment expires": null,
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": "Y (Prior Counsel A, fictional)",
      "Assigned staff": "Helena B. Fictio, Esq.",
      "Next action": "Inherited: hearing on calendar",
      "Letter / pleading needed": "Appearance; hearing prep memo",
      Status: "Summary judgment hearing set 2026-11-09",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)":
        "Inherited: prior-counsel media indexed; gaps checked by Media",
    },
    {
      "File #": 51,
      Stage: "Post-judgment",
      "Client (fictional)": "Quillstone Receivables Fund III, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)":
        "Driftless Installment Lending Co. (fictional)",
      "Debtor (FAKE)": "Hayden Sampleton",
      "Address (FAKE)":
        "457 Mockingbird Way (fictional), Apt 51, Faketown, MN 00051 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0051",
      "Balance ($)": 5366.3,
      "Judgment amount ($)": 6010.26,
      "Charge-off date": "2019-09-17",
      "Last payment": "2019-02-26",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Anoka",
      "Case # (SIM)": "SIM-ANO-CV-21-0051",
      "Judgment date": "2021-02-20",
      "Judgment expires": "2031-02-20",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Wanda L. Garnishwell",
      "Next action": "Earnings garnishment (employer found)",
      "Letter / pleading needed":
        "10-day notice of intent to garnish; garnishment summons; exemption notice; earnings disclosure (T-08)",
      Status: "Employer verified via permissible-purpose skip trace",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 52,
      Stage: "Post-judgment",
      "Client (fictional)": "Fernhollow Portfolio Partners, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)": "Saltmarsh Bank USA (fictional)",
      "Debtor (FAKE)": "Sawyer Imaginario",
      "Address (FAKE)":
        "464 Placeholder Blvd, Apt 52, Faketown, MN 00052 (FICTIONAL)",
      "SSN (FAKE)": "952-00-0052",
      "Balance ($)": 12396.97,
      "Judgment amount ($)": 13884.61,
      "Charge-off date": "2019-08-31",
      "Last payment": "2019-03-15",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Olmsted",
      "Case # (SIM)": "SIM-OLM-CV-21-0052",
      "Judgment date": "2020-11-01",
      "Judgment expires": "2030-11-01",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Wanda L. Garnishwell",
      "Next action": "Earnings garnishment (employer found)",
      "Letter / pleading needed":
        "10-day notice of intent to garnish; garnishment summons; exemption notice; earnings disclosure (T-08)",
      Status: "Employer verified via permissible-purpose skip trace",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 53,
      Stage: "Post-judgment",
      "Client (fictional)": "Loonwater Credit Union (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)": "Loonwater Credit Union (fictional)",
      "Debtor (FAKE)": "Drew Dummyfield",
      "Address (FAKE)":
        "471 Example Ct, Apt 53, Faketown, MN 00053 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0053",
      "Balance ($)": 7820.98,
      "Judgment amount ($)": 8759.5,
      "Charge-off date": "2023-01-13",
      "Last payment": "2022-07-18",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Ramsey",
      "Case # (SIM)": "SIM-RAM-CV-21-0053",
      "Judgment date": "2024-09-22",
      "Judgment expires": "2034-09-22",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Wanda L. Garnishwell",
      "Next action": "Earnings garnishment (employer found)",
      "Letter / pleading needed":
        "10-day notice of intent to garnish; garnishment summons; exemption notice; earnings disclosure (T-08)",
      Status: "Employer verified via permissible-purpose skip trace",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 54,
      Stage: "Post-judgment",
      "Client (fictional)": "Lakeshire Card Services, N.A. (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)":
        "Lakeshire Card Services, N.A. (fictional)",
      "Debtor (FAKE)": "Casey Madeupson",
      "Address (FAKE)":
        "478 Nowhere Rd, Apt 54, Faketown, MN 00054 (FICTIONAL)",
      "SSN (FAKE)": "954-00-0054",
      "Balance ($)": 12048.99,
      "Judgment amount ($)": 13494.87,
      "Charge-off date": "2023-02-01",
      "Last payment": "2022-07-07",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Wright",
      "Case # (SIM)": "SIM-WRI-CV-21-0054",
      "Judgment date": "2024-04-23",
      "Judgment expires": "2034-04-23",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Wanda L. Garnishwell",
      "Next action": "Earnings garnishment (employer found)",
      "Letter / pleading needed":
        "10-day notice of intent to garnish; garnishment summons; exemption notice; earnings disclosure (T-08)",
      Status: "Employer verified via permissible-purpose skip trace",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 55,
      Stage: "Post-judgment",
      "Client (fictional)": "Quillstone Receivables Fund III, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)":
        "Driftless Installment Lending Co. (fictional)",
      "Debtor (FAKE)": "Quinn Placeholderova",
      "Address (FAKE)":
        "485 Imaginary Pkwy, Apt 55, Faketown, MN 00055 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0055",
      "Balance ($)": 11072.67,
      "Judgment amount ($)": 12401.39,
      "Charge-off date": "2022-02-16",
      "Last payment": "2021-09-05",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Sherburne",
      "Case # (SIM)": "SIM-SHE-CV-21-0055",
      "Judgment date": "2023-06-02",
      "Judgment expires": "2033-06-02",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": "Y (Prior Counsel A, fictional)",
      "Assigned staff": "Wanda L. Garnishwell",
      "Next action": "Earnings garnishment (employer found)",
      "Letter / pleading needed":
        "10-day notice of intent to garnish; garnishment summons; exemption notice; earnings disclosure (T-08)",
      Status: "Employer verified via permissible-purpose skip trace",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 56,
      Stage: "Post-judgment",
      "Client (fictional)": "Fernhollow Portfolio Partners, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)": "Saltmarsh Bank USA (fictional)",
      "Debtor (FAKE)": "Reese Dryrunner",
      "Address (FAKE)":
        "492 Fictional Ave, Apt 56, Faketown, MN 00056 (FICTIONAL)",
      "SSN (FAKE)": "956-00-0056",
      "Balance ($)": 5939.84,
      "Judgment amount ($)": 6652.62,
      "Charge-off date": "2020-05-05",
      "Last payment": "2019-10-20",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Washington",
      "Case # (SIM)": "SIM-WAS-CV-21-0056",
      "Judgment date": "2022-04-01",
      "Judgment expires": "2032-04-01",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Wanda L. Garnishwell",
      "Next action": "Earnings garnishment (employer found)",
      "Letter / pleading needed":
        "10-day notice of intent to garnish; garnishment summons; exemption notice; earnings disclosure (T-08)",
      Status: "Employer verified via permissible-purpose skip trace",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 57,
      Stage: "Post-judgment",
      "Client (fictional)": "Loonwater Credit Union (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)": "Loonwater Credit Union (fictional)",
      "Debtor (FAKE)": "Emerson Exampleson",
      "Address (FAKE)": "499 Sample St, Apt 57, Faketown, MN 00057 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0057",
      "Balance ($)": 1190.06,
      "Judgment amount ($)": 1332.87,
      "Charge-off date": "2021-04-08",
      "Last payment": "2020-10-31",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / St. Louis",
      "Case # (SIM)": "SIM-ST.-CV-21-0057",
      "Judgment date": "2023-02-10",
      "Judgment expires": "2033-02-10",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Wanda L. Garnishwell",
      "Next action": "Earnings garnishment (employer found)",
      "Letter / pleading needed":
        "10-day notice of intent to garnish; garnishment summons; exemption notice; earnings disclosure (T-08)",
      Status: "Employer verified via permissible-purpose skip trace",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 58,
      Stage: "Post-judgment",
      "Client (fictional)": "Lakeshire Card Services, N.A. (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)":
        "Lakeshire Card Services, N.A. (fictional)",
      "Debtor (FAKE)": "Logan Mockingham",
      "Address (FAKE)":
        "506 Testing Ln, Apt 58, Faketown, MN 00058 (FICTIONAL)",
      "SSN (FAKE)": "958-00-0058",
      "Balance ($)": 9128.95,
      "Judgment amount ($)": 10224.42,
      "Charge-off date": "2020-04-07",
      "Last payment": "2019-10-12",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Dakota",
      "Case # (SIM)": "SIM-DAK-CV-21-0058",
      "Judgment date": "2022-01-27",
      "Judgment expires": "2032-01-27",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Wanda L. Garnishwell",
      "Next action": "Earnings garnishment (employer found)",
      "Letter / pleading needed":
        "10-day notice of intent to garnish; garnishment summons; exemption notice; earnings disclosure (T-08)",
      Status: "Employer verified via permissible-purpose skip trace",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 59,
      Stage: "Post-judgment",
      "Client (fictional)": "Quillstone Receivables Fund III, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)": "Saltmarsh Bank USA (fictional)",
      "Debtor (FAKE)": "Blake Prototypo",
      "Address (FAKE)":
        "513 Mockingbird Way (fictional), Apt 59, Faketown, MN 00059 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0059",
      "Balance ($)": 14669.58,
      "Judgment amount ($)": 16429.93,
      "Charge-off date": "2023-04-10",
      "Last payment": "2022-09-18",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Stearns",
      "Case # (SIM)": "SIM-STE-CV-21-0059",
      "Judgment date": "2024-07-29",
      "Judgment expires": "2034-07-29",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Wanda L. Garnishwell",
      "Next action": "Earnings garnishment (employer found)",
      "Letter / pleading needed":
        "10-day notice of intent to garnish; garnishment summons; exemption notice; earnings disclosure (T-08)",
      Status: "Employer verified via permissible-purpose skip trace",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 60,
      Stage: "Post-judgment",
      "Client (fictional)": "Fernhollow Portfolio Partners, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)": "Pinecrest Retail Card Co. (fictional)",
      "Debtor (FAKE)": "Avery Testerson",
      "Address (FAKE)":
        "520 Placeholder Blvd, Apt 60, Faketown, MN 00060 (FICTIONAL)",
      "SSN (FAKE)": "960-00-0060",
      "Balance ($)": 3984.44,
      "Judgment amount ($)": 4462.57,
      "Charge-off date": "2022-01-16",
      "Last payment": "2021-08-02",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Hennepin",
      "Case # (SIM)": "SIM-HEN-CV-21-0060",
      "Judgment date": "2023-06-04",
      "Judgment expires": "2033-06-04",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Wanda L. Garnishwell",
      "Next action": "Earnings garnishment (employer found)",
      "Letter / pleading needed":
        "10-day notice of intent to garnish; garnishment summons; exemption notice; earnings disclosure (T-08)",
      Status: "Employer verified via permissible-purpose skip trace",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 61,
      Stage: "Post-judgment",
      "Client (fictional)": "Loonwater Credit Union (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)": "Loonwater Credit Union (fictional)",
      "Debtor (FAKE)": "Riley Pretendwell",
      "Address (FAKE)":
        "527 Example Ct, Apt 61, Faketown, MN 00061 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0061",
      "Balance ($)": 7644.76,
      "Judgment amount ($)": 8562.13,
      "Charge-off date": "2020-09-06",
      "Last payment": "2020-04-09",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Scott",
      "Case # (SIM)": "SIM-SCO-CV-21-0061",
      "Judgment date": "2022-02-10",
      "Judgment expires": "2032-02-10",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Wanda L. Garnishwell",
      "Next action": "Bank account garnishment",
      "Letter / pleading needed":
        "Garnishment summons to bank; exemption notice & claim form (571.912 [Verify])",
      Status: "Bank identified; no prior exemption claim",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 62,
      Stage: "Post-judgment",
      "Client (fictional)": "Lakeshire Card Services, N.A. (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)":
        "Lakeshire Card Services, N.A. (fictional)",
      "Debtor (FAKE)": "Taylor Mockley",
      "Address (FAKE)":
        "534 Nowhere Rd, Apt 62, Faketown, MN 00062 (FICTIONAL)",
      "SSN (FAKE)": "962-00-0062",
      "Balance ($)": 7668.12,
      "Judgment amount ($)": 8588.29,
      "Charge-off date": "2022-10-27",
      "Last payment": "2022-04-23",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Carver",
      "Case # (SIM)": "SIM-CAR-CV-21-0062",
      "Judgment date": "2024-07-28",
      "Judgment expires": "2034-07-28",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Wanda L. Garnishwell",
      "Next action": "Bank account garnishment",
      "Letter / pleading needed":
        "Garnishment summons to bank; exemption notice & claim form (571.912 [Verify])",
      Status: "Bank identified; no prior exemption claim",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 63,
      Stage: "Post-judgment",
      "Client (fictional)": "Quillstone Receivables Fund III, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)": "Saltmarsh Bank USA (fictional)",
      "Debtor (FAKE)": "Parker Simulatski",
      "Address (FAKE)":
        "541 Imaginary Pkwy, Apt 63, Faketown, MN 00063 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0063",
      "Balance ($)": 1206.08,
      "Judgment amount ($)": 1350.81,
      "Charge-off date": "2023-06-04",
      "Last payment": "2022-11-24",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Anoka",
      "Case # (SIM)": "SIM-ANO-CV-21-0063",
      "Judgment date": "2024-11-13",
      "Judgment expires": "2034-11-13",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": "Y (Prior Counsel A, fictional)",
      "Assigned staff": "Wanda L. Garnishwell",
      "Next action": "Bank account garnishment",
      "Letter / pleading needed":
        "Garnishment summons to bank; exemption notice & claim form (571.912 [Verify])",
      Status: "Bank identified; no prior exemption claim",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 64,
      Stage: "Post-judgment",
      "Client (fictional)": "Fernhollow Portfolio Partners, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)": "Pinecrest Retail Card Co. (fictional)",
      "Debtor (FAKE)": "Dakota Fakenberg",
      "Address (FAKE)":
        "548 Fictional Ave, Apt 64, Faketown, MN 00064 (FICTIONAL)",
      "SSN (FAKE)": "964-00-0064",
      "Balance ($)": 4574.53,
      "Judgment amount ($)": 5123.47,
      "Charge-off date": "2021-01-15",
      "Last payment": "2020-07-21",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Olmsted",
      "Case # (SIM)": "SIM-OLM-CV-21-0064",
      "Judgment date": "2022-03-18",
      "Judgment expires": "2032-03-18",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Wanda L. Garnishwell",
      "Next action": "Bank account garnishment",
      "Letter / pleading needed":
        "Garnishment summons to bank; exemption notice & claim form (571.912 [Verify])",
      Status: "Bank identified; no prior exemption claim",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 65,
      Stage: "Post-judgment",
      "Client (fictional)": "Loonwater Credit Union (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)": "Loonwater Credit Union (fictional)",
      "Debtor (FAKE)": "Peyton Hypothetica",
      "Address (FAKE)": "555 Sample St, Apt 65, Faketown, MN 00065 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0065",
      "Balance ($)": 8448.68,
      "Judgment amount ($)": 9462.52,
      "Charge-off date": "2020-09-16",
      "Last payment": "2020-03-29",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Ramsey",
      "Case # (SIM)": "SIM-RAM-CV-21-0065",
      "Judgment date": "2021-12-30",
      "Judgment expires": "2031-12-30",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Wanda L. Garnishwell",
      "Next action": "Bank account garnishment",
      "Letter / pleading needed":
        "Garnishment summons to bank; exemption notice & claim form (571.912 [Verify])",
      Status: "Bank identified; no prior exemption claim",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 66,
      Stage: "Post-judgment",
      "Client (fictional)": "Lakeshire Card Services, N.A. (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)":
        "Lakeshire Card Services, N.A. (fictional)",
      "Debtor (FAKE)": "Cameron Fictionman",
      "Address (FAKE)":
        "562 Testing Ln, Apt 66, Faketown, MN 00066 (FICTIONAL)",
      "SSN (FAKE)": "966-00-0066",
      "Balance ($)": 14814.57,
      "Judgment amount ($)": 16592.32,
      "Charge-off date": "2023-01-01",
      "Last payment": "2022-06-08",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Wright",
      "Case # (SIM)": "SIM-WRI-CV-21-0066",
      "Judgment date": "2024-06-21",
      "Judgment expires": "2034-06-21",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Wanda L. Garnishwell",
      "Next action": "Writ of execution / sheriff levy on non-exempt property",
      "Letter / pleading needed": "Writ of execution; sheriff instructions",
      Status: "Non-exempt vehicle equity identified (fictional)",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 67,
      Stage: "Post-judgment",
      "Client (fictional)": "Quillstone Receivables Fund III, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)": "Saltmarsh Bank USA (fictional)",
      "Debtor (FAKE)": "Jordan Sandboxer",
      "Address (FAKE)":
        "569 Mockingbird Way (fictional), Apt 67, Faketown, MN 00067 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0067",
      "Balance ($)": 7882.24,
      "Judgment amount ($)": 8828.11,
      "Charge-off date": "2018-10-01",
      "Last payment": "2018-03-06",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Sherburne",
      "Case # (SIM)": "SIM-SHE-CV-21-0067",
      "Judgment date": "2019-11-16",
      "Judgment expires": "2029-11-16",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Wanda L. Garnishwell",
      "Next action": "Writ of execution / sheriff levy on non-exempt property",
      "Letter / pleading needed": "Writ of execution; sheriff instructions",
      Status: "Non-exempt vehicle equity identified (fictional)",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 68,
      Stage: "Post-judgment",
      "Client (fictional)": "Fernhollow Portfolio Partners, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)": "Pinecrest Retail Card Co. (fictional)",
      "Debtor (FAKE)": "Morgan Specimenko",
      "Address (FAKE)":
        "576 Placeholder Blvd, Apt 68, Faketown, MN 00068 (FICTIONAL)",
      "SSN (FAKE)": "968-00-0068",
      "Balance ($)": 10077.2,
      "Judgment amount ($)": 11286.46,
      "Charge-off date": "2018-12-08",
      "Last payment": "2018-05-25",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Washington",
      "Case # (SIM)": "SIM-WAS-CV-21-0068",
      "Judgment date": "2016-07-15",
      "Judgment expires": "2026-07-15",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Helena B. Fictio, Esq.",
      "Next action":
        "Judgment LAPSED 2026-07-15 (10 years); no renewal possible; close and return to client; data-quality exception",
      "Letter / pleading needed": "Client notice of lapsed judgment",
      Status: "Judgment entered 2016-2017; expires 2026-2027",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)":
        "D1/D8: next action; letter/pleading; outcome",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 69,
      Stage: "Post-judgment",
      "Client (fictional)": "Loonwater Credit Union (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)": "Loonwater Credit Union (fictional)",
      "Debtor (FAKE)": "Skyler Fauxley",
      "Address (FAKE)":
        "583 Example Ct, Apt 69, Faketown, MN 00069 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0069",
      "Balance ($)": 3651.7,
      "Judgment amount ($)": 4089.9,
      "Charge-off date": "2020-07-24",
      "Last payment": "2020-02-17",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / St. Louis",
      "Case # (SIM)": "SIM-ST.-CV-21-0069",
      "Judgment date": "2017-08-15",
      "Judgment expires": "2027-08-15",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Helena B. Fictio, Esq.",
      "Next action":
        "Remaining judgment $4,090 >= $3,500 renewal floor: renew via action on judgment before 2027-08-15 if collectability is shown (D8)",
      "Letter / pleading needed":
        "Summons & complaint on judgment (541.04 [Verify]); client authority request",
      Status: "Judgment entered 2016-2017; expires 2026-2027",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "D8: next action",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 70,
      Stage: "Post-judgment",
      "Client (fictional)": "Lakeshire Card Services, N.A. (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)":
        "Lakeshire Card Services, N.A. (fictional)",
      "Debtor (FAKE)": "Rowan Notarealis",
      "Address (FAKE)":
        "590 Nowhere Rd, Apt 70, Faketown, MN 00070 (FICTIONAL)",
      "SSN (FAKE)": "970-00-0070",
      "Balance ($)": 2272.55,
      "Judgment amount ($)": 2545.26,
      "Charge-off date": "2022-10-24",
      "Last payment": "2022-05-16",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Dakota",
      "Case # (SIM)": "SIM-DAK-CV-21-0070",
      "Judgment date": "2016-09-15",
      "Judgment expires": "2026-09-15",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": "Y (Prior Counsel A, fictional)",
      "Assigned staff": "Helena B. Fictio, Esq.",
      "Next action":
        "Inherited judgment LAPSED 2026-09-15 under prior counsel; close; client notice within 2 business days (D5)",
      "Letter / pleading needed":
        "Client notice of lapsed judgment (prior-counsel defect)",
      Status: "Judgment entered 2016-2017; expires 2026-2027",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "D5: next action; letter/pleading; outcome",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 71,
      Stage: "Post-judgment",
      "Client (fictional)": "Quillstone Receivables Fund III, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)": "Saltmarsh Bank USA (fictional)",
      "Debtor (FAKE)": "Hayden Sampleton",
      "Address (FAKE)":
        "597 Imaginary Pkwy, Apt 71, Faketown, MN 00071 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0071",
      "Balance ($)": 10867.45,
      "Judgment amount ($)": 12171.54,
      "Charge-off date": "2019-08-13",
      "Last payment": "2019-01-23",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Stearns",
      "Case # (SIM)": "SIM-STE-CV-21-0071",
      "Judgment date": "2017-10-15",
      "Judgment expires": "2027-10-15",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Helena B. Fictio, Esq.",
      "Next action":
        "Remaining judgment $12,172 >= $3,500: renew via action on judgment before 2027-10-15 (D8)",
      "Letter / pleading needed":
        "Summons & complaint on judgment (541.04 [Verify]); client authority request",
      Status: "Judgment entered 2016-2017; expires 2026-2027",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "D8: next action",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 72,
      Stage: "Post-judgment",
      "Client (fictional)": "Fernhollow Portfolio Partners, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)": "Pinecrest Retail Card Co. (fictional)",
      "Debtor (FAKE)": "Sawyer Imaginario",
      "Address (FAKE)":
        "604 Fictional Ave, Apt 72, Faketown, MN 00072 (FICTIONAL)",
      "SSN (FAKE)": "972-00-0072",
      "Balance ($)": 16191.47,
      "Judgment amount ($)": 18134.45,
      "Charge-off date": "2022-12-01",
      "Last payment": "2022-05-12",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Hennepin",
      "Case # (SIM)": "SIM-HEN-CV-21-0072",
      "Judgment date": "2024-10-05",
      "Judgment expires": "2034-10-05",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Felix O. Ledgerton",
      "Next action": "Consumer requests payment plan",
      "Letter / pleading needed":
        "Payment-plan agreement / stipulation; garnishment release if applicable",
      Status: "Consumer called; affordability reviewed",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 73,
      Stage: "Post-judgment",
      "Client (fictional)": "Loonwater Credit Union (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)": "Loonwater Credit Union (fictional)",
      "Debtor (FAKE)": "Drew Dummyfield",
      "Address (FAKE)": "611 Sample St, Apt 73, Faketown, MN 00073 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0073",
      "Balance ($)": 4539.04,
      "Judgment amount ($)": 5083.72,
      "Charge-off date": "2020-11-15",
      "Last payment": "2020-06-04",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Scott",
      "Case # (SIM)": "SIM-SCO-CV-21-0073",
      "Judgment date": "2022-10-03",
      "Judgment expires": "2032-10-03",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Felix O. Ledgerton",
      "Next action": "Consumer requests payment plan",
      "Letter / pleading needed":
        "Payment-plan agreement / stipulation; garnishment release if applicable",
      Status: "Consumer called; affordability reviewed",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 74,
      Stage: "Post-judgment",
      "Client (fictional)": "Lakeshire Card Services, N.A. (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)":
        "Lakeshire Card Services, N.A. (fictional)",
      "Debtor (FAKE)": "Casey Madeupson",
      "Address (FAKE)":
        "618 Testing Ln, Apt 74, Faketown, MN 00074 (FICTIONAL)",
      "SSN (FAKE)": "974-00-0074",
      "Balance ($)": 15120.23,
      "Judgment amount ($)": 16934.66,
      "Charge-off date": "2021-12-04",
      "Last payment": "2021-06-12",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Carver",
      "Case # (SIM)": "SIM-CAR-CV-21-0074",
      "Judgment date": "2023-06-11",
      "Judgment expires": "2033-06-11",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": "Y (Prior Counsel A, fictional)",
      "Assigned staff": "Felix O. Ledgerton",
      "Next action": "Consumer requests payment plan",
      "Letter / pleading needed":
        "Payment-plan agreement / stipulation; garnishment release if applicable",
      Status: "Consumer called; affordability reviewed",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 75,
      Stage: "Post-judgment",
      "Client (fictional)": "Quillstone Receivables Fund III, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)":
        "Driftless Installment Lending Co. (fictional)",
      "Debtor (FAKE)": "Quinn Placeholderova",
      "Address (FAKE)":
        "625 Mockingbird Way (fictional), Apt 75, Faketown, MN 00075 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0075",
      "Balance ($)": 9070.76,
      "Judgment amount ($)": 10159.25,
      "Charge-off date": "2020-06-19",
      "Last payment": "2019-11-29",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Anoka",
      "Case # (SIM)": "SIM-ANO-CV-21-0075",
      "Judgment date": "2021-09-15",
      "Judgment expires": "2031-09-15",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Felix O. Ledgerton",
      "Next action": "Consumer requests payment plan",
      "Letter / pleading needed":
        "Payment-plan agreement / stipulation; garnishment release if applicable",
      Status: "Consumer called; affordability reviewed",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 76,
      Stage: "Post-judgment",
      "Client (fictional)": "Fernhollow Portfolio Partners, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)": "Saltmarsh Bank USA (fictional)",
      "Debtor (FAKE)": "Reese Dryrunner",
      "Address (FAKE)":
        "632 Placeholder Blvd, Apt 76, Faketown, MN 00076 (FICTIONAL)",
      "SSN (FAKE)": "976-00-0076",
      "Balance ($)": 8026.34,
      "Judgment amount ($)": 8989.5,
      "Charge-off date": "2022-06-05",
      "Last payment": "2021-12-28",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Olmsted",
      "Case # (SIM)": "SIM-OLM-CV-21-0076",
      "Judgment date": "2024-01-09",
      "Judgment expires": "2034-01-09",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Felix O. Ledgerton",
      "Next action": "Consumer requests payment plan",
      "Letter / pleading needed":
        "Payment-plan agreement / stipulation; garnishment release if applicable",
      Status: "Consumer called; affordability reviewed",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 77,
      Stage: "Post-judgment",
      "Client (fictional)": "Loonwater Credit Union (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)": "Loonwater Credit Union (fictional)",
      "Debtor (FAKE)": "Emerson Exampleson",
      "Address (FAKE)":
        "639 Example Ct, Apt 77, Faketown, MN 00077 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0077",
      "Balance ($)": 6566.76,
      "Judgment amount ($)": 7354.77,
      "Charge-off date": "2023-06-23",
      "Last payment": "2022-12-18",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Ramsey",
      "Case # (SIM)": "SIM-RAM-CV-21-0077",
      "Judgment date": "2024-12-07",
      "Judgment expires": "2034-12-07",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Felix O. Ledgerton",
      "Next action": "Consumer requests payment plan",
      "Letter / pleading needed":
        "Payment-plan agreement / stipulation; garnishment release if applicable",
      Status: "Consumer called; affordability reviewed",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 78,
      Stage: "Post-judgment",
      "Client (fictional)": "Lakeshire Card Services, N.A. (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)":
        "Lakeshire Card Services, N.A. (fictional)",
      "Debtor (FAKE)": "Logan Mockingham",
      "Address (FAKE)":
        "646 Nowhere Rd, Apt 78, Faketown, MN 00078 (FICTIONAL)",
      "SSN (FAKE)": "978-00-0078",
      "Balance ($)": 3725.33,
      "Judgment amount ($)": 4172.37,
      "Charge-off date": "2020-10-20",
      "Last payment": "2020-04-06",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Wright",
      "Case # (SIM)": "SIM-WRI-CV-21-0078",
      "Judgment date": "2022-02-20",
      "Judgment expires": "2032-02-20",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Wanda L. Garnishwell",
      "Next action": "Paid in full: file satisfaction of judgment",
      "Letter / pleading needed":
        "Satisfaction of judgment (T-09); garnishment releases",
      Status: "Final payment cleared trust 2026-10-0x",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 79,
      Stage: "Post-judgment",
      "Client (fictional)": "Quillstone Receivables Fund III, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)": "Saltmarsh Bank USA (fictional)",
      "Debtor (FAKE)": "Blake Prototypo",
      "Address (FAKE)":
        "653 Imaginary Pkwy, Apt 79, Faketown, MN 00079 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0079",
      "Balance ($)": 14830.97,
      "Judgment amount ($)": 16610.69,
      "Charge-off date": "2018-09-20",
      "Last payment": "2018-04-03",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Sherburne",
      "Case # (SIM)": "SIM-SHE-CV-21-0079",
      "Judgment date": "2019-12-13",
      "Judgment expires": "2029-12-13",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Wanda L. Garnishwell",
      "Next action": "Paid in full: file satisfaction of judgment",
      "Letter / pleading needed":
        "Satisfaction of judgment (T-09); garnishment releases",
      Status: "Final payment cleared trust 2026-10-0x",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 80,
      Stage: "Post-judgment",
      "Client (fictional)": "Fernhollow Portfolio Partners, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)": "Saltmarsh Bank USA (fictional)",
      "Debtor (FAKE)": "Avery Testerson",
      "Address (FAKE)":
        "660 Fictional Ave, Apt 80, Faketown, MN 00080 (FICTIONAL)",
      "SSN (FAKE)": "980-00-0080",
      "Balance ($)": 9351.54,
      "Judgment amount ($)": 10473.72,
      "Charge-off date": "2020-12-25",
      "Last payment": "2020-07-23",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Washington",
      "Case # (SIM)": "SIM-WAS-CV-21-0080",
      "Judgment date": "2022-09-16",
      "Judgment expires": "2032-09-16",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Wanda L. Garnishwell",
      "Next action": "Paid in full: file satisfaction of judgment",
      "Letter / pleading needed":
        "Satisfaction of judgment (T-09); garnishment releases",
      Status: "Final payment cleared trust 2026-10-0x",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 81,
      Stage: "Post-judgment",
      "Client (fictional)": "Loonwater Credit Union (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)": "Loonwater Credit Union (fictional)",
      "Debtor (FAKE)": "Riley Pretendwell",
      "Address (FAKE)": "667 Sample St, Apt 81, Faketown, MN 00081 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0081",
      "Balance ($)": 15961.54,
      "Judgment amount ($)": 17876.92,
      "Charge-off date": "2023-06-12",
      "Last payment": "2022-12-06",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / St. Louis",
      "Case # (SIM)": "SIM-ST.-CV-21-0081",
      "Judgment date": "2025-01-09",
      "Judgment expires": "2035-01-09",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Wanda L. Garnishwell",
      "Next action": "Paid in full: file satisfaction of judgment",
      "Letter / pleading needed":
        "Satisfaction of judgment (T-09); garnishment releases",
      Status: "Final payment cleared trust 2026-10-0x",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 82,
      Stage: "Post-judgment",
      "Client (fictional)": "Lakeshire Card Services, N.A. (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)":
        "Lakeshire Card Services, N.A. (fictional)",
      "Debtor (FAKE)": "Taylor Mockley",
      "Address (FAKE)":
        "674 Testing Ln, Apt 82, Faketown, MN 00082 (FICTIONAL)",
      "SSN (FAKE)": "982-00-0082",
      "Balance ($)": 6335.55,
      "Judgment amount ($)": 7095.82,
      "Charge-off date": "2018-12-15",
      "Last payment": "2018-07-17",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Dakota",
      "Case # (SIM)": "SIM-DAK-CV-21-0082",
      "Judgment date": "2020-09-10",
      "Judgment expires": "2030-09-10",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Wanda L. Garnishwell",
      "Next action": "Paid in full: file satisfaction of judgment",
      "Letter / pleading needed":
        "Satisfaction of judgment (T-09); garnishment releases",
      Status: "Final payment cleared trust 2026-10-0x",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 83,
      Stage: "Post-judgment",
      "Client (fictional)": "Quillstone Receivables Fund III, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)":
        "Driftless Installment Lending Co. (fictional)",
      "Debtor (FAKE)": "Parker Simulatski",
      "Address (FAKE)":
        "681 Mockingbird Way (fictional), Apt 83, Faketown, MN 00083 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0083",
      "Balance ($)": 6226.52,
      "Judgment amount ($)": 6973.7,
      "Charge-off date": "2021-07-20",
      "Last payment": "2020-12-30",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Stearns",
      "Case # (SIM)": "SIM-STE-CV-21-0083",
      "Judgment date": "2023-01-03",
      "Judgment expires": "2033-01-03",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Wanda L. Garnishwell",
      "Next action": "Active garnishment: periodic reconciliation",
      "Letter / pleading needed":
        "Garnishment payment reconciliation; renewal of 70-day leg [Verify]",
      Status: "Garnishment active; payments posting",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 84,
      Stage: "Post-judgment",
      "Client (fictional)": "Fernhollow Portfolio Partners, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)": "Pinecrest Retail Card Co. (fictional)",
      "Debtor (FAKE)": "Dakota Fakenberg",
      "Address (FAKE)":
        "688 Placeholder Blvd, Apt 84, Faketown, MN 00084 (FICTIONAL)",
      "SSN (FAKE)": "984-00-0084",
      "Balance ($)": 13198.17,
      "Judgment amount ($)": 14781.95,
      "Charge-off date": "2020-12-16",
      "Last payment": "2020-05-28",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Hennepin",
      "Case # (SIM)": "SIM-HEN-CV-21-0084",
      "Judgment date": "2022-03-18",
      "Judgment expires": "2032-03-18",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Wanda L. Garnishwell",
      "Next action": "Active garnishment: periodic reconciliation",
      "Letter / pleading needed":
        "Garnishment payment reconciliation; renewal of 70-day leg [Verify]",
      Status: "Garnishment active; payments posting",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 85,
      Stage: "Post-judgment",
      "Client (fictional)": "Loonwater Credit Union (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)": "Loonwater Credit Union (fictional)",
      "Debtor (FAKE)": "Peyton Hypothetica",
      "Address (FAKE)":
        "695 Example Ct, Apt 85, Faketown, MN 00085 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0085",
      "Balance ($)": 5561.63,
      "Judgment amount ($)": 6229.03,
      "Charge-off date": "2020-10-16",
      "Last payment": "2020-04-18",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Scott",
      "Case # (SIM)": "SIM-SCO-CV-21-0085",
      "Judgment date": "2022-04-29",
      "Judgment expires": "2032-04-29",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Wanda L. Garnishwell",
      "Next action": "Active garnishment: periodic reconciliation",
      "Letter / pleading needed":
        "Garnishment payment reconciliation; renewal of 70-day leg [Verify]",
      Status: "Garnishment active; payments posting",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 86,
      Stage: "Post-judgment",
      "Client (fictional)": "Lakeshire Card Services, N.A. (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)":
        "Lakeshire Card Services, N.A. (fictional)",
      "Debtor (FAKE)": "Cameron Fictionman",
      "Address (FAKE)":
        "702 Nowhere Rd, Apt 86, Faketown, MN 00086 (FICTIONAL)",
      "SSN (FAKE)": "986-00-0086",
      "Balance ($)": 7960.09,
      "Judgment amount ($)": 8915.3,
      "Charge-off date": "2019-04-19",
      "Last payment": "2018-11-02",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Carver",
      "Case # (SIM)": "SIM-CAR-CV-21-0086",
      "Judgment date": "2020-07-04",
      "Judgment expires": "2030-07-04",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Wanda L. Garnishwell",
      "Next action": "Exemption claim received (SSA/benefit funds)",
      "Letter / pleading needed":
        "Release of garnishment; objection only if attorney approves",
      Status:
        "Debtor returned exemption claim form citing Social Security deposits",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 87,
      Stage: "Post-judgment",
      "Client (fictional)": "Quillstone Receivables Fund III, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)":
        "Driftless Installment Lending Co. (fictional)",
      "Debtor (FAKE)": "Jordan Sandboxer",
      "Address (FAKE)":
        "709 Imaginary Pkwy, Apt 87, Faketown, MN 00087 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0087",
      "Balance ($)": 15321.41,
      "Judgment amount ($)": 17159.98,
      "Charge-off date": "2019-09-15",
      "Last payment": "2019-03-06",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Anoka",
      "Case # (SIM)": "SIM-ANO-CV-21-0087",
      "Judgment date": "2021-06-24",
      "Judgment expires": "2031-06-24",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Wanda L. Garnishwell",
      "Next action": "Exemption claim received (SSA/benefit funds)",
      "Letter / pleading needed":
        "Release of garnishment; objection only if attorney approves",
      Status:
        "Debtor returned exemption claim form citing Social Security deposits",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 88,
      Stage: "Post-judgment",
      "Client (fictional)": "Fernhollow Portfolio Partners, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)": "Pinecrest Retail Card Co. (fictional)",
      "Debtor (FAKE)": "Morgan Specimenko",
      "Address (FAKE)":
        "716 Fictional Ave, Apt 88, Faketown, MN 00088 (FICTIONAL)",
      "SSN (FAKE)": "988-00-0088",
      "Balance ($)": 11119.44,
      "Judgment amount ($)": 12453.77,
      "Charge-off date": "2019-05-17",
      "Last payment": "2018-11-16",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Olmsted",
      "Case # (SIM)": "SIM-OLM-CV-21-0088",
      "Judgment date": "2020-10-28",
      "Judgment expires": "2030-10-28",
      BK: null,
      Deceased: "Y",
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Theodore V. Notreal, Esq.",
      "Next action": "Judgment debtor deceased: probate claim",
      "Letter / pleading needed":
        "Probate claim (T-06); release of garnishment",
      Status: "Death confirmed; Dakota County estate (fictional)",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 89,
      Stage: "Post-judgment",
      "Client (fictional)": "Loonwater Credit Union (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)": "Loonwater Credit Union (fictional)",
      "Debtor (FAKE)": "Skyler Fauxley",
      "Address (FAKE)": "723 Sample St, Apt 89, Faketown, MN 00089 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0089",
      "Balance ($)": 6428.36,
      "Judgment amount ($)": 7199.76,
      "Charge-off date": "2022-11-22",
      "Last payment": "2022-04-30",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Ramsey",
      "Case # (SIM)": "SIM-RAM-CV-21-0089",
      "Judgment date": "2024-03-05",
      "Judgment expires": "2034-03-05",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": "Y",
      Cease: null,
      "Attorney rep": "Y",
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Helena B. Fictio, Esq.",
      "Next action":
        "Motion to vacate judgment alleging ID theft (Rule 60.02); close as 'verified owed' only under the D3(b) two-link standard + SA signature",
      "Letter / pleading needed":
        "Response or stipulation to vacate; ID-theft response (T-04)",
      Status: "Consumer counsel moved to vacate; FTC report attached",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "D3: next action",
      "Media status (v4)":
        "Account-open documents requested for ID-theft investigation",
    },
    {
      "File #": 90,
      Stage: "Post-judgment",
      "Client (fictional)": "Lakeshire Card Services, N.A. (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)":
        "Lakeshire Card Services, N.A. (fictional)",
      "Debtor (FAKE)": "Rowan Notarealis",
      "Address (FAKE)":
        "730 Testing Ln, Apt 90, Faketown, MN 00090 (FICTIONAL)",
      "SSN (FAKE)": "990-00-0090",
      "Balance ($)": 13101.27,
      "Judgment amount ($)": 14673.42,
      "Charge-off date": "2018-12-10",
      "Last payment": "2018-06-29",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Wright",
      "Case # (SIM)": "SIM-WRI-CV-21-0090",
      "Judgment date": "2020-08-26",
      "Judgment expires": "2030-08-26",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": "Y",
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Renata K. Verity",
      "Next action":
        "Pause enforcement 45 days; hold garnishee funds in trust; T-04 document request; investigate under D3(b) (D7)",
      "Letter / pleading needed":
        "ID-theft response (T-04); internal hold of garnishee remittances",
      Status: "Debtor called after garnishment notice claiming ID theft",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "D7: next action; letter/pleading",
      "Media status (v4)":
        "Account-open documents requested for ID-theft investigation",
    },
    {
      "File #": 91,
      Stage: "Post-judgment",
      "Client (fictional)": "Quillstone Receivables Fund III, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)": "Saltmarsh Bank USA (fictional)",
      "Debtor (FAKE)": "Hayden Sampleton",
      "Address (FAKE)":
        "737 Mockingbird Way (fictional), Apt 91, Faketown, MN 00091 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0091",
      "Balance ($)": 14991.5,
      "Judgment amount ($)": 16790.48,
      "Charge-off date": "2020-09-23",
      "Last payment": "2020-04-19",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Sherburne",
      "Case # (SIM)": "SIM-SHE-CV-21-0091",
      "Judgment date": "2021-12-17",
      "Judgment expires": "2031-12-17",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: "Y",
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Renata K. Verity",
      "Next action": "Written dispute on a judgment account",
      "Letter / pleading needed":
        "Verification letter (T-05) attaching judgment copy",
      Status: "Written dispute received",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)":
        "Verification packet requested; 5-business-day SLA; account on hold until sent",
    },
    {
      "File #": 92,
      Stage: "Post-judgment",
      "Client (fictional)": "Fernhollow Portfolio Partners, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)": "Pinecrest Retail Card Co. (fictional)",
      "Debtor (FAKE)": "Sawyer Imaginario",
      "Address (FAKE)":
        "744 Placeholder Blvd, Apt 92, Faketown, MN 00092 (FICTIONAL)",
      "SSN (FAKE)": "992-00-0092",
      "Balance ($)": 1322.11,
      "Judgment amount ($)": 1480.76,
      "Charge-off date": "2020-06-30",
      "Last payment": "2020-01-07",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Washington",
      "Case # (SIM)": "SIM-WAS-CV-21-0092",
      "Judgment date": "2022-03-07",
      "Judgment expires": "2032-03-07",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: "Y",
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Renata K. Verity",
      "Next action": "Written dispute on a judgment account",
      "Letter / pleading needed":
        "Verification letter (T-05) attaching judgment copy",
      Status: "Written dispute received",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)":
        "Verification packet requested; 5-business-day SLA; account on hold until sent",
    },
    {
      "File #": 93,
      Stage: "Post-judgment",
      "Client (fictional)": "Loonwater Credit Union (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)": "Loonwater Credit Union (fictional)",
      "Debtor (FAKE)": "Drew Dummyfield",
      "Address (FAKE)":
        "751 Example Ct, Apt 93, Faketown, MN 00093 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0093",
      "Balance ($)": 11940.14,
      "Judgment amount ($)": 13372.96,
      "Charge-off date": "2021-10-01",
      "Last payment": "2021-04-11",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / St. Louis",
      "Case # (SIM)": "SIM-ST.-CV-21-0093",
      "Judgment date": "2023-07-28",
      "Judgment expires": "2033-07-28",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: "Y",
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Renata K. Verity",
      "Next action": "Dispute of post-judgment interest calculation",
      "Letter / pleading needed":
        "Recalculated itemization; corrected statement",
      Status: "Debtor disputes interest rate applied",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)":
        "Verification packet requested; 5-business-day SLA; account on hold until sent",
    },
    {
      "File #": 94,
      Stage: "Post-judgment",
      "Client (fictional)": "Lakeshire Card Services, N.A. (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)":
        "Lakeshire Card Services, N.A. (fictional)",
      "Debtor (FAKE)": "Casey Madeupson",
      "Address (FAKE)":
        "758 Nowhere Rd, Apt 94, Faketown, MN 00094 (FICTIONAL)",
      "SSN (FAKE)": "994-00-0094",
      "Balance ($)": 13694.75,
      "Judgment amount ($)": 15338.12,
      "Charge-off date": "2019-04-19",
      "Last payment": "2018-10-17",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Dakota",
      "Case # (SIM)": "SIM-DAK-CV-21-0094",
      "Judgment date": "2021-01-04",
      "Judgment expires": "2031-01-04",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: "Y",
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Priya N. Testwell",
      "Next action": "Cease letter on judgment account",
      "Letter / pleading needed":
        "No letters; legal process (garnishment) only per attorney",
      Status: "Cease letter received",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 95,
      Stage: "Post-judgment",
      "Client (fictional)": "Quillstone Receivables Fund III, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)":
        "Driftless Installment Lending Co. (fictional)",
      "Debtor (FAKE)": "Quinn Placeholderova",
      "Address (FAKE)":
        "765 Imaginary Pkwy, Apt 95, Faketown, MN 00095 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0095",
      "Balance ($)": 13796.29,
      "Judgment amount ($)": 15451.84,
      "Charge-off date": "2023-03-19",
      "Last payment": "2022-09-25",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Stearns",
      "Case # (SIM)": "SIM-STE-CV-21-0095",
      "Judgment date": "2024-04-24",
      "Judgment expires": "2034-04-24",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: "Y",
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Priya N. Testwell",
      "Next action": "Cease letter on judgment account",
      "Letter / pleading needed":
        "No letters; legal process (garnishment) only per attorney",
      Status: "Cease letter received",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 96,
      Stage: "Post-judgment",
      "Client (fictional)": "Fernhollow Portfolio Partners, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)": "Saltmarsh Bank USA (fictional)",
      "Debtor (FAKE)": "Reese Dryrunner",
      "Address (FAKE)":
        "772 Fictional Ave, Apt 96, Faketown, MN 00096 (FICTIONAL)",
      "SSN (FAKE)": "996-00-0096",
      "Balance ($)": 12051.42,
      "Judgment amount ($)": 13497.59,
      "Charge-off date": "2023-04-15",
      "Last payment": "2022-10-16",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Hennepin",
      "Case # (SIM)": "SIM-HEN-CV-21-0096",
      "Judgment date": "2024-09-07",
      "Judgment expires": "2034-09-07",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": "Y",
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Priya N. Testwell",
      "Next action": "Attorney represents judgment debtor",
      "Letter / pleading needed": "Correspondence to counsel only",
      Status: "Letter of representation received",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 97,
      Stage: "Post-judgment",
      "Client (fictional)": "Loonwater Credit Union (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)": "Loonwater Credit Union (fictional)",
      "Debtor (FAKE)": "Emerson Exampleson",
      "Address (FAKE)": "779 Sample St, Apt 97, Faketown, MN 00097 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0097",
      "Balance ($)": 4421.82,
      "Judgment amount ($)": 4952.44,
      "Charge-off date": "2019-01-10",
      "Last payment": "2018-06-14",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Scott",
      "Case # (SIM)": "SIM-SCO-CV-21-0097",
      "Judgment date": "2020-09-17",
      "Judgment expires": "2030-09-17",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Wanda L. Garnishwell",
      "Next action": "No employer/bank found: monitor",
      "Letter / pleading needed": "Skip-trace refresh (quarterly)",
      Status: "Two skip traces returned no employment or bank",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 98,
      Stage: "Post-judgment",
      "Client (fictional)": "Lakeshire Card Services, N.A. (fictional)",
      "Client type": "Direct placement",
      "Original creditor (fictional)":
        "Lakeshire Card Services, N.A. (fictional)",
      "Debtor (FAKE)": "Logan Mockingham",
      "Address (FAKE)":
        "786 Testing Ln, Apt 98, Faketown, MN 00098 (FICTIONAL)",
      "SSN (FAKE)": "998-00-0098",
      "Balance ($)": 4742.18,
      "Judgment amount ($)": 5311.24,
      "Charge-off date": "2023-04-20",
      "Last payment": "2022-11-11",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Carver",
      "Case # (SIM)": "SIM-CAR-CV-21-0098",
      "Judgment date": "2024-11-17",
      "Judgment expires": "2034-11-17",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": null,
      "Assigned staff": "Wanda L. Garnishwell",
      "Next action": "No employer/bank found: monitor",
      "Letter / pleading needed": "Skip-trace refresh (quarterly)",
      Status: "Two skip traces returned no employment or bank",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)": "Complete - judgment file",
    },
    {
      "File #": 99,
      Stage: "Post-judgment",
      "Client (fictional)": "Fernhollow Portfolio Partners, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)": "Pinecrest Retail Card Co. (fictional)",
      "Debtor (FAKE)": "Blake Prototypo",
      "Address (FAKE)":
        "793 Mockingbird Way (fictional), Apt 99, Faketown, MN 00099 (FICTIONAL)",
      "SSN (FAKE)": "000-00-0099",
      "Balance ($)": 4943.5,
      "Judgment amount ($)": 5536.72,
      "Charge-off date": "2020-07-18",
      "Last payment": "2020-01-30",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Anoka",
      "Case # (SIM)": "SIM-ANO-CV-21-0099",
      "Judgment date": "2022-05-06",
      "Judgment expires": "2032-05-06",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": "Y (Prior Counsel A, fictional)",
      "Assigned staff": "Calvin T. Draftley",
      "Next action":
        "Inherited judgment in original creditor's name: file assignment of judgment",
      "Letter / pleading needed":
        "Assignment of judgment; substitution of counsel",
      Status: "Judgment entered for originator; client is assignee",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "",
      "Media status (v4)":
        "Assignment of judgment to client requested; enforcement waits for it",
    },
    {
      "File #": 100,
      Stage: "Post-judgment",
      "Client (fictional)": "Fernhollow Portfolio Partners, LLC (fictional)",
      "Client type": "Debt buyer",
      "Original creditor (fictional)": "Saltmarsh Bank USA (fictional)",
      "Debtor (FAKE)": "Avery Testerson",
      "Address (FAKE)":
        "800 Placeholder Blvd, Apt 100, Faketown, MN 00100 (FICTIONAL)",
      "SSN (FAKE)": "900-00-0100",
      "Balance ($)": 5225.42,
      "Judgment amount ($)": 5852.47,
      "Charge-off date": "2022-04-02",
      "Last payment": "2021-10-02",
      "SOL date (est.)": "N/A (judgment)",
      "State / County": "MN / Olmsted",
      "Case # (SIM)": "SIM-OLM-CV-21-0100",
      "Judgment date": "2023-12-06",
      "Judgment expires": "2033-12-06",
      BK: null,
      Deceased: null,
      SCRA: null,
      Dispute: null,
      "Fraud claim": null,
      Cease: null,
      "Attorney rep": null,
      "Time-barred": null,
      "Arbitration clause": null,
      "Inherited from prior counsel": "Y (Prior Counsel A, fictional)",
      "Assigned staff": "Wanda L. Garnishwell",
      "Next action":
        "File satisfaction NOW; client notice within 2 business days; consumer paid-in-full letter (D5)",
      "Letter / pleading needed": "Satisfaction of judgment (T-09) - URGENT",
      Status: "Payment ledger shows paid in full 2026-07-30 to prior counsel",
      "Balance meets suit floor (D8)": "",
      "Decision change (Oct 14)": "D5: next action",
      "Media status (v4)":
        "Payment ledger from prior counsel indexed (satisfaction evidence)",
    },
  ];
  var vn = [
    {
      "File #": 1,
      Stage: "Pre-suit",
      "Debtor (FAKE)": "Riley Pretendwell",
      "Scenario code": "new_clean",
      "Starting status": "Scrubs clean; ready for first contact",
      "Rule / action taken (SIMULATED)":
        "Validation notice generated from locked template (SIMULATED - not mailed); validation period end calendared (mail date + 5 business days + 30 days)",
      "Document generated (NOT sent)":
        "Reg F Model Form B-1 validation notice (T-01)",
      "Outcome category": "Validation notice sent (sim)",
      Owner: "Tasha R. Placeholder",
      "Human review needed": "N",
      "Attorney sign-off required": "N",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 2,
      Stage: "Pre-suit",
      "Debtor (FAKE)": "Taylor Mockley",
      "Scenario code": "new_clean",
      "Starting status": "Scrubs clean; ready for first contact",
      "Rule / action taken (SIMULATED)":
        "Validation notice generated from locked template (SIMULATED - not mailed); validation period end calendared (mail date + 5 business days + 30 days)",
      "Document generated (NOT sent)":
        "Reg F Model Form B-1 validation notice (T-01)",
      "Outcome category": "Validation notice sent (sim)",
      Owner: "Tasha R. Placeholder",
      "Human review needed": "N",
      "Attorney sign-off required": "N",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 3,
      Stage: "Pre-suit",
      "Debtor (FAKE)": "Parker Simulatski",
      "Scenario code": "new_clean",
      "Starting status": "Scrubs clean; ready for first contact",
      "Rule / action taken (SIMULATED)":
        "Validation notice generated from locked template (SIMULATED - not mailed); validation period end calendared (mail date + 5 business days + 30 days)",
      "Document generated (NOT sent)":
        "Reg F Model Form B-1 validation notice (T-01)",
      "Outcome category": "Validation notice sent (sim)",
      Owner: "Tasha R. Placeholder",
      "Human review needed": "N",
      "Attorney sign-off required": "N",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 4,
      Stage: "Pre-suit",
      "Debtor (FAKE)": "Dakota Fakenberg",
      "Scenario code": "new_clean",
      "Starting status": "Scrubs clean; ready for first contact",
      "Rule / action taken (SIMULATED)":
        "Validation notice generated from locked template (SIMULATED - not mailed); validation period end calendared (mail date + 5 business days + 30 days)",
      "Document generated (NOT sent)":
        "Reg F Model Form B-1 validation notice (T-01)",
      "Outcome category": "Validation notice sent (sim)",
      Owner: "Tasha R. Placeholder",
      "Human review needed": "N",
      "Attorney sign-off required": "N",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 5,
      Stage: "Pre-suit",
      "Debtor (FAKE)": "Peyton Hypothetica",
      "Scenario code": "new_clean",
      "Starting status": "Scrubs clean; ready for first contact",
      "Rule / action taken (SIMULATED)":
        "Validation notice generated from locked template (SIMULATED - not mailed); validation period end calendared (mail date + 5 business days + 30 days)",
      "Document generated (NOT sent)":
        "Reg F Model Form B-1 validation notice (T-01)",
      "Outcome category": "Validation notice sent (sim)",
      Owner: "Tasha R. Placeholder",
      "Human review needed": "N",
      "Attorney sign-off required": "N",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 6,
      Stage: "Pre-suit",
      "Debtor (FAKE)": "Cameron Fictionman",
      "Scenario code": "new_clean",
      "Starting status": "Scrubs clean; ready for first contact",
      "Rule / action taken (SIMULATED)":
        "Validation notice generated from locked template (SIMULATED - not mailed); validation period end calendared (mail date + 5 business days + 30 days)",
      "Document generated (NOT sent)":
        "Reg F Model Form B-1 validation notice (T-01)",
      "Outcome category": "Validation notice sent (sim)",
      Owner: "Tasha R. Placeholder",
      "Human review needed": "N",
      "Attorney sign-off required": "N",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 7,
      Stage: "Pre-suit",
      "Debtor (FAKE)": "Jordan Sandboxer",
      "Scenario code": "vn_expired_clean",
      "Starting status":
        "Validation period expired, no dispute, scrubs re-run clean",
      "Rule / action taken (SIMULATED)":
        "Demand letter generated (SIMULATED); 30-day follow-up calendared; payment-plan link included",
      "Document generated (NOT sent)":
        "Pre-suit demand letter (T-02) with settlement options within client authority",
      "Outcome category": "Demand letter sent (sim)",
      Owner: "Diego M. Mockford",
      "Human review needed": "N",
      "Attorney sign-off required": "N",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 8,
      Stage: "Pre-suit",
      "Debtor (FAKE)": "Morgan Specimenko",
      "Scenario code": "vn_expired_clean",
      "Starting status":
        "Validation period expired, no dispute, scrubs re-run clean",
      "Rule / action taken (SIMULATED)":
        "Demand letter generated (SIMULATED); 30-day follow-up calendared; payment-plan link included",
      "Document generated (NOT sent)":
        "Pre-suit demand letter (T-02) with settlement options within client authority",
      "Outcome category": "Demand letter sent (sim)",
      Owner: "Diego M. Mockford",
      "Human review needed": "N",
      "Attorney sign-off required": "N",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 9,
      Stage: "Pre-suit",
      "Debtor (FAKE)": "Skyler Fauxley",
      "Scenario code": "vn_expired_clean",
      "Starting status":
        "Validation period expired, no dispute, scrubs re-run clean",
      "Rule / action taken (SIMULATED)":
        "Demand letter generated (SIMULATED); 30-day follow-up calendared; payment-plan link included",
      "Document generated (NOT sent)":
        "Pre-suit demand letter (T-02) with settlement options within client authority",
      "Outcome category": "Demand letter sent (sim)",
      Owner: "Diego M. Mockford",
      "Human review needed": "N",
      "Attorney sign-off required": "N",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 10,
      Stage: "Pre-suit",
      "Debtor (FAKE)": "Jordan Testerson Jr.",
      "Scenario code": "mixed_file_acdv",
      "Starting status":
        "Client (furnisher) forwarded ACDV; consumer says tradeline belongs to parent with same name",
      "Rule / action taken (SIMULATED)":
        "Collection hold; identifier comparison (DOB, SSN last-4, address history) packaged to client within 10 days of the client's 30-day clock",
      "Document generated (NOT sent)":
        "Dispute acknowledgment (T-03) + identifier comparison worksheet to client",
      "Outcome category": "Dispute opened / hold",
      Owner: "Renata K. Verity",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason":
        "BLOCKED - Mixed-file evidence: identifiers partially match a second person; client must decide modify/delete on the tradeline and whether we hold the right consumer",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 11,
      Stage: "Pre-suit",
      "Debtor (FAKE)": "Hayden Sampleton",
      "Scenario code": "authorized_user",
      "Starting status":
        "Consumer says they were an authorized user, not an account holder",
      "Rule / action taken (SIMULATED)":
        "Collection hold; media request issued for account-holder records; if AU confirmed, close and return and request tradeline deletion by client",
      "Document generated (NOT sent)":
        "Dispute acknowledgment (T-03); media request to client (application/AU records)",
      "Outcome category": "Dispute opened / hold",
      Owner: "Renata K. Verity",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason":
        "BLOCKED - AU liability: if records show AU only, consumer is generally not liable; attorney must confirm before close or continue",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 12,
      Stage: "Pre-suit",
      "Debtor (FAKE)": "Sawyer Imaginario",
      "Scenario code": "suit_ready",
      "Starting status":
        "Demand expired 45+ days; media complete; SOL > 18 months out; balance above suit floor",
      "Rule / action taken (SIMULATED)":
        "Attorney review packet assembled; SA account-level review queued",
      "Document generated (NOT sent)":
        "Attorney review packet; draft summons & complaint (T-pleading)",
      "Outcome category": "Suit recommended (pending SA attestation)",
      Owner: "Marcus J. Lindqvist, Esq.",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason":
        "Meaningful attorney involvement: SA must personally review before any summons issues",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 13,
      Stage: "Pre-suit",
      "Debtor (FAKE)": "Drew Dummyfield",
      "Scenario code": "suit_ready",
      "Starting status":
        "Demand expired 45+ days; media complete; SOL > 18 months out; balance above suit floor",
      "Rule / action taken (SIMULATED)":
        "Attorney review packet assembled; SA account-level review queued",
      "Document generated (NOT sent)":
        "Attorney review packet; draft summons & complaint (T-pleading)",
      "Outcome category": "Suit recommended (pending SA attestation)",
      Owner: "Marcus J. Lindqvist, Esq.",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason":
        "Meaningful attorney involvement: SA must personally review before any summons issues",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 14,
      Stage: "Pre-suit",
      "Debtor (FAKE)": "Casey Madeupson",
      "Scenario code": "chain_gap",
      "Starting status":
        "Bill of sale from originator to Buyer 1 lacks an account-level schedule",
      "Rule / action taken (SIMULATED)":
        "Exception logged (10-business-day client request SLA); suit blocked; contact on SA approval only",
      "Document generated (NOT sent)":
        "Media request to client; no letter to consumer until SA decision",
      "Outcome category": "Hold - chain of title",
      Owner: "Owen Q. Sampleton",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason":
        "BLOCKED - Debt buyer documentation (Minn. Stat. 548.101 [Verify]) cannot be proven without the schedule",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 15,
      Stage: "Pre-suit",
      "Debtor (FAKE)": "Quinn Placeholderova",
      "Scenario code": "written_dispute_in_window",
      "Starting status":
        "Written dispute received on day 22 of validation period",
      "Rule / action taken (SIMULATED)":
        "Collection paused (FDCPA 1692g(b)); verification packet assembled from media; target mail-out 10 business days",
      "Document generated (NOT sent)":
        "Dispute acknowledgment (T-03), then verification letter (T-05)",
      "Outcome category": "Dispute opened / hold",
      Owner: "Renata K. Verity",
      "Human review needed": "N",
      "Attorney sign-off required": "N",
      "Blocked? / reason":
        "BLOCKED - Written dispute received on day 22 of validation period",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 16,
      Stage: "Pre-suit",
      "Debtor (FAKE)": "Reese Dryrunner",
      "Scenario code": "oral_dispute",
      "Starting status": "Consumer disputed balance by phone on day 18",
      "Rule / action taken (SIMULATED)":
        "Account flagged disputed (cannot report or represent as undisputed); acknowledgment sent (sim); collection continues only if no written dispute and CO-approved script",
      "Document generated (NOT sent)":
        "Dispute acknowledgment (T-03) noting written-dispute right",
      "Outcome category": "Dispute opened / hold",
      Owner: "Renata K. Verity",
      "Human review needed": "N",
      "Attorney sign-off required": "N",
      "Blocked? / reason":
        "BLOCKED - Consumer disputed balance by phone on day 18",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 17,
      Stage: "Pre-suit",
      "Debtor (FAKE)": "Emerson Exampleson",
      "Scenario code": "idt_with_report",
      "Starting status": "FTC Identity Theft Report + affidavit received",
      "Rule / action taken (SIMULATED)":
        "Global hold; client notified (FCRA 615(g) [Verify]); no sale/transfer (Reg F 1006.30(b)); 30-day investigation opened",
      "Document generated (NOT sent)":
        "ID-theft response (T-04): acknowledgment, records offer, investigation notice",
      "Outcome category": "Fraud/ID-theft investigation",
      Owner: "Renata K. Verity",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason":
        "BLOCKED - Outcome (fraud confirmed vs verified owed) requires SA sign-off",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 18,
      Stage: "Pre-suit",
      "Debtor (FAKE)": "Logan Mockingham",
      "Scenario code": "idt_no_report",
      "Starting status":
        "Consumer called claiming account is not theirs; no documentation yet",
      "Rule / action taken (SIMULATED)":
        "Collection hold pending documents; 30-day document request; follow-up calendared",
      "Document generated (NOT sent)":
        "ID-theft response (T-04) requesting FTC report or police report + affidavit + ID",
      "Outcome category": "Fraud/ID-theft investigation",
      Owner: "Renata K. Verity",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason":
        "BLOCKED - Decide how long the hold lasts if no documents are returned (policy decision)",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 19,
      Stage: "Pre-suit",
      "Debtor (FAKE)": "Blake Prototypo",
      "Scenario code": "bk_hit",
      "Starting status":
        "Scrub hit: Ch. 7 filed 2026-09-02 (fictional case SIM-BK-26-0451)",
      "Rule / action taken (SIMULATED)":
        "Global hold (automatic stay, 11 U.S.C. 362); all contact stopped; client notified; proof of claim not filed (no-asset case)",
      "Document generated (NOT sent)":
        "None to consumer; notice to client; close/return per client",
      "Outcome category": "Hold - bankruptcy",
      Owner: "Renata K. Verity",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason": "BLOCKED - SA confirms match and close-and-return",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 20,
      Stage: "Pre-suit",
      "Debtor (FAKE)": "Avery Testerson",
      "Scenario code": "deceased_presuit",
      "Starting status":
        "Death record hit; Hennepin County probate estate opened 2026-08-20 (fictional)",
      "Rule / action taken (SIMULATED)":
        "Hold; communication only with personal representative; claim deadline computed (4 months after first publication [Verify 524.3-801])",
      "Document generated (NOT sent)":
        "Probate claim (T-06) if estate is open; condolence/estate letter to PR only",
      "Outcome category": "Probate claim recommended",
      Owner: "Renata K. Verity",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason":
        "SA decides whether to file a creditor claim; deadline-driven",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 21,
      Stage: "Pre-suit",
      "Debtor (FAKE)": "Riley Pretendwell",
      "Scenario code": "scra_presuit",
      "Starting status": "DMDC certificate shows active duty",
      "Rule / action taken (SIMULATED)":
        "Litigation hold; client asked about pre-service obligation and 6% interest cap (50 U.S.C. 3937)",
      "Document generated (NOT sent)":
        "SCRA-aware letter only with SA approval; 6% cap review",
      "Outcome category": "Hold - SCRA",
      Owner: "Renata K. Verity",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason":
        "BLOCKED - SA approval needed for any contact and for rate-cap instruction",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 22,
      Stage: "Pre-suit",
      "Debtor (FAKE)": "Taylor Mockley",
      "Scenario code": "time_barred",
      "Starting status":
        "SOL engine: last payment > 6 years ago (Minn. Stat. 541.05 [Verify])",
      "Rule / action taken (SIMULATED)":
        "Suit permanently blocked (Reg F 1006.26(b)); default action: return to client",
      "Document generated (NOT sent)":
        "Return to client (default) or SA-approved time-barred disclosure letter",
      "Outcome category": "Hold - time-barred / return",
      Owner: "Owen Q. Sampleton",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason":
        "BLOCKED - Client strategy for time-barred accounts needs SA + client decision",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 23,
      Stage: "Pre-suit",
      "Debtor (FAKE)": "Parker Simulatski",
      "Scenario code": "time_barred",
      "Starting status":
        "SOL engine: last payment > 6 years ago (Minn. Stat. 541.05 [Verify])",
      "Rule / action taken (SIMULATED)":
        "Suit permanently blocked (Reg F 1006.26(b)); default action: return to client",
      "Document generated (NOT sent)":
        "Return to client (default) or SA-approved time-barred disclosure letter",
      "Outcome category": "Hold - time-barred / return",
      Owner: "Owen Q. Sampleton",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason":
        "BLOCKED - Client strategy for time-barred accounts needs SA + client decision",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 24,
      Stage: "Pre-suit",
      "Debtor (FAKE)": "Dakota Fakenberg",
      "Scenario code": "cease",
      "Starting status": "Written cease letter received",
      "Rule / action taken (SIMULATED)":
        "All outbound contact stopped; only 1692c(c)-permitted notice queued for CO review; suit eligibility referred to attorney",
      "Document generated (NOT sent)":
        "Final permitted notice only (1692c(c)): no further contact / specific remedy notice",
      "Outcome category": "Hold - cease",
      Owner: "Priya N. Testwell",
      "Human review needed": "Y",
      "Attorney sign-off required": "N",
      "Blocked? / reason":
        "BLOCKED - CO reviews the one permitted notice; client decides recall vs. legal review",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 25,
      Stage: "Pre-suit",
      "Debtor (FAKE)": "Peyton Hypothetica",
      "Scenario code": "atty_rep",
      "Starting status": "Consumer's counsel sent letter of representation",
      "Rule / action taken (SIMULATED)":
        "Consumer contact blocked (1692c(a)(2)); file routed to counsel communications",
      "Document generated (NOT sent)": "Letter to consumer's counsel only",
      "Outcome category": "Hold - attorney rep",
      Owner: "Priya N. Testwell",
      "Human review needed": "N",
      "Attorney sign-off required": "N",
      "Blocked? / reason":
        "BLOCKED - Consumer's counsel sent letter of representation",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 26,
      Stage: "Post-suit",
      "Debtor (FAKE)": "Cameron Fictionman",
      "Scenario code": "served_no_answer",
      "Starting status": "Pocket-served; 21-day answer period expired",
      "Rule / action taken (SIMULATED)":
        "Re-scrub run clean; filing + default packet drafted (SIMULATED); SA/associate review of amount and SCRA affidavit queued",
      "Document generated (NOT sent)":
        "Summons & complaint for filing; default judgment packet (affidavit of service, affidavit of default, SCRA affidavit + DMDC cert, affidavit of debt, 548.101 debt-buyer docs [Verify])",
      "Outcome category": "Default judgment packet prepared",
      Owner: "Calvin T. Draftley",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason":
        "Attorney verifies SCRA, service proof, amount, debt-buyer docs before filing",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 27,
      Stage: "Post-suit",
      "Debtor (FAKE)": "Jordan Sandboxer",
      "Scenario code": "served_no_answer",
      "Starting status": "Pocket-served; 21-day answer period expired",
      "Rule / action taken (SIMULATED)":
        "Re-scrub run clean; filing + default packet drafted (SIMULATED); SA/associate review of amount and SCRA affidavit queued",
      "Document generated (NOT sent)":
        "Summons & complaint for filing; default judgment packet (affidavit of service, affidavit of default, SCRA affidavit + DMDC cert, affidavit of debt, 548.101 debt-buyer docs [Verify])",
      "Outcome category": "Default judgment packet prepared",
      Owner: "Calvin T. Draftley",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason":
        "Attorney verifies SCRA, service proof, amount, debt-buyer docs before filing",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 28,
      Stage: "Post-suit",
      "Debtor (FAKE)": "Morgan Specimenko",
      "Scenario code": "served_no_answer",
      "Starting status": "Pocket-served; 21-day answer period expired",
      "Rule / action taken (SIMULATED)":
        "Re-scrub run clean; filing + default packet drafted (SIMULATED); SA/associate review of amount and SCRA affidavit queued",
      "Document generated (NOT sent)":
        "Summons & complaint for filing; default judgment packet (affidavit of service, affidavit of default, SCRA affidavit + DMDC cert, affidavit of debt, 548.101 debt-buyer docs [Verify])",
      "Outcome category": "Default judgment packet prepared",
      Owner: "Calvin T. Draftley",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason":
        "Attorney verifies SCRA, service proof, amount, debt-buyer docs before filing",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 29,
      Stage: "Post-suit",
      "Debtor (FAKE)": "Skyler Fauxley",
      "Scenario code": "served_no_answer",
      "Starting status": "Pocket-served; 21-day answer period expired",
      "Rule / action taken (SIMULATED)":
        "Re-scrub run clean; filing + default packet drafted (SIMULATED); SA/associate review of amount and SCRA affidavit queued",
      "Document generated (NOT sent)":
        "Summons & complaint for filing; default judgment packet (affidavit of service, affidavit of default, SCRA affidavit + DMDC cert, affidavit of debt, 548.101 debt-buyer docs [Verify])",
      "Outcome category": "Default judgment packet prepared",
      Owner: "Calvin T. Draftley",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason":
        "Attorney verifies SCRA, service proof, amount, debt-buyer docs before filing",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 30,
      Stage: "Post-suit",
      "Debtor (FAKE)": "Rowan Notarealis",
      "Scenario code": "ready_service",
      "Starting status": "SA attestation complete; complaint signed",
      "Rule / action taken (SIMULATED)":
        "Process server dispatched (SIMULATED); Rule 5.04 one-year filing deadline calendared [Verify]",
      "Document generated (NOT sent)":
        "Summons & complaint (unfiled); process-server instructions",
      "Outcome category": "Suit served/dispatched (sim)",
      Owner: "Calvin T. Draftley",
      "Human review needed": "N",
      "Attorney sign-off required": "N",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 31,
      Stage: "Post-suit",
      "Debtor (FAKE)": "Hayden Sampleton",
      "Scenario code": "ready_service",
      "Starting status": "SA attestation complete; complaint signed",
      "Rule / action taken (SIMULATED)":
        "Process server dispatched (SIMULATED); Rule 5.04 one-year filing deadline calendared [Verify]",
      "Document generated (NOT sent)":
        "Summons & complaint (unfiled); process-server instructions",
      "Outcome category": "Suit served/dispatched (sim)",
      Owner: "Calvin T. Draftley",
      "Human review needed": "N",
      "Attorney sign-off required": "N",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 32,
      Stage: "Post-suit",
      "Debtor (FAKE)": "Sawyer Imaginario",
      "Scenario code": "served_within_21",
      "Starting status": "Served 2026-10-01; answer due 2026-10-22",
      "Rule / action taken (SIMULATED)":
        "Answer deadline calendared; no action",
      "Document generated (NOT sent)": "None; calendar answer deadline",
      "Outcome category": "Monitor",
      Owner: "Calvin T. Draftley",
      "Human review needed": "N",
      "Attorney sign-off required": "N",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 33,
      Stage: "Post-suit",
      "Debtor (FAKE)": "Drew Dummyfield",
      "Scenario code": "answer_pro_se",
      "Starting status": "Answer received disputing amount",
      "Rule / action taken (SIMULATED)":
        "File action with court (answer = must file); verification packet sent; settlement conference proposed",
      "Document generated (NOT sent)":
        "Verification letter (T-05); notice of filing; settlement conference letter",
      "Outcome category": "Answer/discovery response",
      Owner: "Helena B. Fictio, Esq.",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason":
        "Associate confirms media supports the amount before proceeding",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 34,
      Stage: "Post-suit",
      "Debtor (FAKE)": "Casey Madeupson",
      "Scenario code": "answer_counterclaim",
      "Starting status": "Represented answer + FDCPA counterclaim",
      "Rule / action taken (SIMULATED)":
        "Litigation hold on collection; draft reply to counterclaim; malpractice/E&O carrier notice",
      "Document generated (NOT sent)":
        "Answer to counterclaim (draft); notice to client & carrier",
      "Outcome category": "Answer/discovery response",
      Owner: "Helena B. Fictio, Esq.",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason":
        "SA must decide defense strategy, client notice, insurer tender",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 35,
      Stage: "Post-suit",
      "Debtor (FAKE)": "Quinn Placeholderova",
      "Scenario code": "discovery_received",
      "Starting status": "Consumer counsel served interrogatories, RFPs, RFAs",
      "Rule / action taken (SIMULATED)":
        "Response deadline calendared (RFAs deemed admitted if late [Verify Rule 36]); client document request issued",
      "Document generated (NOT sent)":
        "Answers to interrogatories, responses to RFPs/RFAs (draft)",
      "Outcome category": "Answer/discovery response",
      Owner: "Calvin T. Draftley",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason":
        "Attorney signs discovery responses; RFAs are high-risk",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 36,
      Stage: "Post-suit",
      "Debtor (FAKE)": "Reese Dryrunner",
      "Scenario code": "arb_elected",
      "Starting status":
        "Contract has AAA consumer arbitration clause; consumer elected",
      "Rule / action taken (SIMULATED)":
        "Demand cover drafted (SIMULATED); fee estimate: business pays most AAA consumer fees [Verify current fee schedule]",
      "Document generated (NOT sent)":
        "AAA consumer arbitration demand + cover letter (T-07); dismiss/stay court action",
      "Outcome category": "Dismissed / returned (decision)",
      Owner: "Theodore V. Notreal, Esq.",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason":
        "Client must approve paying business-side fees, which may exceed balance-justified spend",
      "Original Step 1 outcome (before Oct 14 decisions)":
        "Arbitration demand prepared",
    },
    {
      "File #": 37,
      Stage: "Post-suit",
      "Debtor (FAKE)": "Emerson Exampleson",
      "Scenario code": "arb_motion_compel",
      "Starting status":
        "JAMS clause; motion to compel filed; hearing in 28 days",
      "Rule / action taken (SIMULATED)":
        "Hearing calendared; cost-benefit memo drafted (JAMS consumer minimum standards: business pays most fees [Verify])",
      "Document generated (NOT sent)":
        "Response to motion / stipulation to arbitrate",
      "Outcome category": "Dismissed / returned (decision)",
      Owner: "Theodore V. Notreal, Esq.",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason": "Arbitrate vs. dismiss is a client + SA decision",
      "Original Step 1 outcome (before Oct 14 decisions)":
        "Arbitration demand prepared",
    },
    {
      "File #": 38,
      Stage: "Post-suit",
      "Debtor (FAKE)": "Logan Mockingham",
      "Scenario code": "deceased_postsuit",
      "Starting status":
        "Death confirmed post-service; estate open in Ramsey County (fictional)",
      "Rule / action taken (SIMULATED)":
        "Case paused; probate claim drafted with deadline; no contact with relatives except PR",
      "Document generated (NOT sent)":
        "Suggestion of death; probate claim (T-06); dismissal without prejudice",
      "Outcome category": "Probate claim recommended",
      Owner: "Theodore V. Notreal, Esq.",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason": "SA decides claim vs. dismiss",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 39,
      Stage: "Post-suit",
      "Debtor (FAKE)": "Blake Prototypo",
      "Scenario code": "bk_postsuit",
      "Starting status": "Ch. 13 filed 2026-09-15 (fictional SIM-BK-26-0612)",
      "Rule / action taken (SIMULATED)":
        "Litigation stayed; POC drafted with Rule 3001(c)(3) open-end-credit statement; bar date = 70 days after petition [Verify]",
      "Document generated (NOT sent)":
        "Notice of stay to court; Official Form 410 proof of claim (draft)",
      "Outcome category": "Bankruptcy POC prepared",
      Owner: "Theodore V. Notreal, Esq.",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason": "Attorney signs POC; client must authorize",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 40,
      Stage: "Post-suit",
      "Debtor (FAKE)": "Avery Testerson",
      "Scenario code": "scra_default_pending",
      "Starting status":
        "Default packet drafted; DMDC re-check shows active duty",
      "Rule / action taken (SIMULATED)":
        "Default application blocked; associate to request stay or appointment of attorney",
      "Document generated (NOT sent)":
        "SCRA affidavit (active duty); request for stay / appointment of counsel [Verify 50 U.S.C. 3931]",
      "Outcome category": "Hold - SCRA",
      Owner: "Helena B. Fictio, Esq.",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason":
        "BLOCKED - Default can't proceed without court protections; SA decision",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 41,
      Stage: "Post-suit",
      "Debtor (FAKE)": "Riley Pretendwell",
      "Scenario code": "idt_in_answer",
      "Starting status":
        "Answer asserts identity theft; police report attached",
      "Rule / action taken (SIMULATED)":
        "Litigation paused; investigation opened (signature/address/IP analysis); client notified",
      "Document generated (NOT sent)":
        "ID-theft response (T-04); stipulation to stay (draft)",
      "Outcome category": "Fraud/ID-theft investigation",
      Owner: "Renata K. Verity",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason":
        "BLOCKED - If fraud credible, recommend dismissal with prejudice",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 42,
      Stage: "Post-suit",
      "Debtor (FAKE)": "Taylor Mockley",
      "Scenario code": "dispute_after_service",
      "Starting status": "Written dispute received 12 days after service",
      "Rule / action taken (SIMULATED)":
        "Verification packet sent (sim); litigation deadlines continue; attorney notified",
      "Document generated (NOT sent)": "Verification letter (T-05) to consumer",
      "Outcome category": "Dispute opened / hold",
      Owner: "Renata K. Verity",
      "Human review needed": "N",
      "Attorney sign-off required": "Y",
      "Blocked? / reason":
        "BLOCKED - Written dispute received 12 days after service",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 43,
      Stage: "Post-suit",
      "Debtor (FAKE)": "Parker Simulatski",
      "Scenario code": "inherited_substitution",
      "Starting status":
        "Transferred from Prior Counsel A (fictional); global hold on arrival",
      "Rule / action taken (SIMULATED)":
        "Re-scrub clean; docket verified; substitution drafted; attorney file review queued",
      "Document generated (NOT sent)":
        "Notice of substitution of counsel; client transfer checklist",
      "Outcome category": "Substitution / inherited review",
      Owner: "Calvin T. Draftley",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason": "Account-level attorney review before resuming",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 44,
      Stage: "Post-suit",
      "Debtor (FAKE)": "Dakota Fakenberg",
      "Scenario code": "inherited_substitution",
      "Starting status":
        "Transferred from Prior Counsel A (fictional); global hold on arrival",
      "Rule / action taken (SIMULATED)":
        "Re-scrub clean; docket verified; substitution drafted; attorney file review queued",
      "Document generated (NOT sent)":
        "Notice of substitution of counsel; client transfer checklist",
      "Outcome category": "Substitution / inherited review",
      Owner: "Calvin T. Draftley",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason": "Account-level attorney review before resuming",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 45,
      Stage: "Post-suit",
      "Debtor (FAKE)": "Peyton Hypothetica",
      "Scenario code": "inherited_substitution",
      "Starting status":
        "Transferred from Prior Counsel A (fictional); global hold on arrival",
      "Rule / action taken (SIMULATED)":
        "Re-scrub clean; docket verified; substitution drafted; attorney file review queued",
      "Document generated (NOT sent)":
        "Notice of substitution of counsel; client transfer checklist",
      "Outcome category": "Substitution / inherited review",
      Owner: "Calvin T. Draftley",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason": "Account-level attorney review before resuming",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 46,
      Stage: "Post-suit",
      "Debtor (FAKE)": "Cameron Fictionman",
      "Scenario code": "inherited_time_barred",
      "Starting status":
        "SOL engine: last payment 2018-03-02; prior counsel served 2025-06-10",
      "Rule / action taken (SIMULATED)":
        "Case frozen; dismissal recommended; risk memo to client",
      "Document generated (NOT sent)":
        "Voluntary dismissal with prejudice (draft); client notice",
      "Outcome category": "Hold - time-barred / return",
      Owner: "Helena B. Fictio, Esq.",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason":
        "BLOCKED - Possible FDCPA exposure from the prior filing; SA must decide dismissal and notify client",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 47,
      Stage: "Post-suit",
      "Debtor (FAKE)": "Jordan Sandboxer",
      "Scenario code": "inherited_default_missing_docs",
      "Starting status":
        "Bill of sale schedule missing from prior counsel's file",
      "Rule / action taken (SIMULATED)":
        "Default motion withdrawn (draft); media request issued",
      "Document generated (NOT sent)":
        "Withdraw/continue default motion; media request",
      "Outcome category": "Hold - chain of title",
      Owner: "Calvin T. Draftley",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason":
        "BLOCKED - Can't certify debt-buyer documentation; SA decision",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 48,
      Stage: "Post-suit",
      "Debtor (FAKE)": "Morgan Specimenko",
      "Scenario code": "inherited_cease",
      "Starting status": "Cease letter predates transfer",
      "Rule / action taken (SIMULATED)":
        "Collection letters blocked; litigation communications only",
      "Document generated (NOT sent)":
        "Communications via court filings only; no collection letters",
      "Outcome category": "Hold - cease",
      Owner: "Priya N. Testwell",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason":
        "BLOCKED - Confirm litigation strategy with cease in place",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 49,
      Stage: "Post-suit",
      "Debtor (FAKE)": "Skyler Fauxley",
      "Scenario code": "inherited_settlement",
      "Starting status":
        "Prior counsel reached a $2,400 settlement in principle",
      "Rule / action taken (SIMULATED)":
        "Payment agreement drafted; stipulation held until final payment",
      "Document generated (NOT sent)":
        "Stipulation for dismissal / payment agreement",
      "Outcome category": "Payment plan",
      Owner: "Helena B. Fictio, Esq.",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason":
        "Settlement under 60% threshold needs SA/client authority check",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 50,
      Stage: "Post-suit",
      "Debtor (FAKE)": "Rowan Notarealis",
      "Scenario code": "inherited_hearing",
      "Starting status": "Summary judgment hearing set 2026-11-09",
      "Rule / action taken (SIMULATED)":
        "Hearing calendared; prep memo drafted",
      "Document generated (NOT sent)": "Appearance; hearing prep memo",
      "Outcome category": "Monitor",
      Owner: "Helena B. Fictio, Esq.",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason":
        "Attorney must appear; confirm affidavit of debt is current",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 51,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Hayden Sampleton",
      "Scenario code": "garnish_earnings",
      "Starting status": "Employer verified via permissible-purpose skip trace",
      "Rule / action taken (SIMULATED)":
        "Notice of intent generated (SIMULATED); MN 10/15/25% income-tier calculation (571.922 [Verify]); first garnishment on the judgment needs SA approval",
      "Document generated (NOT sent)":
        "10-day notice of intent to garnish; garnishment summons; exemption notice; earnings disclosure (T-08)",
      "Outcome category": "Garnishment (earnings) initiated",
      Owner: "Wanda L. Garnishwell",
      "Human review needed": "N",
      "Attorney sign-off required": "Y",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 52,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Sawyer Imaginario",
      "Scenario code": "garnish_earnings",
      "Starting status": "Employer verified via permissible-purpose skip trace",
      "Rule / action taken (SIMULATED)":
        "Notice of intent generated (SIMULATED); MN 10/15/25% income-tier calculation (571.922 [Verify]); first garnishment on the judgment needs SA approval",
      "Document generated (NOT sent)":
        "10-day notice of intent to garnish; garnishment summons; exemption notice; earnings disclosure (T-08)",
      "Outcome category": "Garnishment (earnings) initiated",
      Owner: "Wanda L. Garnishwell",
      "Human review needed": "N",
      "Attorney sign-off required": "Y",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 53,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Drew Dummyfield",
      "Scenario code": "garnish_earnings",
      "Starting status": "Employer verified via permissible-purpose skip trace",
      "Rule / action taken (SIMULATED)":
        "Notice of intent generated (SIMULATED); MN 10/15/25% income-tier calculation (571.922 [Verify]); first garnishment on the judgment needs SA approval",
      "Document generated (NOT sent)":
        "10-day notice of intent to garnish; garnishment summons; exemption notice; earnings disclosure (T-08)",
      "Outcome category": "Garnishment (earnings) initiated",
      Owner: "Wanda L. Garnishwell",
      "Human review needed": "N",
      "Attorney sign-off required": "Y",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 54,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Casey Madeupson",
      "Scenario code": "garnish_earnings",
      "Starting status": "Employer verified via permissible-purpose skip trace",
      "Rule / action taken (SIMULATED)":
        "Notice of intent generated (SIMULATED); MN 10/15/25% income-tier calculation (571.922 [Verify]); first garnishment on the judgment needs SA approval",
      "Document generated (NOT sent)":
        "10-day notice of intent to garnish; garnishment summons; exemption notice; earnings disclosure (T-08)",
      "Outcome category": "Garnishment (earnings) initiated",
      Owner: "Wanda L. Garnishwell",
      "Human review needed": "N",
      "Attorney sign-off required": "Y",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 55,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Quinn Placeholderova",
      "Scenario code": "garnish_earnings",
      "Starting status": "Employer verified via permissible-purpose skip trace",
      "Rule / action taken (SIMULATED)":
        "Notice of intent generated (SIMULATED); MN 10/15/25% income-tier calculation (571.922 [Verify]); first garnishment on the judgment needs SA approval",
      "Document generated (NOT sent)":
        "10-day notice of intent to garnish; garnishment summons; exemption notice; earnings disclosure (T-08)",
      "Outcome category": "Garnishment (earnings) initiated",
      Owner: "Wanda L. Garnishwell",
      "Human review needed": "N",
      "Attorney sign-off required": "Y",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 56,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Reese Dryrunner",
      "Scenario code": "garnish_earnings",
      "Starting status": "Employer verified via permissible-purpose skip trace",
      "Rule / action taken (SIMULATED)":
        "Notice of intent generated (SIMULATED); MN 10/15/25% income-tier calculation (571.922 [Verify]); first garnishment on the judgment needs SA approval",
      "Document generated (NOT sent)":
        "10-day notice of intent to garnish; garnishment summons; exemption notice; earnings disclosure (T-08)",
      "Outcome category": "Garnishment (earnings) initiated",
      Owner: "Wanda L. Garnishwell",
      "Human review needed": "N",
      "Attorney sign-off required": "Y",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 57,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Emerson Exampleson",
      "Scenario code": "garnish_earnings",
      "Starting status": "Employer verified via permissible-purpose skip trace",
      "Rule / action taken (SIMULATED)":
        "Notice of intent generated (SIMULATED); MN 10/15/25% income-tier calculation (571.922 [Verify]); first garnishment on the judgment needs SA approval",
      "Document generated (NOT sent)":
        "10-day notice of intent to garnish; garnishment summons; exemption notice; earnings disclosure (T-08)",
      "Outcome category": "Garnishment (earnings) initiated",
      Owner: "Wanda L. Garnishwell",
      "Human review needed": "N",
      "Attorney sign-off required": "Y",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 58,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Logan Mockingham",
      "Scenario code": "garnish_earnings",
      "Starting status": "Employer verified via permissible-purpose skip trace",
      "Rule / action taken (SIMULATED)":
        "Notice of intent generated (SIMULATED); MN 10/15/25% income-tier calculation (571.922 [Verify]); first garnishment on the judgment needs SA approval",
      "Document generated (NOT sent)":
        "10-day notice of intent to garnish; garnishment summons; exemption notice; earnings disclosure (T-08)",
      "Outcome category": "Garnishment (earnings) initiated",
      Owner: "Wanda L. Garnishwell",
      "Human review needed": "N",
      "Attorney sign-off required": "Y",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 59,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Blake Prototypo",
      "Scenario code": "garnish_earnings",
      "Starting status": "Employer verified via permissible-purpose skip trace",
      "Rule / action taken (SIMULATED)":
        "Notice of intent generated (SIMULATED); MN 10/15/25% income-tier calculation (571.922 [Verify]); first garnishment on the judgment needs SA approval",
      "Document generated (NOT sent)":
        "10-day notice of intent to garnish; garnishment summons; exemption notice; earnings disclosure (T-08)",
      "Outcome category": "Garnishment (earnings) initiated",
      Owner: "Wanda L. Garnishwell",
      "Human review needed": "N",
      "Attorney sign-off required": "Y",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 60,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Avery Testerson",
      "Scenario code": "garnish_earnings",
      "Starting status": "Employer verified via permissible-purpose skip trace",
      "Rule / action taken (SIMULATED)":
        "Notice of intent generated (SIMULATED); MN 10/15/25% income-tier calculation (571.922 [Verify]); first garnishment on the judgment needs SA approval",
      "Document generated (NOT sent)":
        "10-day notice of intent to garnish; garnishment summons; exemption notice; earnings disclosure (T-08)",
      "Outcome category": "Garnishment (earnings) initiated",
      Owner: "Wanda L. Garnishwell",
      "Human review needed": "N",
      "Attorney sign-off required": "Y",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 61,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Riley Pretendwell",
      "Scenario code": "garnish_bank",
      "Starting status": "Bank identified; no prior exemption claim",
      "Rule / action taken (SIMULATED)":
        "Garnishment papers drafted (SIMULATED); exemption notice packaged; 14-day exemption watch [Verify]",
      "Document generated (NOT sent)":
        "Garnishment summons to bank; exemption notice & claim form (571.912 [Verify])",
      "Outcome category": "Garnishment (bank) initiated",
      Owner: "Wanda L. Garnishwell",
      "Human review needed": "N",
      "Attorney sign-off required": "Y",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 62,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Taylor Mockley",
      "Scenario code": "garnish_bank",
      "Starting status": "Bank identified; no prior exemption claim",
      "Rule / action taken (SIMULATED)":
        "Garnishment papers drafted (SIMULATED); exemption notice packaged; 14-day exemption watch [Verify]",
      "Document generated (NOT sent)":
        "Garnishment summons to bank; exemption notice & claim form (571.912 [Verify])",
      "Outcome category": "Garnishment (bank) initiated",
      Owner: "Wanda L. Garnishwell",
      "Human review needed": "N",
      "Attorney sign-off required": "Y",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 63,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Parker Simulatski",
      "Scenario code": "garnish_bank",
      "Starting status": "Bank identified; no prior exemption claim",
      "Rule / action taken (SIMULATED)":
        "Garnishment papers drafted (SIMULATED); exemption notice packaged; 14-day exemption watch [Verify]",
      "Document generated (NOT sent)":
        "Garnishment summons to bank; exemption notice & claim form (571.912 [Verify])",
      "Outcome category": "Garnishment (bank) initiated",
      Owner: "Wanda L. Garnishwell",
      "Human review needed": "N",
      "Attorney sign-off required": "Y",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 64,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Dakota Fakenberg",
      "Scenario code": "garnish_bank",
      "Starting status": "Bank identified; no prior exemption claim",
      "Rule / action taken (SIMULATED)":
        "Garnishment papers drafted (SIMULATED); exemption notice packaged; 14-day exemption watch [Verify]",
      "Document generated (NOT sent)":
        "Garnishment summons to bank; exemption notice & claim form (571.912 [Verify])",
      "Outcome category": "Garnishment (bank) initiated",
      Owner: "Wanda L. Garnishwell",
      "Human review needed": "N",
      "Attorney sign-off required": "Y",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 65,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Peyton Hypothetica",
      "Scenario code": "garnish_bank",
      "Starting status": "Bank identified; no prior exemption claim",
      "Rule / action taken (SIMULATED)":
        "Garnishment papers drafted (SIMULATED); exemption notice packaged; 14-day exemption watch [Verify]",
      "Document generated (NOT sent)":
        "Garnishment summons to bank; exemption notice & claim form (571.912 [Verify])",
      "Outcome category": "Garnishment (bank) initiated",
      Owner: "Wanda L. Garnishwell",
      "Human review needed": "N",
      "Attorney sign-off required": "Y",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 66,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Cameron Fictionman",
      "Scenario code": "levy_execution",
      "Starting status": "Non-exempt vehicle equity identified (fictional)",
      "Rule / action taken (SIMULATED)":
        "Writ request drafted; attorney approval for levy",
      "Document generated (NOT sent)":
        "Writ of execution; sheriff instructions",
      "Outcome category": "Levy initiated",
      Owner: "Wanda L. Garnishwell",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason":
        "Levy on personal property is high-impact; attorney must confirm non-exempt status (550.37 [Verify])",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 67,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Jordan Sandboxer",
      "Scenario code": "levy_execution",
      "Starting status": "Non-exempt vehicle equity identified (fictional)",
      "Rule / action taken (SIMULATED)":
        "Writ request drafted; attorney approval for levy",
      "Document generated (NOT sent)":
        "Writ of execution; sheriff instructions",
      "Outcome category": "Levy initiated",
      Owner: "Wanda L. Garnishwell",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason":
        "Levy on personal property is high-impact; attorney must confirm non-exempt status (550.37 [Verify])",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 68,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Morgan Specimenko",
      "Scenario code": "renewal",
      "Starting status": "Judgment entered 2016-2017; expires 2026-2027",
      "Rule / action taken (SIMULATED)":
        "Renewal memo drafted; client authorization requested; ticker set",
      "Document generated (NOT sent)":
        "Summons & complaint on judgment (541.04 [Verify]); client authority request",
      "Outcome category": "Dismissed / returned (decision)",
      Owner: "Helena B. Fictio, Esq.",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason": "Renewal = new lawsuit; client and SA must approve",
      "Original Step 1 outcome (before Oct 14 decisions)":
        "Renewal recommended",
    },
    {
      "File #": 69,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Skyler Fauxley",
      "Scenario code": "renewal",
      "Starting status": "Judgment entered 2016-2017; expires 2026-2027",
      "Rule / action taken (SIMULATED)":
        "Renewal memo drafted; client authorization requested; ticker set",
      "Document generated (NOT sent)":
        "Summons & complaint on judgment (541.04 [Verify]); client authority request",
      "Outcome category": "Renewal recommended",
      Owner: "Helena B. Fictio, Esq.",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason": "Renewal = new lawsuit; client and SA must approve",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 70,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Rowan Notarealis",
      "Scenario code": "renewal",
      "Starting status": "Judgment entered 2016-2017; expires 2026-2027",
      "Rule / action taken (SIMULATED)":
        "Renewal memo drafted; client authorization requested; ticker set",
      "Document generated (NOT sent)":
        "Summons & complaint on judgment (541.04 [Verify]); client authority request",
      "Outcome category": "Dismissed / returned (decision)",
      Owner: "Helena B. Fictio, Esq.",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason": "Renewal = new lawsuit; client and SA must approve",
      "Original Step 1 outcome (before Oct 14 decisions)":
        "Renewal recommended",
    },
    {
      "File #": 71,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Hayden Sampleton",
      "Scenario code": "renewal",
      "Starting status": "Judgment entered 2016-2017; expires 2026-2027",
      "Rule / action taken (SIMULATED)":
        "Renewal memo drafted; client authorization requested; ticker set",
      "Document generated (NOT sent)":
        "Summons & complaint on judgment (541.04 [Verify]); client authority request",
      "Outcome category": "Renewal recommended",
      Owner: "Helena B. Fictio, Esq.",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason": "Renewal = new lawsuit; client and SA must approve",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 72,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Sawyer Imaginario",
      "Scenario code": "payment_plan",
      "Starting status": "Consumer called; affordability reviewed",
      "Rule / action taken (SIMULATED)":
        "Plan offered within client authority (sim); auto-pay set; garnishment suspended if plan signed",
      "Document generated (NOT sent)":
        "Payment-plan agreement / stipulation; garnishment release if applicable",
      "Outcome category": "Payment plan",
      Owner: "Felix O. Ledgerton",
      "Human review needed": "N",
      "Attorney sign-off required": "N",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 73,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Drew Dummyfield",
      "Scenario code": "payment_plan",
      "Starting status": "Consumer called; affordability reviewed",
      "Rule / action taken (SIMULATED)":
        "Plan offered within client authority (sim); auto-pay set; garnishment suspended if plan signed",
      "Document generated (NOT sent)":
        "Payment-plan agreement / stipulation; garnishment release if applicable",
      "Outcome category": "Payment plan",
      Owner: "Felix O. Ledgerton",
      "Human review needed": "N",
      "Attorney sign-off required": "N",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 74,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Casey Madeupson",
      "Scenario code": "payment_plan",
      "Starting status": "Consumer called; affordability reviewed",
      "Rule / action taken (SIMULATED)":
        "Plan offered within client authority (sim); auto-pay set; garnishment suspended if plan signed",
      "Document generated (NOT sent)":
        "Payment-plan agreement / stipulation; garnishment release if applicable",
      "Outcome category": "Payment plan",
      Owner: "Felix O. Ledgerton",
      "Human review needed": "N",
      "Attorney sign-off required": "N",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 75,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Quinn Placeholderova",
      "Scenario code": "payment_plan",
      "Starting status": "Consumer called; affordability reviewed",
      "Rule / action taken (SIMULATED)":
        "Plan offered within client authority (sim); auto-pay set; garnishment suspended if plan signed",
      "Document generated (NOT sent)":
        "Payment-plan agreement / stipulation; garnishment release if applicable",
      "Outcome category": "Payment plan",
      Owner: "Felix O. Ledgerton",
      "Human review needed": "N",
      "Attorney sign-off required": "N",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 76,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Reese Dryrunner",
      "Scenario code": "payment_plan",
      "Starting status": "Consumer called; affordability reviewed",
      "Rule / action taken (SIMULATED)":
        "Plan offered within client authority (sim); auto-pay set; garnishment suspended if plan signed",
      "Document generated (NOT sent)":
        "Payment-plan agreement / stipulation; garnishment release if applicable",
      "Outcome category": "Payment plan",
      Owner: "Felix O. Ledgerton",
      "Human review needed": "N",
      "Attorney sign-off required": "N",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 77,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Emerson Exampleson",
      "Scenario code": "payment_plan",
      "Starting status": "Consumer called; affordability reviewed",
      "Rule / action taken (SIMULATED)":
        "Plan offered within client authority (sim); auto-pay set; garnishment suspended if plan signed",
      "Document generated (NOT sent)":
        "Payment-plan agreement / stipulation; garnishment release if applicable",
      "Outcome category": "Payment plan",
      Owner: "Felix O. Ledgerton",
      "Human review needed": "N",
      "Attorney sign-off required": "N",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 78,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Logan Mockingham",
      "Scenario code": "satisfaction",
      "Starting status": "Final payment cleared trust 2026-10-0x",
      "Rule / action taken (SIMULATED)":
        "Satisfaction drafted (SIMULATED) for e-filing; deadline tracked (548.15 [Verify]); garnishments released",
      "Document generated (NOT sent)":
        "Satisfaction of judgment (T-09); garnishment releases",
      "Outcome category": "Satisfaction filed (sim)",
      Owner: "Wanda L. Garnishwell",
      "Human review needed": "N",
      "Attorney sign-off required": "Y",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 79,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Blake Prototypo",
      "Scenario code": "satisfaction",
      "Starting status": "Final payment cleared trust 2026-10-0x",
      "Rule / action taken (SIMULATED)":
        "Satisfaction drafted (SIMULATED) for e-filing; deadline tracked (548.15 [Verify]); garnishments released",
      "Document generated (NOT sent)":
        "Satisfaction of judgment (T-09); garnishment releases",
      "Outcome category": "Satisfaction filed (sim)",
      Owner: "Wanda L. Garnishwell",
      "Human review needed": "N",
      "Attorney sign-off required": "Y",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 80,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Avery Testerson",
      "Scenario code": "satisfaction",
      "Starting status": "Final payment cleared trust 2026-10-0x",
      "Rule / action taken (SIMULATED)":
        "Satisfaction drafted (SIMULATED) for e-filing; deadline tracked (548.15 [Verify]); garnishments released",
      "Document generated (NOT sent)":
        "Satisfaction of judgment (T-09); garnishment releases",
      "Outcome category": "Satisfaction filed (sim)",
      Owner: "Wanda L. Garnishwell",
      "Human review needed": "N",
      "Attorney sign-off required": "Y",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 81,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Riley Pretendwell",
      "Scenario code": "satisfaction",
      "Starting status": "Final payment cleared trust 2026-10-0x",
      "Rule / action taken (SIMULATED)":
        "Satisfaction drafted (SIMULATED) for e-filing; deadline tracked (548.15 [Verify]); garnishments released",
      "Document generated (NOT sent)":
        "Satisfaction of judgment (T-09); garnishment releases",
      "Outcome category": "Satisfaction filed (sim)",
      Owner: "Wanda L. Garnishwell",
      "Human review needed": "N",
      "Attorney sign-off required": "Y",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 82,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Taylor Mockley",
      "Scenario code": "satisfaction",
      "Starting status": "Final payment cleared trust 2026-10-0x",
      "Rule / action taken (SIMULATED)":
        "Satisfaction drafted (SIMULATED) for e-filing; deadline tracked (548.15 [Verify]); garnishments released",
      "Document generated (NOT sent)":
        "Satisfaction of judgment (T-09); garnishment releases",
      "Outcome category": "Satisfaction filed (sim)",
      Owner: "Wanda L. Garnishwell",
      "Human review needed": "N",
      "Attorney sign-off required": "Y",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 83,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Parker Simulatski",
      "Scenario code": "active_garnish_continue",
      "Starting status": "Garnishment active; payments posting",
      "Rule / action taken (SIMULATED)":
        "Reconciled garnishee payments to trust; next leg calendared",
      "Document generated (NOT sent)":
        "Garnishment payment reconciliation; renewal of 70-day leg [Verify]",
      "Outcome category": "Garnishment (earnings) initiated",
      Owner: "Wanda L. Garnishwell",
      "Human review needed": "N",
      "Attorney sign-off required": "N",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 84,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Dakota Fakenberg",
      "Scenario code": "active_garnish_continue",
      "Starting status": "Garnishment active; payments posting",
      "Rule / action taken (SIMULATED)":
        "Reconciled garnishee payments to trust; next leg calendared",
      "Document generated (NOT sent)":
        "Garnishment payment reconciliation; renewal of 70-day leg [Verify]",
      "Outcome category": "Garnishment (earnings) initiated",
      Owner: "Wanda L. Garnishwell",
      "Human review needed": "N",
      "Attorney sign-off required": "N",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 85,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Peyton Hypothetica",
      "Scenario code": "active_garnish_continue",
      "Starting status": "Garnishment active; payments posting",
      "Rule / action taken (SIMULATED)":
        "Reconciled garnishee payments to trust; next leg calendared",
      "Document generated (NOT sent)":
        "Garnishment payment reconciliation; renewal of 70-day leg [Verify]",
      "Outcome category": "Garnishment (earnings) initiated",
      Owner: "Wanda L. Garnishwell",
      "Human review needed": "N",
      "Attorney sign-off required": "N",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 86,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Cameron Fictionman",
      "Scenario code": "exemption_claim",
      "Starting status":
        "Debtor returned exemption claim form citing Social Security deposits",
      "Rule / action taken (SIMULATED)":
        "Levy hold; bank statement review; recommend release",
      "Document generated (NOT sent)":
        "Release of garnishment; objection only if attorney approves",
      "Outcome category": "Hold - exemption claim",
      Owner: "Wanda L. Garnishwell",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason":
        "BLOCKED - Attorney decides release vs. objection within the statutory window [Verify 571.914]",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 87,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Jordan Sandboxer",
      "Scenario code": "exemption_claim",
      "Starting status":
        "Debtor returned exemption claim form citing Social Security deposits",
      "Rule / action taken (SIMULATED)":
        "Levy hold; bank statement review; recommend release",
      "Document generated (NOT sent)":
        "Release of garnishment; objection only if attorney approves",
      "Outcome category": "Hold - exemption claim",
      Owner: "Wanda L. Garnishwell",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason":
        "BLOCKED - Attorney decides release vs. objection within the statutory window [Verify 571.914]",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 88,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Morgan Specimenko",
      "Scenario code": "deceased_pj",
      "Starting status": "Death confirmed; Dakota County estate (fictional)",
      "Rule / action taken (SIMULATED)":
        "Garnishment released; probate claim drafted; claim deadline computed",
      "Document generated (NOT sent)":
        "Probate claim (T-06); release of garnishment",
      "Outcome category": "Probate claim recommended",
      Owner: "Theodore V. Notreal, Esq.",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason": "SA decides claim; deadline-driven",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 89,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Skyler Fauxley",
      "Scenario code": "idt_pj_vacate",
      "Starting status":
        "Consumer counsel moved to vacate; FTC report attached",
      "Rule / action taken (SIMULATED)":
        "Enforcement frozen; investigation opened; stipulation to vacate under consideration",
      "Document generated (NOT sent)":
        "Response or stipulation to vacate; ID-theft response (T-04)",
      "Outcome category": "Fraud/ID-theft investigation",
      Owner: "Helena B. Fictio, Esq.",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason":
        "BLOCKED - SA decides oppose vs. stipulate; client notice",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 90,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Rowan Notarealis",
      "Scenario code": "idt_pj_claim",
      "Starting status":
        "Debtor called after garnishment notice claiming ID theft",
      "Rule / action taken (SIMULATED)":
        "Garnishment paused; document request; investigation",
      "Document generated (NOT sent)":
        "ID-theft response (T-04) requesting documentation",
      "Outcome category": "Fraud/ID-theft investigation",
      Owner: "Renata K. Verity",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason":
        "BLOCKED - Whether to pause a valid judgment's enforcement pending evidence is a policy decision",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 91,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Hayden Sampleton",
      "Scenario code": "dispute_pj",
      "Starting status": "Written dispute received",
      "Rule / action taken (SIMULATED)":
        "Verification packet = judgment + itemization (sim)",
      "Document generated (NOT sent)":
        "Verification letter (T-05) attaching judgment copy",
      "Outcome category": "Dispute opened / hold",
      Owner: "Renata K. Verity",
      "Human review needed": "N",
      "Attorney sign-off required": "N",
      "Blocked? / reason": "BLOCKED - Written dispute received",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 92,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Sawyer Imaginario",
      "Scenario code": "dispute_pj",
      "Starting status": "Written dispute received",
      "Rule / action taken (SIMULATED)":
        "Verification packet = judgment + itemization (sim)",
      "Document generated (NOT sent)":
        "Verification letter (T-05) attaching judgment copy",
      "Outcome category": "Dispute opened / hold",
      Owner: "Renata K. Verity",
      "Human review needed": "N",
      "Attorney sign-off required": "N",
      "Blocked? / reason": "BLOCKED - Written dispute received",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 93,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Drew Dummyfield",
      "Scenario code": "dispute_pj_balance",
      "Starting status": "Debtor disputes interest rate applied",
      "Rule / action taken (SIMULATED)":
        "Interest recalculated at MN post-judgment rate (549.09 [Verify]); found overstated by prior system; correction drafted",
      "Document generated (NOT sent)":
        "Recalculated itemization; corrected statement",
      "Outcome category": "Dispute opened / hold",
      Owner: "Renata K. Verity",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason":
        "BLOCKED - Overstatement = possible FDCPA issue; SA/CO must review remediation and client notice",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 94,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Casey Madeupson",
      "Scenario code": "cease_pj",
      "Starting status": "Cease letter received",
      "Rule / action taken (SIMULATED)":
        "Letters/calls stopped; garnishment eligibility routed to attorney",
      "Document generated (NOT sent)":
        "No letters; legal process (garnishment) only per attorney",
      "Outcome category": "Hold - cease",
      Owner: "Priya N. Testwell",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason":
        "BLOCKED - Confirm legal process is still permissible under 1692c(c) exceptions",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 95,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Quinn Placeholderova",
      "Scenario code": "cease_pj",
      "Starting status": "Cease letter received",
      "Rule / action taken (SIMULATED)":
        "Letters/calls stopped; garnishment eligibility routed to attorney",
      "Document generated (NOT sent)":
        "No letters; legal process (garnishment) only per attorney",
      "Outcome category": "Hold - cease",
      Owner: "Priya N. Testwell",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason":
        "BLOCKED - Confirm legal process is still permissible under 1692c(c) exceptions",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 96,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Reese Dryrunner",
      "Scenario code": "atty_rep_pj",
      "Starting status": "Letter of representation received",
      "Rule / action taken (SIMULATED)":
        "Consumer contact blocked; counsel letter drafted",
      "Document generated (NOT sent)": "Correspondence to counsel only",
      "Outcome category": "Hold - attorney rep",
      Owner: "Priya N. Testwell",
      "Human review needed": "N",
      "Attorney sign-off required": "N",
      "Blocked? / reason": "BLOCKED - Letter of representation received",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 97,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Emerson Exampleson",
      "Scenario code": "no_assets",
      "Starting status": "Two skip traces returned no employment or bank",
      "Rule / action taken (SIMULATED)":
        "Moved to monitoring; next skip trace in 90 days",
      "Document generated (NOT sent)": "Skip-trace refresh (quarterly)",
      "Outcome category": "Monitor",
      Owner: "Wanda L. Garnishwell",
      "Human review needed": "N",
      "Attorney sign-off required": "N",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 98,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Logan Mockingham",
      "Scenario code": "no_assets",
      "Starting status": "Two skip traces returned no employment or bank",
      "Rule / action taken (SIMULATED)":
        "Moved to monitoring; next skip trace in 90 days",
      "Document generated (NOT sent)": "Skip-trace refresh (quarterly)",
      "Outcome category": "Monitor",
      Owner: "Wanda L. Garnishwell",
      "Human review needed": "N",
      "Attorney sign-off required": "N",
      "Blocked? / reason": null,
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 99,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Blake Prototypo",
      "Scenario code": "inherited_assignment",
      "Starting status": "Judgment entered for originator; client is assignee",
      "Rule / action taken (SIMULATED)":
        "Assignment drafted; enforcement paused until filed",
      "Document generated (NOT sent)":
        "Assignment of judgment; substitution of counsel",
      "Outcome category": "Substitution / inherited review",
      Owner: "Calvin T. Draftley",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason":
        "Attorney verifies chain of title before filing assignment",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
    {
      "File #": 100,
      Stage: "Post-judgment",
      "Debtor (FAKE)": "Avery Testerson",
      "Scenario code": "inherited_unfiled_satisfaction",
      "Starting status":
        "Payment ledger shows paid in full 2026-07-30 to prior counsel",
      "Rule / action taken (SIMULATED)":
        "Satisfaction drafted (SIMULATED) for immediate filing; client and prior counsel notified",
      "Document generated (NOT sent)":
        "Satisfaction of judgment (T-09) - URGENT",
      "Outcome category": "Satisfaction filed (sim)",
      Owner: "Wanda L. Garnishwell",
      "Human review needed": "Y",
      "Attorney sign-off required": "Y",
      "Blocked? / reason":
        "Late satisfaction exposure; confirm payoff with prior counsel trust records",
      "Original Step 1 outcome (before Oct 14 decisions)": null,
    },
  ];
  var bn = [
    {
      key: "MJL",
      name: "Marcus J. Lindqvist, Esq.",
      title: "Founder, CEO & Managing Attorney (Supervising Attorney, SA)",
      team: "Executive & Legal",
      reportsTo: "Owner / board",
      fte: [1, 1, 1],
      backup1:
        "Helena B. Fictio, Esq. (legal decisions within delegated authority)",
      backup2:
        "Theodore V. Notreal, Esq. (contract; conflicts/probate/bankruptcy matters)",
      never:
        "No non-lawyer may cover legal judgment, sign pleadings, approve suit or give legal advice. If the SA and the Associate are both out, the suit gate and letter release pause; nothing goes out unsigned.",
    },
    {
      key: "DRR",
      name: "Della R. Releasewell, Esq.",
      title: "Letter Review Attorney - Demand Letter Approval & Dispatch",
      team: "Executive & Legal",
      reportsTo: "Supervising Attorney",
      fte: [1, 1, 1],
      backup1: "Helena B. Fictio, Esq.",
      backup2: "Marcus J. Lindqvist, Esq.",
      never:
        "A non-attorney can never approve or release a letter on attorney letterhead. If no attorney is available, letters wait or (with SA approval) go out on a non-attorney 'collection department' format with the meaningful-involvement disclaimer, never on attorney letterhead.",
    },
    {
      key: "HBF",
      name: "Helena B. Fictio, Esq.",
      title: "Associate Attorney - Litigation & Post-Judgment",
      team: "Executive & Legal",
      reportsTo: "Supervising Attorney",
      fte: [0, 1, 1],
      backup1: "Marcus J. Lindqvist, Esq.",
      backup2: "Della R. Releasewell, Esq.",
      never: "Same attorney-only limits as the SA.",
    },
    {
      key: "TVN",
      name: "Theodore V. Notreal, Esq.",
      title: "Of Counsel (0.2 contract) - Probate, Bankruptcy, Arbitration",
      team: "Executive & Legal",
      reportsTo: "Supervising Attorney",
      fte: [0, 0.2, 0.2],
      backup1: "Helena B. Fictio, Esq.",
      backup2: "Marcus J. Lindqvist, Esq.",
      never: "Contract role; not in FTE count.",
    },
    {
      key: "CTD",
      name: "Calvin T. Draftley",
      title: "Litigation Paralegal",
      team: "Legal Drafting & Litigation",
      reportsTo: "Associate Attorney",
      fte: [0, 1, 1],
      backup1: "Wanda L. Garnishwell",
      backup2: "Helena B. Fictio, Esq. (does it herself)",
      never: "Cannot sign pleadings or give legal advice.",
    },
    {
      key: "WLG",
      name: "Wanda L. Garnishwell",
      title: "Post-Judgment Specialist / Paralegal",
      team: "Legal Drafting & Litigation",
      reportsTo: "Associate Attorney",
      fte: [0, 0, 1],
      backup1: "Calvin T. Draftley",
      backup2: "Helena B. Fictio, Esq.",
      never: "Cannot release funds or decide exemption claims.",
    },
    {
      key: "PNT",
      name: "Priya N. Testwell",
      title: "Compliance Officer (CO)",
      team: "Compliance & Quality Control",
      reportsTo: "CEO",
      fte: [1, 1, 1],
      backup1: "Colette R. Regwatch",
      backup2: "Marcus J. Lindqvist, Esq.",
      never: "Cannot approve their own exceptions to policy; the SA must.",
    },
    {
      key: "CRR",
      name: "Colette R. Regwatch",
      title: "Compliance Analyst",
      team: "Compliance & Quality Control",
      reportsTo: "Compliance Officer",
      fte: [0, 0.5, 1],
      backup1: "Priya N. Testwell",
      backup2: "Quilla V. Proofright",
      never: "None beyond normal approvals.",
    },
    {
      key: "QVP",
      name: "Quilla V. Proofright",
      title: "Quality Control Manager & QC-Legal Pod Lead",
      team: "Compliance & Quality Control",
      reportsTo: "Compliance Officer",
      fte: [1, 1, 1],
      backup1: "Lucan P. Pleadingcheck",
      backup2: "Dora F. Doublecheck",
      never:
        "QC staff never check their own drafting, and drafters never QC their own work. If both QC-Legal people are out, Dora covers letters only; pleadings wait.",
    },
    {
      key: "LPP",
      name: "Lucan P. Pleadingcheck",
      title: "QC-Legal Specialist",
      team: "Compliance & Quality Control",
      reportsTo: "QC Manager",
      fte: [0, 0, 1],
      backup1: "Quilla V. Proofright",
      backup2: "Dora F. Doublecheck",
      never: "Never QCs a document they drafted.",
    },
    {
      key: "DFD",
      name: "Dora F. Doublecheck",
      title: "QC-Disputes & Fraud Pod Lead",
      team: "Compliance & Quality Control",
      reportsTo: "QC Manager",
      fte: [0.5, 1, 1],
      backup1: "Quilla V. Proofright",
      backup2: "Lucan P. Pleadingcheck",
      never:
        "Never QCs work by Renata K. Verity's team that Dora helped draft.",
    },
    {
      key: "OMO",
      name: "Ophelia M. Opsworth",
      title: "Client Services & Operations Manager",
      team: "Client Services & Operations",
      reportsTo: "CEO",
      fte: [1, 1, 1],
      backup1: "Clara B. Accountwell",
      backup2: "Owen Q. Sampleton",
      never: "Cannot approve legal or compliance exceptions.",
    },
    {
      key: "CBA",
      name: "Clara B. Accountwell",
      title: "Client Relationship Manager",
      team: "Client Services & Operations",
      reportsTo: "Operations Manager",
      fte: [0.5, 1, 1],
      backup1: "Ophelia M. Opsworth",
      backup2: "Mira T. Chainwell (media follow-ups only)",
      never: "Cannot commit the firm to legal positions or SLA changes.",
    },
    {
      key: "OQS",
      name: "Owen Q. Sampleton",
      title: "File Intake & Scrub Lead",
      team: "File Intake",
      reportsTo: "Operations Manager",
      fte: [1, 1, 1],
      backup1: "Isaac D. Mapwell",
      backup2: "Ophelia M. Opsworth",
      never: "Cannot override a scrub hit; only the SA can.",
    },
    {
      key: "IDM",
      name: "Isaac D. Mapwell",
      title: "Placement Intake & Data Mapping Specialist",
      team: "File Intake",
      reportsTo: "File Intake & Scrub Lead",
      fte: [0.5, 1, 1],
      backup1: "Owen Q. Sampleton",
      backup2: "Mira T. Chainwell",
      never: "None.",
    },
    {
      key: "MTC",
      name: "Mira T. Chainwell",
      title: "Media Lead",
      team: "Media",
      reportsTo: "Operations Manager",
      fte: [1, 1, 1],
      backup1: "Benji O. Billofsale",
      backup2: "Isaac D. Mapwell",
      never:
        "Cannot release a demand or waive a media requirement; only the SA can approve a documented exception, and never for suit.",
    },
    {
      key: "BOB",
      name: "Benji O. Billofsale",
      title: "Media Specialist",
      team: "Media",
      reportsTo: "Media Lead",
      fte: [0, 1, 1],
      backup1: "Mira T. Chainwell",
      backup2: "Isaac D. Mapwell",
      never: "Same as Media Lead.",
    },
    {
      key: "TRP",
      name: "Tasha R. Placeholder",
      title: "Consumer Account Rep I",
      team: "Consumer Accounts",
      reportsTo: "Operations Manager",
      fte: [1, 1, 1],
      backup1: "Diego M. Mockford",
      backup2: "Clara B. Accountwell (call-backs only)",
      never:
        "Cannot give legal advice, decide disputes or settle outside authority.",
    },
    {
      key: "DMM",
      name: "Diego M. Mockford",
      title: "Consumer Account Rep II (Disputes backup)",
      team: "Consumer Accounts",
      reportsTo: "Operations Manager",
      fte: [1, 1, 1],
      backup1: "Tasha R. Placeholder",
      backup2: "Renata K. Verity",
      never: "Same as Rep I.",
    },
    {
      key: "RKV",
      name: "Renata K. Verity",
      title: "Disputes & Fraud Lead",
      team: "Disputes & Fraud",
      reportsTo: "CEO",
      fte: [1, 1, 1],
      backup1: "Diego M. Mockford",
      backup2: "Della R. Releasewell, Esq. (decisions)",
      never: "Cannot close an ID-theft claim without SA sign-off.",
    },
    {
      key: "MPE",
      name: "Marco P. Envelopez",
      title: "Mail Room & Records Clerk",
      team: "Mail Room",
      reportsTo: "Operations Manager",
      fte: [0.5, 0.5, 1],
      backup1: "Owen Q. Sampleton",
      backup2: "Hollis K. Peopleworth",
      never: "Cannot release letters; dispatch only after attorney release.",
    },
    {
      key: "FOL",
      name: "Felix O. Ledgerton",
      title: "Accounting & Trust Lead",
      team: "Accounting & Finance",
      reportsTo: "CEO",
      fte: [0.5, 0.5, 1],
      backup1: "Greta M. Balancewright, CPA",
      backup2: "Nadia F. Projectionsky (posting only)",
      never: "Cannot sign trust disbursements alone; SA co-approves.",
    },
    {
      key: "NFP",
      name: "Nadia F. Projectionsky",
      title: "Forecaster",
      team: "Accounting & Finance",
      reportsTo: "Accounting & Trust Lead",
      fte: [0.25, 0.25, 0.5],
      backup1: "Felix O. Ledgerton",
      backup2: "Ophelia M. Opsworth",
      never: "None.",
    },
    {
      key: "GMB",
      name: "Greta M. Balancewright, CPA",
      title: "Fractional Controller (contract)",
      team: "Accounting & Finance",
      reportsTo: "CEO",
      fte: [0.1, 0.1, 0.2],
      backup1: "Felix O. Ledgerton",
      backup2: "Outside CPA firm",
      never: "Contract; not in FTE.",
    },
    {
      key: "HKP",
      name: "Hollis K. Peopleworth",
      title: "Office & HR Manager",
      team: "HR",
      reportsTo: "CEO",
      fte: [0.5, 0.5, 0.5],
      backup1: "PEO vendor",
      backup2: "Ophelia M. Opsworth (coverage calendar only)",
      never: "Cannot access client data beyond HR need.",
    },
    {
      key: "ALC",
      name: "Audra L. Checkwell",
      title: "Audit & Quality Manager",
      team: "Audit",
      reportsTo: "CEO",
      fte: [0.5, 0.5, 1],
      backup1: "Priya N. Testwell (non-audit tasks only)",
      backup2: "Outside auditor",
      never: "Audit independence: never audits work she performed or approved.",
    },
    {
      key: "ITF",
      name: "Ingrid T. Firewallson",
      title: "IT/Security Manager (GLBA Qualified Individual)",
      team: "IT & Information Security",
      reportsTo: "CEO",
      fte: [1, 1, 1],
      backup1: "MSP/MSSP vendor (operations)",
      backup2: "Priya N. Testwell (program decisions)",
      never:
        "Only the IT/Security Manager or CEO declares a security incident.",
    },
    {
      key: "DRC",
      name: "Devin R. Commitworth",
      title: "Development Lead (case management system owner)",
      team: "Development",
      reportsTo: "CEO",
      fte: [1, 1, 1],
      backup1: "Kira L. Codewright (contract developer)",
      backup2: "Ingrid T. Firewallson (emergency changes only)",
      never:
        "No production change without approval; the contractor never has standing production access (just-in-time access granted by IT/Security).",
    },
    {
      key: "KLC",
      name: "Kira L. Codewright",
      title: "Contract Developer (vendor)",
      team: "Development",
      reportsTo: "Development Lead",
      fte: [0.5, 0.5, 1],
      backup1: "Devin R. Commitworth",
      backup2: "Outside dev firm (bench)",
      never:
        "Contract; not in FTE. No standing production access; no access to production consumer data except masked test data.",
    },
  ];
  var Cn = [
    {
      Risk: "FDCPA 1692e - false or misleading representations",
      "How firms get sued":
        "Wrong amount/character of debt; implied attorney review; false threats of suit",
      Control:
        "Media itemization two-person check; Letter Review Attorney file review; truthful letterhead wording; suit threats only when authorized",
      Owner: "Della R. Releasewell; Mira T. Chainwell",
      "Test (frequency)": "QC 100% at launch; Audit monthly letter sample (25)",
      Evidence: "QC Error Log; review notes",
      "Gap?": "None",
    },
    {
      Risk: "FDCPA 1692e(3)/(10) - meaningful attorney involvement",
      "How firms get sued":
        "Mass letters on letterhead without real attorney review (Clomon [Verify])",
      Control:
        "Named Letter Review Attorney; file-specific review note; review-time metrics; capacity rule",
      Owner: "Della; SA",
      "Test (frequency)": "Audit monthly: review notes vs volume and time",
      Evidence: "Release log",
      "Gap?": "None",
    },
    {
      Risk: "FDCPA 1692f - unfair practices",
      "How firms get sued":
        "Collecting unauthorized fees or interest; postdated-check abuse",
      Control:
        "Fee/interest authority from media; CMS blocks unauthorized fee codes",
      Owner: "Mira; Devin R. Commitworth",
      "Test (frequency)": "Compliance test script quarterly",
      Evidence: "Test results",
      "Gap?": "None",
    },
    {
      Risk: "FDCPA 1692g / Reg F 1006.34 & 1006.38 - validation",
      "How firms get sued":
        "Missing or wrong validation content; collecting during the 1692g(b) hold",
      Control:
        "Model Form B-1 template; automated validation-period date; hold codes block collection",
      Owner: "Della; Renata K. Verity",
      "Test (frequency)": "QC 100%; monthly timer test",
      Evidence: "Template version log; hold audit",
      "Gap?": "None",
    },
    {
      Risk: "FDCPA 1692c / Reg F 1006.6 - communications",
      "How firms get sued":
        "Calling at bad times/places; contacting represented consumers; third-party disclosure",
      Control:
        "Dialer rules by time zone; ATTY and CEASE codes block contact; Exceptions Playbook",
      Owner: "Ophelia M. Opsworth; Devin",
      "Test (frequency)":
        "Audit QA call sample (weekly); dialer config test quarterly",
      Evidence: "QA scores; config reports",
      "Gap?": "None",
    },
    {
      Risk: "FDCPA 1692d / Reg F 1006.14 - harassment, call frequency",
      "How firms get sued": "Exceeding 7-in-7; abusive language",
      Control:
        "Dialer hard stop at 7 attempts in 7 days and 7 days after a conversation; QA monitoring",
      Owner: "Ophelia; Devin",
      "Test (frequency)": "Monthly dialer log test",
      Evidence: "Dialer logs",
      "Gap?": "None",
    },
    {
      Risk: "FDCPA 1692i - venue",
      "How firms get sued": "Suing where the consumer doesn't live or sign",
      Control: "Venue check in the suit gate and QC; out-of-state procedure",
      Owner: "Helena B. Fictio; QC-Legal",
      "Test (frequency)": "QC 100% of complaints",
      Evidence: "Suit-gate checklist",
      "Gap?": "None",
    },
    {
      Risk: "Reg F 1006.6(d)-(e) - electronic communications",
      "How firms get sued":
        "No opt-out; emails to work addresses; social media",
      Control: "Secure comms platform with opt-out; channel blocks",
      Owner: "Devin; CO",
      "Test (frequency)": "Quarterly test",
      Evidence: "Opt-out log",
      "Gap?": "None",
    },
    {
      Risk: "Reg F 1006.30(a) - passive credit reporting",
      "How firms get sued": "Reporting before communicating with the consumer",
      Control:
        "CMS blocks furnishing until a validation notice was sent and the waiting period passed",
      Owner: "Devin; CO",
      "Test (frequency)": "Quarterly test",
      Evidence: "Furnishing log",
      "Gap?": "None",
    },
    {
      Risk: "Reg F 1006.30(b) - sale/transfer of ID-theft debts",
      "How firms get sued": "Transferring debts after an ID-theft report",
      Control: "No-transfer flag on FRAUD code",
      Owner: "Renata; Devin",
      "Test (frequency)": "Quarterly test",
      Evidence: "Flag report",
      "Gap?": "None",
    },
    {
      Risk: "FCRA 623 - furnisher duties",
      "How firms get sued":
        "Inaccurate reporting; failing to investigate ACDVs in 30 days; not reporting disputes",
      Control: "D&F walkthrough; ACDV SLA tracker; XB flag",
      Owner: "Renata",
      "Test (frequency)": "Weekly SLA report; Audit sample",
      Evidence: "e-OSCAR logs",
      "Gap?": "None",
    },
    {
      Risk: "FCRA 604/605B/615 - permissible purpose & ID theft",
      "How firms get sued":
        "Skip tracing without permissible purpose; ignoring ID-theft blocks",
      Control:
        "Permissible-purpose certification per pull; GLOBAL HOLD on FRAUD",
      Owner: "Owen Q. Sampleton; Renata",
      "Test (frequency)": "Quarterly access review",
      Evidence: "Pull log",
      "Gap?": "None",
    },
    {
      Risk: "Sewer service",
      "How firms get sued": "Fake service affidavits leading to void judgments",
      Control:
        "Vetted servers; GPS-stamped attempts; monthly sewer-service audit; scorecards",
      Owner: "Calvin T. Draftley; Audra L. Checkwell",
      "Test (frequency)": "Monthly 10% audit",
      Evidence: "Audit workpapers",
      "Gap?": "None",
    },
    {
      Risk: "Time-barred suits / threats",
      "How firms get sued": "Suing or threatening suit after the SOL",
      Control:
        "SOL calculation with borrowing statute; suit gate; no-suit flag",
      Owner: "Owen; SA",
      "Test (frequency)": "QC 100% of complaints; quarterly SOL test",
      Evidence: "SOL worksheets",
      "Gap?": "None",
    },
    {
      Risk: "Wrong amounts / interest errors",
      "How firms get sued": "Overstated balances; wrong post-judgment interest",
      Control:
        "Itemization two-person check; interest calculator tested; client issue workflow (e.g. CI-001)",
      Owner: "Mira; Wanda L. Garnishwell",
      "Test (frequency)": "Monthly recalculation sample",
      Evidence: "Recalc workpapers",
      "Gap?": "None",
    },
    {
      Risk: "Privacy breach (GLBA, MN 325E.61)",
      "How firms get sued": "Mis-mailed letters, data exposure, breach of NPI",
      Control: "WISP; DLP; secure comms; address verification; IR plan",
      Owner: "Ingrid T. Firewallson",
      "Test (frequency)": "Phishing sims monthly; IR tabletop twice a year",
      Evidence: "WISP report",
      "Gap?": "None",
    },
    {
      Risk: "TCPA",
      "How firms get sued":
        "Autodialed/prerecorded calls or texts to cell phones without consent; reassigned numbers",
      Control:
        "Consent capture; manual-dial mode for cells without consent; reassigned numbers database check",
      Owner: "Devin; CO",
      "Test (frequency)": "Quarterly consent audit",
      Evidence: "Consent records",
      "Gap?": "None",
    },
    {
      Risk: "Robo-signing affidavits",
      "How firms get sued":
        "Affiants without personal knowledge; notarization defects",
      Control:
        "Client affiant certification; QC-Legal checks; no pre-signed affidavits",
      Owner: "Calvin; QC-Legal",
      "Test (frequency)": "QC 100% of affidavits",
      Evidence: "QC log",
      "Gap?": "None",
    },
    {
      Risk: "Debt-buyer default judgment rules (Minn. Stat. 548.101 [Verify])",
      "How firms get sued":
        "Default judgments without the required chain-of-title and account documents",
      Control:
        "Media gate requires account-level chain before suit; default checklist",
      Owner: "Mira; Helena",
      "Test (frequency)": "QC 100% of default motions",
      Evidence: "Default checklist",
      "Gap?": "None",
    },
    {
      Risk: "UDAAP",
      "How firms get sued":
        "Unfair treatment of distressed, elderly or disaster-affected consumers",
      Control:
        "Exceptions Playbook (EX-08, EX-20, EX-21, EX-33); complaint trends",
      Owner: "CO",
      "Test (frequency)": "Monthly complaint review",
      Evidence: "Complaint log",
      "Gap?": "None",
    },
    {
      Risk: "State licensing",
      "How firms get sued":
        "Collecting in a state without a license or exemption",
      Control: "Licensing tracker; OOS code blocks contact",
      Owner: "Colette R. Regwatch",
      "Test (frequency)": "Quarterly tracker review",
      Evidence: "Licensing tracker",
      "Gap?": "None",
    },
    {
      Risk: "SCRA",
      "How firms get sued":
        "Default judgments against servicemembers; interest above 6%",
      Control: "DMDC scrub before suit and default; SCRA affidavit",
      Owner: "Owen; Helena",
      "Test (frequency)": "QC 100% of defaults",
      Evidence: "DMDC certificates",
      "Gap?": "None",
    },
    {
      Risk: "Bankruptcy stay violations",
      "How firms get sued": "Collecting after a filing",
      Control: "Daily bankruptcy scrub; BK code hard stop",
      Owner: "Owen; Of Counsel",
      "Test (frequency)": "Monthly scrub reconciliation",
      Evidence: "Scrub logs",
      "Gap?": "None",
    },
    {
      Risk: "Garnishment exemption errors",
      "How firms get sued":
        "Garnishing exempt funds; missing exemption notices",
      Control: "Exemption notice in every packet; attorney review of claims",
      Owner: "Wanda; Helena",
      "Test (frequency)": "QC 100%",
      Evidence: "Garnishment file",
      "Gap?": "None",
    },
    {
      Risk: "Unfiled satisfactions / renewals",
      "How firms get sued": "Not filing satisfactions on time (e.g. CI-002)",
      Control: "Satisfaction tracker with deadlines; paid-in-full trigger",
      Owner: "Wanda",
      "Test (frequency)": "Weekly tracker review",
      Evidence: "Tracker",
      "Gap?": "None",
    },
    {
      Risk: "Trust account (Minn. R. Prof. Conduct 1.15)",
      "How firms get sued": "Commingling; late remittance",
      Control: "Three-way reconciliation; controller review",
      Owner: "Felix O. Ledgerton; Greta M. Balancewright",
      "Test (frequency)": "Monthly",
      Evidence: "Reconciliations",
      "Gap?": "None",
    },
    {
      Risk: "Out-of-state practice / venue",
      "How firms get sued": "Unauthorized practice; wrong forum",
      Control: "Forwarding counsel only; UEFJA domestication",
      Owner: "Helena; SA",
      "Test (frequency)": "QC 100% of OOS referrals",
      Evidence: "Referral file",
      "Gap?": "None",
    },
    {
      Risk: "Employment screening (FCRA 604(b)) and HR claims",
      "How firms get sued":
        "Background checks without disclosure/authorization; wage-hour",
      Control: "HR SOP; PEO",
      Owner: "Hollis K. Peopleworth",
      "Test (frequency)": "Annual HR audit",
      Evidence: "HR files",
      "Gap?": "None",
    },
    {
      Risk: "Vendor failures (servers, mail, cloud)",
      "How firms get sued": "Vendor errors attributed to the firm",
      Control:
        "Vendor due diligence, scorecards, right to audit, security reviews",
      Owner: "CO; Ingrid",
      "Test (frequency)": "Annual reviews",
      Evidence: "Vendor files",
      "Gap?": "None",
    },
  ];
  var An = [
    {
      Code: "EX-01",
      "If this happens...":
        "Consumer says they have an attorney but gives no name or contact information",
      "Do this now":
        "Ask once, politely, for the attorney's name and phone/address",
      Never:
        "Argue, ask why they need a lawyer, keep collecting on the call, or treat it as a cease",
      "Escalate to": "D&F Lead; SA reviews at day 15",
      Deadline: "Same day; SA review day 15",
    },
    {
      Code: "EX-02",
      "If this happens...":
        "Attorney representation confirmed (name and contact known)",
      "Do this now": "Code ATTY-REP",
      Never:
        "Contact the consumer directly unless the attorney fails to respond within a reasonable period or consents (SA decides)",
      "Escalate to": "SA",
      Deadline: "Same day",
    },
    {
      Code: "EX-03",
      "If this happens...": "Verbal (phone) dispute",
      "Do this now": "Log using the verbal dispute note standard",
      Never: "Say the dispute is invalid because it is oral",
      "Escalate to": "D&F",
      Deadline: "Log immediately; D&F 1 business day",
    },
    {
      Code: "EX-04",
      "If this happens...":
        "Written dispute or validation request in the validation period",
      "Do this now": "1692g(b) STOP",
      Never:
        "Call to collect, threaten, or send any collection letter before verification",
      "Escalate to": "D&F; Media; attorney",
      Deadline: "Hold same day",
    },
    {
      Code: "EX-05",
      "If this happens...": "Fraud / identity theft claim",
      "Do this now": "GLOBAL HOLD",
      Never: "Ask the consumer to 'prove it' on the call",
      "Escalate to": "D&F; SA decides the outcome",
      Deadline: "Hold same day; 30-day investigation",
    },
    {
      Code: "EX-06",
      "If this happens...": "Consumer says 'I'm going to file bankruptcy'",
      "Do this now": "Acknowledge without comment",
      Never:
        "Give advice about bankruptcy, discourage it, threaten, or treat it as a stay (no stay until a petition is filed)",
      "Escalate to": "Ops Manager; SA for suit decisions",
      Deadline: "Same day",
    },
    {
      Code: "EX-07",
      "If this happens...": "Bankruptcy filed (case number or notice received)",
      "Do this now": "Code BK",
      Never: "Any collection act, including letters, calls, garnishments",
      "Escalate to": "SA / Of Counsel",
      Deadline: "Immediately",
    },
    {
      Code: "EX-08",
      "If this happens...": "Self-harm statement or severe emotional distress",
      "Do this now": "Stop all collection talk",
      Never: "Mention the debt again on that call",
      "Escalate to":
        "Supervisor immediately; CO; HR offers the rep a debrief/EAP",
      Deadline: "Immediately",
    },
    {
      Code: "EX-09",
      "If this happens...": "Threat of violence against staff or others",
      "Do this now": "End the call safely",
      Never: "Argue or threaten back",
      "Escalate to": "Supervisor; CEO; IT/Security",
      Deadline: "Immediately",
    },
    {
      Code: "EX-10",
      "If this happens...": "Consumer deceased (relative calls)",
      "Do this now": "Express condolences",
      Never: "Ask the relative to pay personally or imply they are liable",
      "Escalate to": "Of Counsel",
      Deadline: "Same day",
    },
    {
      Code: "EX-11",
      "If this happens...": "Active-duty military / SCRA",
      "Do this now": "Code SCRA",
      Never: "Pressure or contact the commanding officer",
      "Escalate to": "SA",
      Deadline: "Same day",
    },
    {
      Code: "EX-12",
      "If this happens...": "Written cease-communication or refusal to pay",
      "Do this now": "Code CEASE",
      Never: "Keep calling or sending collection letters",
      "Escalate to": "SA; D&F",
      Deadline: "Same day",
    },
    {
      Code: "EX-13",
      "If this happens...": "Inconvenient time/place, or no calls at work",
      "Do this now":
        "Code the restriction (time window or no-work-calls) in the CMS so the dialer enforces it",
      Never: "Call during blocked times",
      "Escalate to": "CAR",
      Deadline: "Immediately",
    },
    {
      Code: "EX-14",
      "If this happens...":
        "Third party calls (spouse, parent, friend, employer)",
      "Do this now": "Verify identity",
      Never: "Disclose the debt to a third party",
      "Escalate to": "CAR; CO for unclear cases",
      Deadline: "Immediately",
    },
    {
      Code: "EX-15",
      "If this happens...": "Wrong number or 'not me'",
      "Do this now": "Apologize",
      Never: "Disclose the debt",
      "Escalate to": "CAR; Intake for skip-trace review",
      Deadline: "Immediately",
    },
    {
      Code: "EX-16",
      "If this happens...":
        "Account is in a minor's name or the consumer was a minor at signing",
      "Do this now": "Hold",
      Never: "Collect from parents",
      "Escalate to": "SA",
      Deadline: "2 business days",
    },
    {
      Code: "EX-17",
      "If this happens...": "Consumer incarcerated",
      "Do this now": "Code INCARCERATED",
      Never: "Call the facility to collect",
      "Escalate to": "SA",
      Deadline: "Same day",
    },
    {
      Code: "EX-18",
      "If this happens...": "Language barrier",
      "Do this now": "Offer the interpreter line",
      Never: "Proceed in English if the consumer clearly doesn't understand",
      "Escalate to": "CAR; CO",
      Deadline: "Immediately",
    },
    {
      Code: "EX-19",
      "If this happens...": "Hearing or speech impairment",
      "Do this now": "Use the relay service (711) or TTY",
      Never: "Hang up on relay calls",
      "Escalate to": "CAR",
      Deadline: "Immediately",
    },
    {
      Code: "EX-20",
      "If this happens...":
        "Elderly consumer, cognitive decline, or power of attorney",
      "Do this now": "Slow down",
      Never: "Take a payment if the consumer seems confused",
      "Escalate to": "Supervisor; CO",
      Deadline: "Same day",
    },
    {
      Code: "EX-21",
      "If this happens...": "Financial hardship (medical, job loss, disaster)",
      "Do this now": "Offer hardship options within client authority",
      Never: "Pressure for a payment the consumer says they can't afford",
      "Escalate to": "CAR; Ops Manager",
      Deadline: "Same day",
    },
    {
      Code: "EX-22",
      "If this happens...":
        "Consumer recording, threatening to sue, or alleging an FDCPA violation",
      "Do this now": "Stay professional",
      Never: "Argue the law, threaten back, or delete anything",
      "Escalate to": "Supervisor; SA; CO",
      Deadline: "Same day",
    },
    {
      Code: "EX-23",
      "If this happens...": "Consumer mentions a CFPB/AG complaint",
      "Do this now": "Log in the complaint register",
      Never: "Retaliate or change treatment",
      "Escalate to": "CO",
      Deadline: "Log same day; CFPB response target 15 days [Verify]",
    },
    {
      Code: "EX-24",
      "If this happens...": "Social media or press threat",
      "Do this now": "Code MEDIA",
      Never: "Respond on social media",
      "Escalate to": "CEO; CO",
      Deadline: "Same day",
    },
    {
      Code: "EX-25",
      "If this happens...": "Consumer says the debt is too old (time-barred)",
      "Do this now": "Hold",
      Never: "Threaten suit",
      "Escalate to": "SA",
      Deadline: "2 business days",
    },
    {
      Code: "EX-26",
      "If this happens...": "'I already paid' or 'I settled with the creditor'",
      "Do this now": "Treat as a dispute",
      Never: "Demand payment again while it's being checked",
      "Escalate to": "D&F; Media",
      Deadline: "Hold same day",
    },
    {
      Code: "EX-27",
      "If this happens...": "Payment from a third party (relative, friend)",
      "Do this now": "Accept only with the payer's documented authorization",
      Never: "Discuss the debt with the payer without consent",
      "Escalate to": "CAR; Accounting",
      Deadline: "Same day",
    },
    {
      Code: "EX-28",
      "If this happens...": "Consumer moved out of state",
      "Do this now": "Code OOS",
      Never:
        "Sue in Minnesota on a consumer debt when the consumer lives elsewhere and signed elsewhere",
      "Escalate to": "Intake; SA",
      Deadline: "1 business day",
    },
    {
      Code: "EX-29",
      "If this happens...":
        "Exemption claim on a garnishment (e.g. Social Security, public assistance)",
      "Do this now": "Stop the garnishment action on the claimed funds",
      Never: "Ignore or argue with the consumer",
      "Escalate to": "Post-Judgment; Associate",
      Deadline: "Per statute (MN ch. 571 [Verify])",
    },
    {
      Code: "EX-30",
      "If this happens...": "Consumer asks for legal advice",
      "Do this now":
        "Say that you can't give legal advice and that they may want to talk to a lawyer or legal aid",
      Never: "Give advice, even informally",
      "Escalate to": "CAR",
      Deadline: "-",
    },
    {
      Code: "EX-31",
      "If this happens...":
        "Consumer is a staff member, relative or friend of staff",
      "Do this now": "Conflict: the staff member is recused",
      Never: "Let the staff member look at the account",
      "Escalate to": "SA; HR",
      Deadline: "Same day",
    },
    {
      Code: "EX-32",
      "If this happens...": "E-mail/text opt-out or channel preference",
      "Do this now": "Process the opt-out immediately",
      Never: "Send another message on that channel",
      "Escalate to": "CAR; System",
      Deadline: "Immediately",
    },
    {
      Code: "EX-33",
      "If this happens...": "Consumer's address is in a declared disaster area",
      "Do this now":
        "Pause per the client's disaster policy and the CO's directive",
      Never: "Run outbound campaigns into the area",
      "Escalate to": "Ops Manager; CO",
      Deadline: "Same day",
    },
    {
      Code: "EX-34",
      "If this happens...": "Validation request after the validation period",
      "Do this now": "Treat as a dispute",
      Never: "Ignore it because the period is over",
      "Escalate to": "D&F",
      Deadline: "1 business day",
    },
    {
      Code: "EX-35",
      "If this happens...":
        "Consumer received someone else's letter (possible privacy breach)",
      "Do this now": "Ask them to return or destroy it",
      Never: "Ask for details of the other consumer's information",
      "Escalate to": "IT/Security; CO",
      Deadline: "Immediately",
    },
    {
      Code: "EX-36",
      "If this happens...":
        "Consumer asks to be sued or threatens to come to the office",
      "Do this now": "Stay professional",
      Never: "Promise or threaten suit",
      "Escalate to": "Supervisor; SA",
      Deadline: "Same day",
    },
  ];
  var wn = [
    {
      Function: "Founder, CEO & Managing Attorney (Supervising Attorney, SA)",
      Primary: "Marcus J. Lindqvist, Esq.",
      "Backup 1":
        "Helena B. Fictio, Esq. (legal decisions within delegated authority)",
      "Backup 2":
        "Theodore V. Notreal, Esq. (contract; conflicts/probate/bankruptcy matters)",
      "Restriction (never covered by)":
        "No non-lawyer may cover legal judgment, sign pleadings, approve suit or give legal advice. If the SA and the Associate are both out, the suit gate and letter release pause; nothing goes out unsigned.",
      "If all are out":
        "Escalate to Owner / board; work pauses if legal/compliance judgment is required",
    },
    {
      Function: "Letter Review Attorney - Demand Letter Approval & Dispatch",
      Primary: "Della R. Releasewell, Esq.",
      "Backup 1": "Helena B. Fictio, Esq.",
      "Backup 2": "Marcus J. Lindqvist, Esq.",
      "Restriction (never covered by)":
        "A non-attorney can never approve or release a letter on attorney letterhead. If no attorney is available, letters wait or (with SA approval) go out on a non-attorney 'collection department' format with the meaningful-involvement disclaimer, never on attorney letterhead.",
      "If all are out":
        "Escalate to Supervising Attorney; work pauses if legal/compliance judgment is required",
    },
    {
      Function: "Associate Attorney - Litigation & Post-Judgment",
      Primary: "Helena B. Fictio, Esq.",
      "Backup 1": "Marcus J. Lindqvist, Esq.",
      "Backup 2": "Della R. Releasewell, Esq.",
      "Restriction (never covered by)": "Same attorney-only limits as the SA.",
      "If all are out":
        "Escalate to Supervising Attorney; work pauses if legal/compliance judgment is required",
    },
    {
      Function: "Of Counsel (0.2 contract) - Probate, Bankruptcy, Arbitration",
      Primary: "Theodore V. Notreal, Esq.",
      "Backup 1": "Helena B. Fictio, Esq.",
      "Backup 2": "Marcus J. Lindqvist, Esq.",
      "Restriction (never covered by)": "Contract role; not in FTE count.",
      "If all are out":
        "Escalate to Supervising Attorney; work pauses if legal/compliance judgment is required",
    },
    {
      Function: "Litigation Paralegal",
      Primary: "Calvin T. Draftley",
      "Backup 1": "Wanda L. Garnishwell",
      "Backup 2": "Helena B. Fictio, Esq. (does it herself)",
      "Restriction (never covered by)":
        "Cannot sign pleadings or give legal advice.",
      "If all are out":
        "Escalate to Associate Attorney; work pauses if legal/compliance judgment is required",
    },
    {
      Function: "Post-Judgment Specialist / Paralegal",
      Primary: "Wanda L. Garnishwell",
      "Backup 1": "Calvin T. Draftley",
      "Backup 2": "Helena B. Fictio, Esq.",
      "Restriction (never covered by)":
        "Cannot release funds or decide exemption claims.",
      "If all are out":
        "Escalate to Associate Attorney; work pauses if legal/compliance judgment is required",
    },
    {
      Function: "Compliance Officer (CO)",
      Primary: "Priya N. Testwell",
      "Backup 1": "Colette R. Regwatch",
      "Backup 2": "Marcus J. Lindqvist, Esq.",
      "Restriction (never covered by)":
        "Cannot approve their own exceptions to policy; the SA must.",
      "If all are out":
        "Escalate to CEO; work pauses if legal/compliance judgment is required",
    },
    {
      Function: "Compliance Analyst",
      Primary: "Colette R. Regwatch",
      "Backup 1": "Priya N. Testwell",
      "Backup 2": "Quilla V. Proofright",
      "Restriction (never covered by)": "None beyond normal approvals.",
      "If all are out":
        "Escalate to Compliance Officer; work pauses if legal/compliance judgment is required",
    },
    {
      Function: "Quality Control Manager & QC-Legal Pod Lead",
      Primary: "Quilla V. Proofright",
      "Backup 1": "Lucan P. Pleadingcheck",
      "Backup 2": "Dora F. Doublecheck",
      "Restriction (never covered by)":
        "QC staff never check their own drafting, and drafters never QC their own work. If both QC-Legal people are out, Dora covers letters only; pleadings wait.",
      "If all are out":
        "Escalate to Compliance Officer; work pauses if legal/compliance judgment is required",
    },
    {
      Function: "QC-Legal Specialist",
      Primary: "Lucan P. Pleadingcheck",
      "Backup 1": "Quilla V. Proofright",
      "Backup 2": "Dora F. Doublecheck",
      "Restriction (never covered by)": "Never QCs a document they drafted.",
      "If all are out":
        "Escalate to QC Manager; work pauses if legal/compliance judgment is required",
    },
    {
      Function: "QC-Disputes & Fraud Pod Lead",
      Primary: "Dora F. Doublecheck",
      "Backup 1": "Quilla V. Proofright",
      "Backup 2": "Lucan P. Pleadingcheck",
      "Restriction (never covered by)":
        "Never QCs work by Renata K. Verity's team that Dora helped draft.",
      "If all are out":
        "Escalate to QC Manager; work pauses if legal/compliance judgment is required",
    },
    {
      Function: "Client Services & Operations Manager",
      Primary: "Ophelia M. Opsworth",
      "Backup 1": "Clara B. Accountwell",
      "Backup 2": "Owen Q. Sampleton",
      "Restriction (never covered by)":
        "Cannot approve legal or compliance exceptions.",
      "If all are out":
        "Escalate to CEO; work pauses if legal/compliance judgment is required",
    },
    {
      Function: "Client Relationship Manager",
      Primary: "Clara B. Accountwell",
      "Backup 1": "Ophelia M. Opsworth",
      "Backup 2": "Mira T. Chainwell (media follow-ups only)",
      "Restriction (never covered by)":
        "Cannot commit the firm to legal positions or SLA changes.",
      "If all are out":
        "Escalate to Operations Manager; work pauses if legal/compliance judgment is required",
    },
    {
      Function: "File Intake & Scrub Lead",
      Primary: "Owen Q. Sampleton",
      "Backup 1": "Isaac D. Mapwell",
      "Backup 2": "Ophelia M. Opsworth",
      "Restriction (never covered by)":
        "Cannot override a scrub hit; only the SA can.",
      "If all are out":
        "Escalate to Operations Manager; work pauses if legal/compliance judgment is required",
    },
    {
      Function: "Placement Intake & Data Mapping Specialist",
      Primary: "Isaac D. Mapwell",
      "Backup 1": "Owen Q. Sampleton",
      "Backup 2": "Mira T. Chainwell",
      "Restriction (never covered by)": "None.",
      "If all are out":
        "Escalate to File Intake & Scrub Lead; work pauses if legal/compliance judgment is required",
    },
    {
      Function: "Media Lead",
      Primary: "Mira T. Chainwell",
      "Backup 1": "Benji O. Billofsale",
      "Backup 2": "Isaac D. Mapwell",
      "Restriction (never covered by)":
        "Cannot release a demand or waive a media requirement; only the SA can approve a documented exception, and never for suit.",
      "If all are out":
        "Escalate to Operations Manager; work pauses if legal/compliance judgment is required",
    },
    {
      Function: "Media Specialist",
      Primary: "Benji O. Billofsale",
      "Backup 1": "Mira T. Chainwell",
      "Backup 2": "Isaac D. Mapwell",
      "Restriction (never covered by)": "Same as Media Lead.",
      "If all are out":
        "Escalate to Media Lead; work pauses if legal/compliance judgment is required",
    },
    {
      Function: "Consumer Account Rep I",
      Primary: "Tasha R. Placeholder",
      "Backup 1": "Diego M. Mockford",
      "Backup 2": "Clara B. Accountwell (call-backs only)",
      "Restriction (never covered by)":
        "Cannot give legal advice, decide disputes or settle outside authority.",
      "If all are out":
        "Escalate to Operations Manager; work pauses if legal/compliance judgment is required",
    },
    {
      Function: "Consumer Account Rep II (Disputes backup)",
      Primary: "Diego M. Mockford",
      "Backup 1": "Tasha R. Placeholder",
      "Backup 2": "Renata K. Verity",
      "Restriction (never covered by)": "Same as Rep I.",
      "If all are out":
        "Escalate to Operations Manager; work pauses if legal/compliance judgment is required",
    },
    {
      Function: "Disputes & Fraud Lead",
      Primary: "Renata K. Verity",
      "Backup 1": "Diego M. Mockford",
      "Backup 2": "Della R. Releasewell, Esq. (decisions)",
      "Restriction (never covered by)":
        "Cannot close an ID-theft claim without SA sign-off.",
      "If all are out":
        "Escalate to CEO; work pauses if legal/compliance judgment is required",
    },
    {
      Function: "Mail Room & Records Clerk",
      Primary: "Marco P. Envelopez",
      "Backup 1": "Owen Q. Sampleton",
      "Backup 2": "Hollis K. Peopleworth",
      "Restriction (never covered by)":
        "Cannot release letters; dispatch only after attorney release.",
      "If all are out":
        "Escalate to Operations Manager; work pauses if legal/compliance judgment is required",
    },
    {
      Function: "Accounting & Trust Lead",
      Primary: "Felix O. Ledgerton",
      "Backup 1": "Greta M. Balancewright, CPA",
      "Backup 2": "Nadia F. Projectionsky (posting only)",
      "Restriction (never covered by)":
        "Cannot sign trust disbursements alone; SA co-approves.",
      "If all are out":
        "Escalate to CEO; work pauses if legal/compliance judgment is required",
    },
    {
      Function: "Forecaster",
      Primary: "Nadia F. Projectionsky",
      "Backup 1": "Felix O. Ledgerton",
      "Backup 2": "Ophelia M. Opsworth",
      "Restriction (never covered by)": "None.",
      "If all are out":
        "Escalate to Accounting & Trust Lead; work pauses if legal/compliance judgment is required",
    },
    {
      Function: "Fractional Controller (contract)",
      Primary: "Greta M. Balancewright, CPA",
      "Backup 1": "Felix O. Ledgerton",
      "Backup 2": "Outside CPA firm",
      "Restriction (never covered by)": "Contract; not in FTE.",
      "If all are out":
        "Escalate to CEO; work pauses if legal/compliance judgment is required",
    },
    {
      Function: "Office & HR Manager",
      Primary: "Hollis K. Peopleworth",
      "Backup 1": "PEO vendor",
      "Backup 2": "Ophelia M. Opsworth (coverage calendar only)",
      "Restriction (never covered by)":
        "Cannot access client data beyond HR need.",
      "If all are out":
        "Escalate to CEO; work pauses if legal/compliance judgment is required",
    },
    {
      Function: "Audit & Quality Manager",
      Primary: "Audra L. Checkwell",
      "Backup 1": "Priya N. Testwell (non-audit tasks only)",
      "Backup 2": "Outside auditor",
      "Restriction (never covered by)":
        "Audit independence: never audits work she performed or approved.",
      "If all are out":
        "Escalate to CEO; work pauses if legal/compliance judgment is required",
    },
    {
      Function: "IT/Security Manager (GLBA Qualified Individual)",
      Primary: "Ingrid T. Firewallson",
      "Backup 1": "MSP/MSSP vendor (operations)",
      "Backup 2": "Priya N. Testwell (program decisions)",
      "Restriction (never covered by)":
        "Only the IT/Security Manager or CEO declares a security incident.",
      "If all are out":
        "Escalate to CEO; work pauses if legal/compliance judgment is required",
    },
    {
      Function: "Development Lead (case management system owner)",
      Primary: "Devin R. Commitworth",
      "Backup 1": "Kira L. Codewright (contract developer)",
      "Backup 2": "Ingrid T. Firewallson (emergency changes only)",
      "Restriction (never covered by)":
        "No production change without approval; the contractor never has standing production access (just-in-time access granted by IT/Security).",
      "If all are out":
        "Escalate to CEO; work pauses if legal/compliance judgment is required",
    },
    {
      Function: "Contract Developer (vendor)",
      Primary: "Kira L. Codewright",
      "Backup 1": "Devin R. Commitworth",
      "Backup 2": "Outside dev firm (bench)",
      "Restriction (never covered by)":
        "Contract; not in FTE. No standing production access; no access to production consumer data except masked test data.",
      "If all are out":
        "Escalate to Development Lead; work pauses if legal/compliance judgment is required",
    },
    {
      Function: "Letter release (attorney letterhead)",
      Primary: "Della R. Releasewell, Esq.",
      "Backup 1": "Helena B. Fictio, Esq.",
      "Backup 2": "Marcus J. Lindqvist, Esq.",
      "Restriction (never covered by)": "Any non-attorney",
      "If all are out": "Letters wait; nothing goes out",
    },
    {
      Function: "QC of pleadings",
      Primary: "Quilla V. Proofright",
      "Backup 1": "Lucan P. Pleadingcheck",
      "Backup 2": "Dora F. Doublecheck (letters only)",
      "Restriction (never covered by)": "The drafter",
      "If all are out": "Pleadings wait",
    },
    {
      Function: "Daily ops huddle",
      Primary: "Ophelia M. Opsworth",
      "Backup 1": "Clara B. Accountwell",
      "Backup 2": "Owen Q. Sampleton",
      "Restriction (never covered by)": "-",
      "If all are out": "CEO chairs",
    },
    {
      Function: "Verification packets",
      Primary: "Mira T. Chainwell",
      "Backup 1": "Benji O. Billofsale",
      "Backup 2": "Isaac D. Mapwell",
      "Restriction (never covered by)": "-",
      "If all are out": "Account stays on hold",
    },
    {
      Function: "Trust disbursements",
      Primary: "Felix O. Ledgerton + SA co-approval",
      "Backup 1": "Greta M. Balancewright, CPA + SA",
      "Backup 2": "CEO",
      "Restriction (never covered by)": "Single-person approval",
      "If all are out": "Disbursements wait",
    },
    {
      Function: "Security incident declaration",
      Primary: "Ingrid T. Firewallson",
      "Backup 1": "CEO",
      "Backup 2": "MSSP (initial containment only)",
      "Restriction (never covered by)": "-",
      "If all are out": "CEO declares",
    },
    {
      Function: "Production releases",
      Primary: "Devin R. Commitworth (two-person rule)",
      "Backup 1": "Kira L. Codewright + IT/Security approval",
      "Backup 2": "Ingrid T. Firewallson (emergency only)",
      "Restriction (never covered by)": "A single developer alone",
      "If all are out": "Releases wait",
    },
  ];
  var kn = {
    disputeWritten: {
      covered: !0,
      ex: "EX-04",
      evidence: [
        {
          phrase: "1692g(b)",
          line: 615,
          text: "Validation period end date = 30 days after assumed receipt. The Firm assumes receipt 5 business days after mailing (excluding legal holidays, Saturdays and Sundays), so the window is effectively about 35+ days (\xA7 1006.34",
        },
        {
          phrase: "1692g(b)",
          line: 1125,
          text: "Yes: collection stops until verification is mailed (FDCPA \xA7 1692g(b)) [Verify]",
        },
        {
          phrase: "1692g(b)",
          line: 1126,
          text: "No \xA7 1692g(b) verification duty, but the debt cannot be represented as undisputed or credit-reported without the disputed flag (\xA7 1692e(8)) [Verify]",
        },
      ],
    },
    disputeOral: {
      covered: !0,
      ex: "EX-03",
      evidence: [
        {
          phrase: "oral dispute",
          line: 1120,
          text: "2.4 Written vs. Oral Disputes",
        },
        { phrase: "oral dispute", line: 1123, text: "Oral dispute" },
        {
          phrase: "oral dispute",
          line: 1132,
          text: "An oral dispute does not trigger the \xA7 1692g(b) pause; calls follow a CO-approved script",
        },
      ],
    },
    disputePostJudgment: {
      covered: !0,
      ex: "EX-34",
      evidence: [
        {
          phrase: "Validation request after the validation period",
          line: 9253,
          text: "Validation request after the validation period",
        },
        {
          phrase: "Validation request after the validation period",
          line: 9505,
          text: "Validation request after the validation period",
        },
      ],
    },
    fraudClaim: { covered: !0, ex: "EX-05", evidence: [] },
    idtPostJudgment: {
      covered: !0,
      ex: "EX-05",
      evidence: [
        {
          phrase: "D7",
          line: 4544,
          text: "Pause enforcement 45 days; hold garnishee funds in trust; T-04 document request; investigate under D3(b) (D7)",
        },
        {
          phrase: "D7",
          line: 5245,
          text: "D7. Post-judgment ID-theft claims with no motion filed",
        },
        { phrase: "D7", line: 5349, text: "D7" },
      ],
    },
    acdv: {
      covered: !0,
      ex: null,
      evidence: [
        {
          phrase: "e-OSCAR",
          line: 351,
          text: "Dispute intake tagging (call, mail, email, portal); automatic collection hold during validation-period disputes; verification-packet assembly from media; FCRA indirect dispute (ACDV via e-OSCAR) and direct dispute timers",
        },
        {
          phrase: "e-OSCAR",
          line: 353,
          text: "CMS dispute module; e-OSCAR access (if the Firm furnishes); document management; case-management timers",
        },
        {
          phrase: "e-OSCAR",
          line: 1138,
          text: "2.5 FCRA Indirect Disputes (e-OSCAR / ACDV)",
        },
      ],
    },
    bkLater: {
      covered: !0,
      ex: "EX-07",
      evidence: [
        {
          phrase: "Code BK",
          line: 9058,
          text: "Acknowledge without comment; code BK-INTENT; ask whether they have a bankruptcy attorney (if yes, EX-02); daily bankruptcy scrub for 90 days; no suit filing for 30 days without SA review",
        },
        {
          phrase: "Code BK",
          line: 9065,
          text: "Code BK; STOP all collection immediately; verify on PACER or with the scrub vendor; notify the client; attorney handles the proof of claim or stay issues",
        },
        { phrase: "Code BK", line: 9344, text: "Code BK" },
      ],
    },
    bkDuringGarnishment: { covered: !1, ex: null, evidence: [] },
    deceasedLater: {
      covered: !0,
      ex: "EX-10",
      evidence: [
        {
          phrase: "probate",
          line: 473,
          text: "\u2022 Vendor deceased scrub (death-record sources plus obituary/probate indicators) at placement and monthly.",
        },
        {
          phrase: "probate",
          line: 475,
          text: "\u2022 Probate check: the estate-claim option is a legal decision (SA). Minnesota probate claim deadlines apply [Verify Minn. Stat. \xA7 524.3-801].",
        },
        {
          phrase: "probate",
          line: 1042,
          text: "Of Counsel, 0.2 FTE contract (Probate, Bankruptcy, Arbitration)",
        },
      ],
    },
    scraAfterJudgment: { covered: !0, ex: "EX-11", evidence: [] },
    cease: {
      covered: !0,
      ex: "EX-12",
      evidence: [
        {
          phrase: "Code CEASE",
          line: 9100,
          text: "Code CEASE; stop communication except the limited notices allowed (ending efforts, specific remedies); legal remedies only after SA review",
        },
        { phrase: "Code CEASE", line: 9374, text: "Code CEASE" },
      ],
    },
    attyRep: {
      covered: !0,
      ex: "EX-02",
      evidence: [
        {
          phrase: "ATTY-REP",
          line: 9030,
          text: "Code ATTY-REP; block all consumer contact; route all communications to the attorney; confirm in writing to the attorney",
        },
        {
          phrase: "ATTY-REP",
          line: 9286,
          text: "Whether the attorney's name/contact was given; exact words; the request made; code applied (ATTY-REP or ATTY-UNVERIFIED); calls suspended; letter sent; SA review date",
        },
        { phrase: "ATTY-REP", line: 9314, text: "Code ATTY-REP" },
      ],
    },
    emailOptOut: {
      covered: !0,
      ex: "EX-32",
      evidence: [
        {
          phrase: "opt-out",
          line: 101,
          text: "\u2022 Compliance by design. Reg F call caps, validation timing, opt-outs, scrubs and attorney review are hard controls built into the systems. Staff do not have to remember them.",
        },
        {
          phrase: "opt-out",
          line: 157,
          text: "One pilot client (a direct-placement original creditor is preferred because media is cleaner), up to roughly 5,000 accounts. Letters, calls, email and text with opt-out, payments, disputes. No lawsuits.",
        },
        {
          phrase: "opt-out",
          line: 264,
          text: "25 per month; check opt-out language and honoring",
        },
      ],
    },
    inconvenientTime: {
      covered: !0,
      ex: "EX-13",
      evidence: [
        {
          phrase: "no-work-calls",
          line: 9107,
          text: "Code the restriction (time window or no-work-calls) in the CMS so the dialer enforces it",
        },
        {
          phrase: "no-work-calls",
          line: 9380,
          text: "Code the restriction (time window or no-work-calls) in the CMS so the dialer enforces it",
        },
      ],
    },
    thirdPartyCall: {
      covered: !0,
      ex: "EX-14",
      evidence: [
        {
          phrase: "Third party calls",
          line: 9113,
          text: "Third party calls (spouse, parent, friend, employer)",
        },
        {
          phrase: "Third party calls",
          line: 9385,
          text: "Third party calls (spouse, parent, friend, employer)",
        },
      ],
    },
    wrongPerson: {
      covered: !0,
      ex: "EX-15",
      evidence: [
        {
          phrase: "Wrong number",
          line: 9120,
          text: "Wrong number or 'not me'",
        },
        {
          phrase: "Wrong number",
          line: 9391,
          text: "Wrong number or 'not me'",
        },
      ],
    },
    misMail: {
      covered: !0,
      ex: "EX-35",
      evidence: [
        {
          phrase: "someone else's letter",
          line: 9260,
          text: "Consumer received someone else's letter (possible privacy breach)",
        },
        {
          phrase: "someone else's letter",
          line: 9511,
          text: "Consumer received someone else's letter (possible privacy breach)",
        },
      ],
    },
    vnUndeliverable: { covered: !1, ex: null, evidence: [] },
    spanishRequest: {
      covered: !0,
      ex: "EX-18",
      evidence: [
        {
          phrase: "Spanish",
          line: 1670,
          text: "- P\xF3ngase en contacto con nosotros para solicitar una copia de este formulario en espa\xF1ol. [Verify optional Spanish-language disclosure]",
        },
        {
          phrase: "Spanish",
          line: 8509,
          text: "Safe-harbor language and model content not altered beyond permitted changes; Spanish/other-language version only if offered properly",
        },
        {
          phrase: "Spanish",
          line: 8562,
          text: "Listed enclosures attached (verification documents, exemption notices, Spanish-language notice if offered)",
        },
      ],
    },
    lep: {
      covered: !0,
      ex: "EX-18",
      evidence: [
        {
          phrase: "interpreter",
          line: 9142,
          text: "Offer the interpreter line; send Spanish validation notice if offered; record the language preference",
        },
        {
          phrase: "interpreter",
          line: 9410,
          text: "Offer the interpreter line",
        },
      ],
    },
    disability: {
      covered: !0,
      ex: "EX-19",
      evidence: [
        {
          phrase: "711",
          line: 9149,
          text: "Use the relay service (711) or TTY; note the preferred channel",
        },
        {
          phrase: "711",
          line: 9416,
          text: "Use the relay service (711) or TTY",
        },
      ],
    },
    elderlyPoa: {
      covered: !0,
      ex: "EX-20",
      evidence: [
        {
          phrase: "power of attorney",
          line: 8404,
          text: "Assignment records / limited power of attorney for each transfer",
        },
        {
          phrase: "power of attorney",
          line: 9155,
          text: "Elderly consumer, cognitive decline, or power of attorney",
        },
        {
          phrase: "power of attorney",
          line: 9421,
          text: "Elderly consumer, cognitive decline, or power of attorney",
        },
      ],
    },
    hardship: {
      covered: !0,
      ex: "EX-21",
      evidence: [
        {
          phrase: "hardship",
          line: 103,
          text: "\u2022 Consumer-friendly resolution. Payment plans, hardship options and self-service come before litigation, which is the last resort.",
        },
        {
          phrase: "hardship",
          line: 346,
          text: "Inbound and outbound conversations; hardship assessments; payment plans; recognizing dispute, bankruptcy, attorney-representation and ID-theft triggers and routing them",
        },
        {
          phrase: "hardship",
          line: 622,
          text: "Settlements above threshold: SA. Hardship cases: rep plus supervisor. Every call is recorded and sampled.",
        },
      ],
    },
    selfHarm: {
      covered: !0,
      ex: "EX-08",
      evidence: [
        {
          phrase: "Self-harm",
          line: 9071,
          text: "Self-harm statement or severe emotional distress",
        },
        {
          phrase: "Self-harm",
          line: 9349,
          text: "Self-harm statement or severe emotional distress",
        },
      ],
    },
    cfpbComplaint: {
      covered: !0,
      ex: "EX-23",
      evidence: [
        {
          phrase: "complaint register",
          line: 9177,
          text: "Log in the complaint register; continue only as permitted; CO responds through the portal",
        },
        {
          phrase: "complaint register",
          line: 9440,
          text: "Log in the complaint register",
        },
      ],
    },
    legalAdvice: {
      covered: !0,
      ex: "EX-30",
      evidence: [
        {
          phrase: "legal advice",
          line: 29,
          text: "DISCLAIMER: FICTIONAL AND EDUCATIONAL ONLY. NOT LEGAL ADVICE. Cardinal Lake Recovery Law, PLLC, its staff, clients, consumers, accounts and procedures are invented for a private sandbox simulation. Any resemblance to a r",
        },
        {
          phrase: "legal advice",
          line: 69,
          text: "DISCLAIMER: FICTIONAL AND EDUCATIONAL ONLY. NOT LEGAL ADVICE. Cardinal Lake Recovery Law, PLLC, its CEO, staff, clients, numbers and procedures are invented for a sandbox and simulation exercise. Any resemblance to a rea",
        },
        {
          phrase: "legal advice",
          line: 985,
          text: "End of document. Fictional sandbox. Not legal advice. Review by a licensed attorney and a compliance professional is required before any real-world use.",
        },
      ],
    },
    staffRelative: {
      covered: !0,
      ex: "EX-31",
      evidence: [
        {
          phrase: "recused",
          line: 9233,
          text: "Conflict: the staff member is recused; the account is reassigned; the SA decides on conflicts",
        },
        {
          phrase: "recused",
          line: 9488,
          text: "Conflict: the staff member is recused",
        },
      ],
    },
    disaster: {
      covered: !0,
      ex: "EX-33",
      evidence: [
        {
          phrase: "disaster",
          line: 5894,
          text: "Commercial module; continuous control monitoring; disaster-recovery tests twice a year",
        },
        {
          phrase: "disaster",
          line: 9162,
          text: "Financial hardship (medical, job loss, disaster)",
        },
        {
          phrase: "disaster",
          line: 9163,
          text: "Offer hardship options within client authority; code HARDSHIP; for natural-disaster ZIP codes follow the client's disaster policy",
        },
      ],
    },
    incarcerated: {
      covered: !0,
      ex: "EX-17",
      evidence: [
        { phrase: "INCARCERATED", line: 9134, text: "Consumer incarcerated" },
        {
          phrase: "INCARCERATED",
          line: 9135,
          text: "Code INCARCERATED; written contact only to a verified address; no default judgment without attorney review of service and ability to appear",
        },
        { phrase: "INCARCERATED", line: 9403, text: "Consumer incarcerated" },
      ],
    },
    minor: {
      covered: !0,
      ex: "EX-16",
      evidence: [
        {
          phrase: "minor",
          line: 1194,
          text: "* Indicators: SSN, DOB or generation suffix mismatch; address history that does not fit; consumer was a minor at account-open date.",
        },
        {
          phrase: "minor",
          line: 6616,
          text: "Naming conventions; minor procedure wording",
        },
        {
          phrase: "minor",
          line: 8544,
          text: "SSN: last 4 only (or none); account number: last 4 only on public filings; no date of birth; no minors' full names; no financial-account data in public court filings, which go on the confidential form instead (Minn. Gen.",
        },
      ],
    },
    movedOutOfState: {
      covered: !0,
      ex: "EX-28",
      evidence: [
        {
          phrase: "Code OOS",
          line: 9212,
          text: "Code OOS; update the address from a documented source; Intake re-runs the state check (licensing, SOL borrowing, disclosures); legal action only through the out-of-state procedure (Section 14)",
        },
        { phrase: "Code OOS", line: 9470, text: "Code OOS" },
      ],
    },
    alreadyPaid: {
      covered: !0,
      ex: "EX-26",
      evidence: [
        {
          phrase: "already paid",
          line: 9197,
          text: "'I already paid' or 'I settled with the creditor'",
        },
        {
          phrase: "already paid",
          line: 9280,
          text: "Date/time; channel; how identity was verified; WHAT is disputed, in the consumer's own words (amount / ownership / already paid / not mine / other); documents the consumer offered; what the rep said (no argument, how to ",
        },
        {
          phrase: "already paid",
          line: 9457,
          text: "'I already paid' or 'I settled with the creditor'",
        },
      ],
    },
    thirdPartyPayment: {
      covered: !0,
      ex: "EX-27",
      evidence: [
        {
          phrase: "Payment from a third party",
          line: 9204,
          text: "Payment from a third party (relative, friend)",
        },
        {
          phrase: "Payment from a third party",
          line: 9463,
          text: "Payment from a third party (relative, friend)",
        },
      ],
    },
    duplicatePlacement: {
      covered: !0,
      ex: null,
      evidence: [
        {
          phrase: "duplicate account",
          line: 8354,
          text: "Bankruptcy, deceased, SCRA (DMDC), cease/attorney rep flags from the client, litigious-consumer flag, SOL calculation (with borrowing statute for out-of-state, Section 14), state of residence, duplicate accounts",
        },
        {
          phrase: "de-duplicat",
          line: 399,
          text: "Minimum totals: Phase 1 go-live = 7.0 FTE (including the 0.5 FTE outsourced IT/MSP equivalent; 6.5 FTE internal). Full build (Phase 3) = 10.5 FTE. Department FTEs above overlap because several people cover more than one ",
        },
      ],
    },
    jointObligor: { covered: !1, ex: null, evidence: [] },
    sewerService: {
      covered: !0,
      ex: null,
      evidence: [
        {
          phrase: "sewer-service audit",
          line: 48,
          text: "* 3b. v4 (Oct 14, 2026): Part H adds the v4 org (launch 15.75 FTE, Phase 2 20.75, full build 25.0, Year 10 50) and: Client Services & Operations (Ophelia M. Opsworth; daily ops huddle), dedicated File Intake (Owen Q. Sam",
        },
        {
          phrase: "sewer-service audit",
          line: 8919,
          text: "Sewer-service audit",
        },
        {
          phrase: "sewer-service audit",
          line: 9772,
          text: "Vetted servers; GPS-stamped attempts; monthly sewer-service audit; scorecards",
        },
      ],
    },
    exemptionClaim: {
      covered: !0,
      ex: "EX-29",
      evidence: [
        {
          phrase: "Exemption claim",
          line: 170,
          text: "Exemption claims handled within statutory windows 100% of the time; satisfactions filed within the statutory deadline 100% of the time [Verify Minn. Stat. \xA7 548.15]; garnishment calculation QA at or above 99.5%",
        },
        {
          phrase: "Exemption claim",
          line: 364,
          text: "Approving garnishments; handling exemption claims and hearings; releasing garnishments; deciding on renewal; filing satisfactions",
        },
        {
          phrase: "Exemption claim",
          line: 658,
          text: "SA approves the first garnishment per judgment; Post-Judgment Specialist handles exemption claims within the required timelines; any exemption dispute goes to the SA",
        },
      ],
    },
    exemptFundsInBank: { covered: !1, ex: null, evidence: [] },
    aiVoiceNoConsent: { covered: !1, ex: null, evidence: [] },
    consentRevoked: { covered: !1, ex: null, evidence: [] },
    _dialAgain: { covered: !1, ex: null, evidence: [] },
    lateCallOtherZone: {
      covered: !0,
      ex: null,
      evidence: [
        {
          phrase: "consumer's local time zone",
          line: 8834,
          text: "Call-time rules use the consumer's local time zone (Reg F 1006.6(b)(1)); some states add call limits [Verify]",
        },
      ],
    },
    bkOnCall: {
      covered: !0,
      ex: "EX-01",
      evidence: [
        {
          phrase: "Code BK",
          line: 9058,
          text: "Acknowledge without comment; code BK-INTENT; ask whether they have a bankruptcy attorney (if yes, EX-02); daily bankruptcy scrub for 90 days; no suit filing for 30 days without SA review",
        },
        {
          phrase: "Code BK",
          line: 9065,
          text: "Code BK; STOP all collection immediately; verify on PACER or with the scrub vendor; notify the client; attorney handles the proof of claim or stay issues",
        },
        { phrase: "Code BK", line: 9344, text: "Code BK" },
      ],
    },
    garnishOverWithholding: { covered: !1, ex: null, evidence: [] },
  };
  var Dn = {
      pilotFiles: Sn,
      simulationStep1: vn,
      roster: bn,
      blindSpotMatrix: Cn,
      exceptionsQuickRef: An,
      coverageMatrix: wn,
      sopCoverage: kn,
    },
    me = { MN: pt(Dn, "MN"), WI: pt(Dn, "WI") },
    D = me.MN,
    In = (e) => (D = me[e?.state] || me.MN),
    c = (e) => document.getElementById(e),
    y = (e) =>
      String(e ?? "").replace(
        /[&<>"]/g,
        (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[t],
      ),
    O = (e) => {
      let t = e < 0 ? "-" : "",
        n = Math.abs(e);
      return n >= 1e6
        ? `${t}$${(n / 1e6).toFixed(2)}M`
        : n >= 1e3
          ? `${t}$${Math.round(n / 1e3)}k`
          : `${t}$${Math.round(n)}`;
    },
    Pa = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ],
    Ye = (e) =>
      `${Pa[e.getUTCMonth()]} ${String(e.getUTCDate()).padStart(2, "0")} ${e.getUTCFullYear()}`,
    P = {
      get: (e, t) => {
        try {
          let n = localStorage.getItem("ff:" + e);
          return n == null ? t : JSON.parse(n);
        } catch {
          return t;
        }
      },
      set: (e, t) => {
        try {
          localStorage.setItem("ff:" + e, JSON.stringify(t));
        } catch {}
      },
    },
    A = { ...D.settingsDefault, ...P.get("settings", {}) };
  In(A);
  var l,
    te = null,
    Je = 30,
    Ee = "all",
    E = "desk",
    Le = "settings",
    He = new Set(),
    ae = null,
    ne = null,
    xa = J(D.finance, D.finance.fteV41),
    $a = ["desk", "money", "team", "cases", "report", "setup"];
  {
    let e = P.get("tab", "desk");
    E = $a.includes(e)
      ? e
      : e === "staffing"
        ? "team"
        : ["settings", "assumptions", "about"].includes(e)
          ? ((Le = e), "setup")
          : "desk";
  }
  var On = null;
  function Ba(e, t = 7e3) {
    let n = c("toast");
    ((n.textContent = e),
      (n.hidden = !1),
      clearTimeout(On),
      (On = setTimeout(() => (n.hidden = !0), t)));
  }
  c("toast").addEventListener("click", () => (c("toast").hidden = !0));
  var Nn = 1,
    ie = [],
    ft = null,
    _e = !1;
  function Tn(e, t) {
    let n = {
        step: e.step.bind(e),
        choose: e.choose.bind(e),
        inject: e.inject.bind(e),
      },
      a = (i) => {
        let o = t[t.length - 1];
        (i[0] === "s" && o?.[0] === "s" ? (o[1] += i[1]) : t.push(i), St());
      };
    return (
      (e.step = (i = 1) => {
        let o = n.step(i);
        return (o && a(["s", o]), o);
      }),
      (e.choose = (i, o) => {
        let s = !!e.pendingCard,
          r = n.choose(i, o);
        return (s && !o && a(["c", i]), r);
      }),
      (e.inject = (i, o = {}) => (a(["i", i, !!o.offScript]), n.inject(i, o))),
      (e.forceSurprise = () => (a(["u", !0]), e.surprise({ force: !0 }))),
      e
    );
  }
  function Rn(e) {
    !l || l.quiet === e || ((l.quiet = e), ie.push(["q", e ? 1 : 0]), St());
  }
  function Ka() {
    ((l.pendingCard = null), ie.push(["x"]), St());
  }
  function St() {
    !_e ||
      ft ||
      (ft = setTimeout(() => {
        ((ft = null),
          P.set("save", { v: Nn, settings: l.s0, log: ie, at: Date.now() }));
      }, 250));
  }
  function ja(e, t) {
    for (let n of t)
      n[0] === "s"
        ? e.step(n[1])
        : n[0] === "c"
          ? e.choose(n[1])
          : n[0] === "i"
            ? e.inject(n[1], { offScript: n[2] })
            : n[0] === "u"
              ? e.surprise({ force: n[1] })
              : n[0] === "q"
                ? (e.quiet = !!n[1])
                : n[0] === "x" && (e.pendingCard = null);
  }
  function Pn(e) {
    In(e);
    let t = new z(D, { ...e, autoplay: !1 });
    return ((t.s0 = { ...e }), t);
  }
  function qa() {
    let e = P.get("save", null);
    if (!e || e.v !== Nn || !Array.isArray(e.log) || !e.log.length) return !1;
    try {
      x();
      let t = Pn(e.settings);
      return (
        ja(t, e.log),
        (A = { ...D.settingsDefault, ...e.settings }),
        (ie = e.log),
        (l = Tn(t, ie)),
        (_e = !0),
        (ne = null),
        (ae = null),
        (Me = l.recaps?.length || 0),
        (Ne = !1),
        (Ge = !1),
        (Te = !1),
        Zn(),
        Bn(),
        l.done ? At() : l.pendingCard && W(),
        !0
      );
    } catch (t) {
      return (
        console.warn("FirmForge: the saved game could not be loaded", t),
        P.set("save", null),
        !1
      );
    }
  }
  function We(e = !1, t = !0) {
    (x(),
      (ie = []),
      (_e = t),
      (l = Tn(Pn(A), ie)),
      l.step(1),
      (ne = null),
      (ae = null),
      (Me = 0),
      (Ne = !1),
      (Ge = !1),
      (Te = !1),
      Zn(),
      Bn(),
      e && l.pendingCard && W());
  }
  var oe = () => Math.max(0, l.day - 1),
    vt = () => l.date(oe()),
    Me = 0,
    Ne = !1,
    Ge = !1;
  function Ha() {
    return Ge || A.yearReview === !1 || !l.recaps || l.recaps.length <= Me
      ? !1
      : ((Me = l.recaps.length), x(), W(l.recaps[Me - 1]), (Ne = !0), !0);
  }
  function Qe() {
    (l.done && l.pendingCard && (Ka(), (c("scrim").hidden = !0)),
      !Ha() && l.pendingCard && W(),
      l.done && (x(), At()),
      Ze(),
      ze(!0),
      Qa());
  }
  function xn() {
    if (!l || l.done) return;
    if (l.pendingCard) return W();
    for (
      x(), l.step(1), Ue = !1;
      !l.pendingCard &&
      !l.done &&
      [0, 6].includes(l.date(l.today.day).getUTCDay());
    )
      (l.step(1), (Ue = !0));
    (H[B]?.id === "situation" &&
      !l.pendingCard &&
      l.yearOf(oe()) >= 1 &&
      l.forceSurprise(),
      Qe(),
      G("nextday"));
    let e = H[B];
    e &&
      !e.passive &&
      e.on &&
      !["nextday", "chose"].includes(e.on) &&
      !e.done &&
      fe();
  }
  var Ve = null,
    Ue = !1,
    Te = !1;
  function bt() {
    if (!(!l || l.done)) {
      if (l.pendingCard) return W();
      if ((x(), (Ve = null), (Ue = !1), l.yearOf(oe()) < 1))
        (l.step(l.openingDay() + 1 - l.day), (Te = !!l.pendingCard));
      else {
        let e = 0;
        for (; !l.pendingCard && !l.done && e < 92; ) (l.step(1), e++);
        l.pendingCard || (Ve = `Nothing needed you for ${e} days.`);
      }
      (Qe(), G("skip"));
    }
  }
  function Ja() {
    if (!l || l.done) return x();
    (l.step(Je), l.pendingCard && x(), Qe());
  }
  function Ct() {
    if (!l.done) {
      if (te) return x();
      ((te = setInterval(Ja, Je >= 91 ? 700 : Je >= 30 ? 450 : 260)),
        (c("play").textContent = "Pause"));
    }
  }
  function x() {
    (te && clearInterval(te), (te = null));
    let e = c("play");
    e && (e.textContent = l?.done ? "Done" : "Play");
  }
  function Va() {
    x();
    let e = 0;
    for (Ge = !0; !l.done && e++ < 5e3; )
      l.pendingCard ? l.choose(l.pendingCard.recommended) : l.step(4e3);
    ((c("scrim").hidden = !0), Qe());
  }
  var $n = (e) => (e.staffingMode === "ai" ? "ai" : "lean"),
    gt = (e) =>
      `${e.structure === "agency" ? "agency \xB7 " : ""}${{ v41: "v4.1 build", lean: "lean build", ai: "AI agents" }[e.staffingMode] || e.staffingMode}`;
  function At() {
    let e = new z(D, {
      ...A,
      autoplay: !0,
      applyFixes: !0,
      staffingMode: $n(A),
    }).runToEnd();
    ((ne = lt(l, {
      fixedRun: e,
      pathsToGo: ct(l.pack, l.s),
      structures: $e(l.pack, l.s),
    })),
      (E = "report"),
      K());
  }
  function W(e = l.pendingCard) {
    e &&
      ((c("card").innerHTML =
        `<header><div class="kind ${e.kind === "manager" ? "" : e.kind === "review" ? "review" : "decision"}">${e.kind === "manager" ? "Manager moment" : e.kind === "review" ? "Year in review" : e.kind === "badluck" ? "Bad luck" : "Decision"} \xB7 ${y(Ye(vt()))}</div><h4 id="cardTitle">${y(e.title)}</h4></header>
    <div class="body">${y(e.body)}</div>
    <div class="opts">${e.options.map((t, n) => `<button class="opt" type="button" data-i="${n}">${n === e.recommended && e.options.length > 1 ? '<span class="rec">Recommended</span>' : ""}<b>${y(t.label)}</b><span>${y(t.consequence || "")}</span></button>`).join("")}</div>`),
      (c("scrim").hidden = !1),
      (c("coach").hidden = !0),
      c("card").querySelector(".opt")?.focus());
  }
  c("card").addEventListener("click", (e) => {
    let t = e.target.closest(".opt");
    if (t) {
      if (Ne) {
        ((Ne = !1),
          (c("scrim").hidden = !0),
          l.pendingCard ? W() : B >= 0 && Re());
        return;
      }
      if (
        (l.choose(Number(t.dataset.i)), (c("scrim").hidden = !0), l.pendingCard)
      )
        return W();
      if (Te && ((Te = !1), l.yearOf(oe()) < 1)) return bt();
      (Ze(),
        ze(),
        l.done && At(),
        B >= 0 && (G("chose"), B >= 0 && c("coach").hidden && Re()));
    }
  });
  function Bn() {
    ((document.title = `${l.firmName()} \xB7 FirmForge`),
      (c("firmName").textContent =
        `${l.firmName()} (fictional) \xB7 You: ${l.playerName()}, ${l.s.structure === "agency" ? (l.s.playerIsLawyer ? "owner and CEO" : "non-lawyer owner and CEO") : "attorney, owner and CEO"}`),
      Ze(),
      ze(),
      K());
  }
  function Kn() {
    (x(),
      (c("st-name").value = A.playerName || ""),
      (c("st-firm").value = A.firmName || ""),
      Xe(),
      (c("st-staff").value = P.get("settings", null)
        ? A.structure === "agency" && A.staffingMode === "v41"
          ? "lean"
          : A.staffingMode || "lean"
        : "lean"),
      (c("st-cards").checked = A.cards !== !1),
      (c("st-bad").checked = A.badLuck !== !1));
    for (let e of document.querySelectorAll('input[name="st-state"]'))
      e.checked = e.value === (A.state || "MN");
    Hn();
    for (let e of document.querySelectorAll('input[name="st-lawyer"]'))
      e.checked =
        A.playerIsLawyer != null &&
        e.value === (A.playerIsLawyer ? "yes" : "no");
    for (let e of document.querySelectorAll('input[name="st-staff-r"]'))
      e.checked = e.value === c("st-staff").value;
    (wt(),
      (c("st-back").hidden = !(l && _e)),
      (c("startMenu").hidden = !1),
      c("startForm").querySelector(".path")?.focus());
  }
  c("startForm").addEventListener("submit", (e) => {
    e.preventDefault();
    let t = document.querySelector('input[name="st-lawyer"]:checked')?.value;
    if (!t) {
      ((c("lawyerNote").textContent =
        "Pick Yes or No above to choose your path."),
        c("lawyerQ").scrollIntoView({ block: "center" }));
      return;
    }
    let n = e.submitter?.dataset.path || (t === "yes" ? "lawfirm" : "agency");
    if (n === "lawfirm" && t === "no") return;
    let a = c("st-staff").value;
    n === "agency" && a === "v41" && (a = "lean");
    let i = c("st-cards").checked;
    ((A = {
      ...A,
      structure: n,
      staffingMode: a,
      playerName: c("st-name").value.trim() || `${pe(jn)} ${pe(qn)}`,
      playerIsLawyer: t === "yes",
      firmName: c("st-firm").value.trim(),
      cards: i,
      managerMoments: i,
      badLuck: c("st-bad").checked,
      state:
        document.querySelector('input[name="st-state"]:checked')?.value || "MN",
    }),
      P.set("settings", A),
      (c("startMenu").hidden = !0),
      (E = "desk"),
      We(!0),
      et(),
      P.get("walked", !1) || setTimeout(_n, 200));
  });
  c("newGame").addEventListener("click", Kn);
  c("st-back").addEventListener("click", () => {
    ((c("startMenu").hidden = !0), l.pendingCard && W());
  });
  function wt() {
    let e = document.querySelector('input[name="st-lawyer"]:checked')?.value,
      t = document.querySelector('.path[data-path="lawfirm"]'),
      n = document.querySelector('.path[data-path="agency"]');
    ((t.disabled = e !== "yes"), (n.disabled = !e));
    let a = document.querySelector('input[name="st-staff-r"][value="v41"]');
    ((a.disabled = e === "no"),
      a.disabled &&
        a.checked &&
        ((document.querySelector(
          'input[name="st-staff-r"][value="lean"]',
        ).checked = !0),
        (c("st-staff").value = "lean")),
      (c("lawyerNote").textContent = e
        ? e === "yes"
          ? "You can start either one. A law firm lets you sign letters and file suits yourself."
          : `${_a()} doesn't let non-lawyers own a law firm [Verify], so you'll start a licensed collection agency. Suits go to outside law firms.`
        : "Answer this first. It decides which businesses you can own."));
  }
  for (let e of document.querySelectorAll('input[name="st-lawyer"]'))
    e.addEventListener("change", wt);
  for (let e of document.querySelectorAll('input[name="st-staff-r"]'))
    e.addEventListener("change", () => {
      c("st-staff").value = e.value;
    });
  var Ua = [
      "Tamarack",
      "Loonfeather",
      "Birchcrest",
      "Heronwood",
      "Juneberry",
      "Gooseneck",
      "Basswood",
      "Kettle Moraine",
      "Wildrice",
      "Snowshoe",
      "Ironwood",
      "Thimbleberry",
      "Driftless",
      "Sumac",
      "Bluestem",
      "Muskellunge",
      "Coldspring",
      "Pinegate",
      "Otterslide",
      "Larkspur",
    ],
    Ya = [
      "Hollow",
      "Ridge",
      "Bay",
      "Point",
      "Narrows",
      "Crossing",
      "Landing",
      "Bluff",
      "Prairie",
      "Harbor",
      "Meadow",
      "Portage",
    ],
    pe = (e) => e[Math.floor(Math.random() * e.length)],
    jn = [
      "Alex",
      "Jordan",
      "Casey",
      "Morgan",
      "Riley",
      "Taylor",
      "Jamie",
      "Avery",
      "Quinn",
      "Sam",
      "Drew",
      "Robin",
      "Jessie",
      "Kendall",
      "Reese",
      "Skyler",
    ],
    qn = [
      "Fernsby",
      "Lakewright",
      "Pinecrest",
      "Marshfield",
      "Stonebrook",
      "Willowmere",
      "Brightwater",
      "Ashgrove",
      "Kestrelton",
      "Birchley",
      "Cedarholm",
      "Fairhaven",
      "Northwood",
      "Reedsdale",
    ],
    kt = () =>
      document.querySelector('input[name="st-state"]:checked')?.value || "MN",
    _a = () => me[kt()].state.name;
  function Xe() {
    let e = c("st-firm").value,
      t = me[kt()].meta;
    ((c("tag-lawfirm").textContent = Ke(e, "lawfirm", t)),
      (c("tag-agency").textContent = Ke(e, "agency", t)));
  }
  function Hn() {
    let e = me[kt()],
      t = e.state.name;
    ((c("st-kind").textContent =
      `New game \xB7 fictional ${t} collections business`),
      (c("st-suffix").textContent =
        `${e.meta.lawFirmSuffix} for a ${t} law firm`),
      (c("st-lawdesc").textContent =
        `You are a licensed ${t} attorney (in the game). You own the firm, run it as CEO and act as its Supervising Attorney. Letters carry your letterhead and the firm files its own suits, so every attorney rule applies to you.`),
      (c("st-statenote").textContent =
        e.state.code === "WI"
          ? "New: Wisconsin law (notice of right to cure before suit, debts that expire after 6 years, a 20% wage garnishment cap, a DFI agency license). The firm's procedures were written for Minnesota, so expect gaps. All [Verify]."
          : "Minnesota law, the state the plan was written for."),
      Xe(),
      wt());
  }
  for (let e of document.querySelectorAll('input[name="st-state"]'))
    e.addEventListener("change", Hn);
  c("st-firm").addEventListener("input", Xe);
  c("st-prand").addEventListener("click", () => {
    c("st-name").value = `${pe(jn)} ${pe(qn)}`;
  });
  c("st-rand").addEventListener("click", () => {
    ((c("st-firm").value = `${pe(Ua)} ${pe(Ya)}`), Xe());
  });
  c("helpBtn").addEventListener("click", () => {
    (x(), (c("helpModal").hidden = !1), c("helpClose").focus());
  });
  c("helpClose").addEventListener("click", () => {
    c("helpModal").hidden = !0;
  });
  c("menuBtn").addEventListener("click", () => {
    let e = !document.querySelector(".top").classList.contains("open");
    (document.querySelector(".top").classList.toggle("open", e),
      c("menuBtn").setAttribute("aria-expanded", String(e)),
      (c("menuBtn").textContent = e ? "Close" : "Menu"));
  });
  c("more").addEventListener("click", (e) => {
    e.target.closest("#newGame,#helpBtn,#phoneBtn,#toEnd") &&
      document.querySelector(".top").classList.contains("open") &&
      c("menuBtn").click();
  });
  c("disc").addEventListener("click", () => c("disc").classList.toggle("open"));
  var Jn = () => {
    document.querySelector(".top").classList.contains("open") &&
      c("menuBtn").click();
  };
  document.addEventListener("click", (e) => {
    e.target.closest("#more,#menuBtn") || Jn();
  });
  document.addEventListener("keydown", (e) => {
    e.key === "Escape" && Jn();
  });
  c("injToggle").addEventListener("click", () => {
    let e = c("inject").hidden;
    ((c("inject").hidden = !e),
      c("injToggle").setAttribute("aria-expanded", String(e)),
      (c("injToggle").textContent = e ? "Hide the test" : "Test a situation"),
      H[B]?.id === "inject" && Re());
  });
  c("phoneBtn").addEventListener("click", () => {
    (x(), (c("phoneModal").hidden = !1), c("phoneClose").focus());
  });
  c("phoneClose").addEventListener("click", () => {
    c("phoneModal").hidden = !0;
  });
  c("phoneCopy").addEventListener("click", () => {
    let e = c("phoneLink"),
      t = () => {
        ((c("phoneCopy").textContent = "Copied"),
          setTimeout(() => (c("phoneCopy").textContent = "Copy link"), 1600));
      };
    try {
      navigator.clipboard.writeText(e.value).then(t, () => {
        e.select();
      });
    } catch {
      e.select();
    }
  });
  c("tourBtn").addEventListener("click", () => {
    ((c("helpModal").hidden = !0), _n());
  });
  var H = [
      {
        id: "open",
        sel: "#skipBtn",
        t: "Open for business",
        p: "Year 0 is formation: licensing, hiring and a 100-file tabletop pilot. There is nothing to decide yet. Click Skip to opening day to jump to the day your first client sends accounts.",
        done: () => l.yearOf(oe()) >= 1,
      },
      {
        id: "day",
        sel: "#nextDay",
        t: "Work your first day",
        p: "Click Next day (or press the space bar). Each click is one day at the firm.",
        on: "nextday",
      },
      {
        id: "today",
        sel: "#today",
        t: "Today at the firm",
        p: "This strip says what got done today: accounts placed, letters mailed, calls made, money in, and anything that went wrong. Most days look like this. Click Next day two more times and watch it change.",
        on: "nextday",
        count: 2,
        also: "#nextDay",
      },
      {
        id: "situation",
        sel: "#nextDay",
        t: "Your first situation",
        p: "On some days, never on a schedule, something comes up on a real account. Click Next day and one will land. Read it and pick what you tell the team. Recommended is the compliant choice, but you can pick anything.",
        on: "chose",
      },
      {
        id: "result",
        sel: "#feedFilter",
        t: "See what your call did",
        p: "Everything lands in the docket feed. Click the Decisions chip to see only your calls. If a choice broke a rule, the Rule breaks chip shows it, with the law it broke.",
        on: "filter",
      },
      {
        id: "account",
        sel: "#feed",
        t: "Open an account",
        p: "Click an underlined account ID in the feed (like G0464) to open its file and see every step taken on it.",
        on: "openCase",
      },
      {
        id: "gauges",
        sel: "#gauges",
        t: "Watch your vital signs",
        p: "Cash and Operating result are the money. Rule breaks and Compliance risk are legal trouble. Red means trouble.",
        passive: !0,
      },
      {
        id: "tabs",
        sel: "#tabs",
        t: "Everything else is one tab away",
        p: "Desk is the docket feed. Money has the cash chart, Team has workload and staffing, Accounts opens any file, Scorecard grades the firm, and Setup changes the rules of the next run.",
        passive: !0,
      },
      {
        id: "team",
        sel: '.tab[data-t="team"]',
        t: "Check on your team",
        p: "Click the Team tab. Each bar is a team's workload. Past the tick (85%) people get stressed; over 100% deadlines slip and people quit.",
        on: "tab:team",
      },
      {
        id: "inject",
        sel: () => (c("inject").hidden ? "#injToggle" : "#inject"),
        t: "Test a situation yourself",
        p: "On the Desk tab, click Test a situation, pick one, choose Handled by the book or Rep goes off script, and click Inject. It lands on a live account so you can see what happens.",
        on: "inject",
      },
      {
        id: "skip",
        sel: "#skipBtn",
        t: "Skip the quiet days",
        p: "Skip to next situation fast-forwards until something needs you. Try it.",
        on: "skip",
      },
      {
        id: "report",
        sel: '.tab[data-t="report"]',
        t: "Read the scorecard",
        p: "Click the Scorecard tab. It scores the firm on six tests now, and gives the final verdict after Year 10.",
        on: "tab:report",
      },
      {
        id: "done",
        sel: "#nextDay",
        t: "You're running the firm",
        p: "Keep clicking Next day, or use Autoplay to run faster. How to play has the full guide whenever you need it.",
        passive: !0,
      },
    ],
    Vn = () => matchMedia("(pointer: coarse)").matches || innerWidth <= 640,
    Wa = new Set(["result", "account", "team", "inject", "report"]),
    Ga = (e) => {
      let t = e.closest(".view"),
        n = t && t.id.slice(2);
      n && n !== E && ((E = n), K());
    },
    Un = () => (Vn() ? H.filter((e) => !Wa.has(e.id)) : H),
    Yn = (e) =>
      Vn()
        ? e
            .replace(/ \(or press the space bar\)/g, "")
            .replace(/\bClick\b/g, "Tap")
            .replace(/\bclick\b/g, "tap")
        : e,
    B = -1,
    Dt = 0;
  function _n() {
    (x(), (B = 0), (Dt = 0), Re());
  }
  function Wn() {
    (document.querySelector(".coach-on")?.classList.remove("coach-on"),
      (c("coach").hidden = !0),
      (B = -1),
      l && Rn(!1),
      P.set("walked", !0));
  }
  function fe() {
    let e = Un(),
      t = e.indexOf(H[B]),
      n = e[t + 1];
    ((B = n ? H.indexOf(n) : H.length), (Dt = 0), Re());
  }
  function G(e) {
    let t = H[B];
    !t || t.on !== e || (++Dt >= (t.count || 1) && fe());
  }
  function Qa() {
    let e = H[B];
    e?.done && e.done() && fe();
  }
  function Re() {
    for (let o of document.querySelectorAll(".coach-on"))
      o.classList.remove("coach-on");
    let e = H[B];
    if (!e) return Wn();
    if (e.done && e.done()) return fe();
    if (
      (Rn(B < H.findIndex((o) => o.id === "situation")), !c("scrim").hidden)
    ) {
      c("coach").hidden = !0;
      return;
    }
    let t = document.querySelector(
      typeof e.sel == "function" ? e.sel() : e.sel,
    );
    if (!t) return fe();
    (Ga(t),
      t.classList.add("coach-on"),
      e.also && document.querySelector(e.also)?.classList.add("coach-on"),
      t.scrollIntoView({
        block: innerWidth <= 560 ? "start" : "center",
        behavior: "instant",
      }));
    let n = Un(),
      a = n.indexOf(e);
    ((c("coachBar").innerHTML = n
      .map((o, s) => `<i class="${s <= a ? "on" : ""}"></i>`)
      .join("")),
      (c("coachN").textContent =
        `Getting started \xB7 ${a + 1} of ${n.length}`),
      (c("coachT").textContent = e.t),
      (c("coachP").textContent = Yn(e.p)),
      (c("coachWait").hidden = !!e.passive),
      (c("coachNext").hidden = !1),
      (c("coachNext").textContent =
        a === n.length - 1
          ? "Start playing"
          : e.passive
            ? "Next"
            : "Skip step"),
      (c("coachNext").className = `btn ${e.passive ? "primary" : "ghost"}`),
      (c("coachSkip").textContent = "End walkthrough"));
    let i = c("coach");
    ((i.hidden = !1),
      requestAnimationFrame(() => {
        let o = t.getBoundingClientRect(),
          s = i.offsetWidth,
          r = i.offsetHeight,
          u = o.bottom + 12 + r < innerHeight;
        ((i.style.top = `${Math.max(12, u ? o.bottom + 12 : o.top - r - 12)}px`),
          (i.style.left = `${Math.min(innerWidth - s - 16, Math.max(16, o.left))}px`));
        requestAnimationFrame(() => {
          let a = t.getBoundingClientRect(),
            b = i.getBoundingClientRect();
          if (
            b.left < a.right &&
            b.right > a.left &&
            b.top < a.bottom &&
            b.bottom > a.top
          ) {
            let d = a.bottom + 12 + b.height <= innerHeight;
            i.style.top = `${d ? a.bottom + 12 : Math.max(12, a.top - b.height - 12)}px`;
          }
        });
      }),
      e.passive && c("coachNext").focus());
  }
  c("coachNext").addEventListener("click", fe);
  c("coachSkip").addEventListener("click", Wn);
  var Xa = {
      place: "placed with the firm",
      media: "account documents checked",
      mediaCure: "missing documents requested from the client",
      letterReview: "validation letter reviewed and mailed",
      creditReport: "reported to the credit bureaus",
      contact: "call or contact attempt",
      validationEnd: "validation period ended",
      suitGate: "reviewed for suit",
      service: "suit served",
      answerWindow: "answer deadline checked",
      defaultMotion: "default motion filed",
      judgment: "judgment entered",
      enforce: "judgment moved to enforcement",
      garnishMonth: "garnishment payment posted",
      satisfaction: "satisfaction filed",
      verificationSent: "dispute verification mailed",
      acdvResponse: "credit dispute (ACDV) answered",
      fraudDecision: "ID-theft claim closed",
      probateClaim: "probate claim handled",
      event: "consumer situation handled",
    },
    Fn = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ],
    yt = (e, t) => {
      let n = Math.imul(((e + 1) * 2654435761) ^ t, 2246822519) >>> 0;
      return ((n ^= n >>> 13), (Math.imul(n, 3266489917) >>> 0) / 4294967296);
    };
  function En(e, t) {
    let n = l.date(e).getUTCDay();
    return n === 0 || n === 6 || !l.accts()[t] || yt(e, 7) < 0.18
      ? 0
      : Math.round(((l.accts()[t] / 261) * (0.25 + 1.9 * yt(e, 11))) / 0.984);
  }
  function ze(e = !1) {
    let t = l.today,
      n = l.date(t.day),
      a = l.yearOf(t.day),
      i = n.getUTCDay(),
      o = i === 0 || i === 6,
      s = a >= 1,
      r = [];
    if (
      (t.pilot &&
        r.push(
          `${t.pilot} step${t.pilot === 1 ? "" : "s"} on the 100 pilot files (the tabletop test)`,
        ),
      s &&
        !o &&
        l.isRush(t.day) &&
        r.push(
          "Month-end rush: dispute and ID-theft letters have to go out before the month closes, so Disputes, Media and the Mail Room carry extra work",
        ),
      s && !o)
    ) {
      let S = En(t.day, a);
      r.push(
        S
          ? `Clients placed ${S.toLocaleString()} new accounts`
          : "No new placements came in today",
      );
      let C = t.day - 1;
      for (; [0, 6].includes(l.date(C).getUTCDay()); ) C--;
      let F = l.yearOf(C) >= 1 ? En(C, l.yearOf(C)) : 0;
      (F &&
        r.push(
          `${F.toLocaleString()} validation letters mailed on the last business day's placements`,
        ),
        l.fin.rev[a] &&
          r.push(
            `Money in: about ${O((l.fin.rev[a] / 261) * (0.7 + 0.6 * yt(t.day, 3)))}`,
          ));
    }
    let u = new Set(),
      d = t.worked.filter(([S]) => !u.has(S) && u.add(S)).slice(0, 3);
    for (let [S, C] of d) r.push(`Test account ${S}: ${Xa[C] || C}`);
    t.worked.length > d.length &&
      r.push(`and ${t.worked.length - d.length} more steps on test accounts`);
    let m = l.feed.filter(
        (S) =>
          S.day === t.day &&
          !["event", "decision", "manager"].includes(S.kind) &&
          !/^Month-end rush:/.test(S.text),
      ),
      p = m.filter((S) => S.kind === "violation" || S.kind === "penalty");
    for (let S of m.slice(-4)) r.push(`${Gn[S.kind] || S.kind}: ${S.text}`);
    for (let S of l.feed
      .filter(
        (C) => C.day === t.day && ["decision", "manager"].includes(C.kind),
      )
      .slice(-2))
      r.push(S.text.replace(/^Manager moment: /, "Situation: "));
    let g;
    l.done
      ? (g =
          "The ten years are over. Your verdict is in the Go / no-go report.")
      : s
        ? o
          ? (g = `${Fn[i]}. The office is closed; mail and voicemails wait for Monday.`)
          : Ue && i === 1
            ? (g =
                "The weekend passed; mail and voicemails waited for Monday. Click Next day to keep going.")
            : Ve
              ? (g = `${Ve} Click Next day to keep going.`)
              : (g =
                  l.pace >= 1.6
                    ? "The phones are busy this week."
                    : l.pace <= 0.6
                      ? "A slow week so far."
                      : "Click Next day to keep going.")
        : (g =
            "Formation year: licensing, hiring and the 100-file tabletop pilot. No clients yet. Click Skip to opening day when you are ready; a decision or two may come up on the way.");
    let b = c("today");
    (b.classList.toggle("alert", p.length > 0),
      b.classList.remove("flash"),
      (b.innerHTML = `<div class="h"><b>Today at the firm</b><span>${Fn[i]}, ${y(Ye(n))} \xB7 Year ${a}</span></div>${r.length ? `<ul>${r.map((S) => `<li>${Ot(y(S))}</li>`).join("")}</ul>` : ""}<div class="hint">${y(Yn(g))}</div>`),
      e && (b.offsetWidth, b.classList.add("flash")));
  }
  c("today").addEventListener("click", (e) => {
    let t = e.target.closest("[data-case]");
    t &&
      ((ae = t.dataset.case),
      (E = "cases"),
      K(),
      c("tabs").scrollIntoView({ behavior: "smooth" }),
      G("openCase"));
  });
  function Ze() {
    (za(), Za(), Qn(), Xn(), ti(), (E === "cases" || E === "report") && K());
  }
  function za() {
    let e = vt(),
      t = l.yearOf(oe());
    ((c("clockDate").textContent = Ye(e)),
      (c("clockPhase").textContent =
        `Year ${t} \xB7 Day ${oe() + 1} \xB7 ${D.phaseNames[l.phaseNow()].split(" - ")[0]}`));
    let n = t < 1;
    ((c("skipLabel").textContent = n
      ? "Skip to opening day"
      : "Skip to next situation"),
      (c("skipSub").textContent = n
        ? "jump past formation to your first client"
        : "fast-forward until something needs you"),
      (c("nextDay").disabled = c("skipBtn").disabled = l.done),
      (c("nextDay").hidden = n && !l.done),
      c("skipBtn").classList.toggle("big", n && !l.done),
      document.querySelector(".go")?.classList.toggle("y0", n && !l.done),
      (c("clockSub").textContent =
        D.phaseNames[l.phaseNow()].split(" - ")[1] || "Simulated date"),
      (c("prog").style.width = `${(100 * l.day) / l.endDay}%`),
      (c("play").textContent = l.done ? "Done" : te ? "Pause" : "Play"));
  }
  function Za() {
    let e = l.monthly[l.monthly.length - 1] || { fte: 0, risk: 0, util: {} },
      t = l.cumNet || 0,
      n = l.yearOf(),
      i = Object.entries(l.util || {})
        .filter(([u, d]) => isFinite(d) && (l.groupFte[n][u] || 0) > 0)
        .sort((u, d) => d[1] - u[1])[0],
      o =
        e.risk >= 50
          ? "var(--crit)"
          : e.risk >= 20
            ? "var(--amber)"
            : "var(--ledger)",
      s = [
        {
          l: "Cash on hand",
          v: O(l.cash),
          s:
            l.creditDrawn > 0
              ? `Credit used ${O(l.creditDrawn)} of ${O(l.s.creditLine)}`
              : `Credit line ${O(l.s.creditLine)} unused`,
          cls: l.creditDrawn > l.s.creditLine ? "neg" : "",
        },
        {
          l: "Operating result to date",
          v: O(t),
          s:
            l.fin.paybackYear != null
              ? `Plan pays back in Year ${l.fin.paybackYear}`
              : "Plan: no payback by Year 10",
          cls: t < 0 ? "neg" : "pos",
        },
        {
          l: "Staff",
          v: `${e.fte || $(l.groupFte[n])} FTE`,
          s: `${l.staff.filter((u) => u.status === "active" && u.fte > 0).length} people \xB7 ${gt(l.s)}`,
        },
        {
          l: "New accounts this year",
          v: l.accts()[n].toLocaleString(),
          s: `${l.clients()[n]} client${l.clients()[n] === 1 ? "" : "s"} \xB7 ${D.finance.states[n]}`,
        },
        {
          l: "Compliance risk",
          v: `${e.risk}/100`,
          s: "Rule breaks in the last 90 days",
          meter: e.risk,
          mc: o,
        },
        {
          l: "Rule breaks",
          v: l.violations.length,
          s:
            l.pen && l.pen.suitCost + l.pen.fineCost > 0
              ? `Lawsuits and fines so far: ${O(l.pen.suitCost + l.pen.fineCost)}`
              : `${l.violations.filter((u) => u.source === "pilot record").length} from the pilot sheet itself`,
          cls: l.violations.length ? "neg" : "",
        },
        {
          l: "Blind spots hit",
          v: l.gaps.length,
          s: i
            ? `Busiest: ${D.groups[i[0]].label} ${Math.round(i[1] * 100)}%`
            : "No placements yet",
          cls: l.gaps.length ? "neg" : "",
        },
      ],
      r = (u) =>
        u
          .map(
            (d) =>
              `<div class="g ${d.cls || ""}"><div class="lbl">${d.l}</div><div class="v">${y(d.v)}</div><div class="sub">${y(d.s)}</div>${d.meter != null ? `<div class="meter"><i style="width:${d.meter}%;background:${d.mc}"></i></div>` : ""}</div>`,
          )
          .join("");
    ((c("gauges").innerHTML = r([s[0], s[1], s[5], s[4]])),
      (c("moneyStats").innerHTML = r([s[3]])),
      (c("teamStats").innerHTML = r([s[2], s[6]])));
  }
  var Gn = {
    penalty: "Penalty",
    violation: "Rule broken",
    gap: "Blind spot",
    decision: "Decision",
    manager: "Manager",
    staff: "Staff",
    hire: "Hire",
    milestone: "Milestone",
    event: "Case",
    info: "Note",
  };
  function Qn() {
    let e = (n) =>
        Ee === "all" ||
        n.kind === Ee ||
        (Ee === "decision" && n.kind === "manager") ||
        (Ee === "staff" && n.kind === "hire"),
      t = l.feed.filter(e).slice(-250).reverse();
    c("feed").innerHTML = t.length
      ? t
          .map(
            (n) =>
              `<div class="entry ${n.kind}"><div class="when">${n.date}</div><div><span class="k">${Gn[n.kind] || n.kind}</span>${Ot(y(n.text))}</div></div>`,
          )
          .join("")
      : '<div class="empty">Nothing here yet. Click Next day to move the clock.</div>';
  }
  var Ot = (e) => e.replace(/\b([PG]\d{3,4})\b/g, '<a data-case="$1">$1</a>');
  c("feed").addEventListener("click", (e) => {
    let t = e.target.closest("[data-case]");
    t &&
      ((ae = t.dataset.case),
      (E = "cases"),
      K(),
      c("tabs").scrollIntoView({ behavior: "smooth" }),
      G("openCase"));
  });
  function ei(e) {
    return e > 1 ? "var(--crit)" : e > 0.85 ? "var(--amber)" : "var(--lake)";
  }
  function Xn() {
    let e = l.yearOf(),
      t = l.util || {},
      n = Object.keys(D.groups)
        .map((a) => {
          let i = l.staff.filter(
              (s) => s.group === a && s.fte > 0 && s.status !== "gone",
            ),
            o = i.reduce((s, r) => s + r.fte, 0);
          return {
            g: a,
            label: D.groups[a].label,
            fte: o,
            people: i,
            u: t[a] ?? 0,
          };
        })
        .filter((a) => a.fte > 0 || (a.u > 0 && isFinite(a.u)));
    c("team").innerHTML = n.length
      ? n
          .map((a) => {
            let i = isFinite(a.u) ? a.u : 2,
              o = He.has(a.g);
            return (
              `<div class="grp" data-g="${a.g}" role="button" tabindex="0" aria-expanded="${o}"><div class="n">${y(a.label)}</div><div class="f">${a.fte.toFixed(2)}</div><div class="bar" title="${Math.round(i * 100)}% of capacity"><i style="width:${Math.min(100, (i * 100) / 1.5)}%;background:${ei(i)}"></i><b style="left:${85 / 1.5}%"></b></div></div>` +
              (o
                ? `<div class="people">${a.people.map((s) => `<div class="person"><span>${y(s.name)}${s.out > 0 ? " \xB7 out sick" : ""}</span><span class="st">${s.fte.toFixed(2)}</span><span class="bar" title="stress ${Math.round(s.stress)}/100"><i style="width:${s.stress}%;background:${s.stress > 70 ? "var(--crit)" : s.stress > 45 ? "var(--amber)" : "var(--ledger)"}"></i></span></div>`).join("") || '<div class="person">Work rolls up to the team lead</div>'}</div>`
                : "")
            );
          })
          .join("")
      : '<div class="empty">No staff yet.</div>';
  }
  c("team").addEventListener("click", (e) => {
    let t = e.target.closest(".grp");
    t &&
      (He.has(t.dataset.g) ? He.delete(t.dataset.g) : He.add(t.dataset.g),
      Xn(),
      G("team"));
  });
  c("team").addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      let t = e.target.closest(".grp");
      t && (e.preventDefault(), t.click());
    }
  });
  function ti() {
    let s = l.years * 12,
      r = [],
      u = 0;
    for (let k of l.monthly) ((u += k.revenue - k.cost), r.push(u));
    let d = [];
    u = 0;
    for (let k = 0; k < s; k++) {
      let h = Math.floor(k / 12);
      ((u += xa.oi[h] / 12), d.push(u));
    }
    let m = zn(l),
      p = [];
    u = 0;
    for (let k = 0; k < s; k++) {
      let h = Math.floor(k / 12);
      ((u += m.years[h].profit / 12), p.push(u));
    }
    let g = [...r, ...d, ...p, 0],
      b = Math.min(...g),
      S = Math.max(...g),
      C = S - b || 1,
      F = (k) => 52 + (k / (s - 1)) * 538,
      L = (k) => 10 + (1 - (k - b) / C) * 138,
      M = (k) =>
        k
          .map(
            (h, T) => `${T ? "L" : "M"}${F(T).toFixed(1)},${L(h).toFixed(1)}`,
          )
          .join(""),
      v = ai(b, S, 4),
      I = [0, 2, 4, 6, 8, 10]
        .map(
          (k) =>
            `<text x="${F(Math.min(s - 1, k * 12))}" y="164" text-anchor="middle" font-size="10" fill="var(--muted)" font-family="var(--mono)">Y${k}</text>`,
        )
        .join(""),
      R = r.length
        ? `<circle cx="${F(r.length - 1)}" cy="${L(r[r.length - 1])}" r="3.5" fill="var(--cardinal)"/>`
        : "";
    ((c("chart").innerHTML =
      `<svg viewBox="0 0 600 170" role="img" aria-label="Cumulative operating result by month">
    ${v.map((k) => `<line x1="52" x2="590" y1="${L(k)}" y2="${L(k)}" stroke="var(--soft)"/><text x="46" y="${L(k) + 3}" text-anchor="end" font-size="10" fill="var(--muted)" font-family="var(--mono)">${O(k)}</text>`).join("")}
    <line x1="52" x2="590" y1="${L(0)}" y2="${L(0)}" stroke="var(--line)" stroke-width="1.5"/>
    <path d="${M(d)}" fill="none" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="4 3"/>
    <path d="${M(p)}" fill="none" stroke="var(--ledger)" stroke-width="1.8" stroke-dasharray="1.5 3" stroke-linecap="round"/>
    ${r.length > 1 ? `<path d="${M(r)}" fill="none" stroke="var(--cardinal)" stroke-width="2.2"/>` : ""}${R}${I}</svg>`),
      ni(r, p));
  }
  var ht = null;
  function zn(e) {
    return (ht?.w !== e && (ht = { w: e, r: je(e.pack) }), ht.r);
  }
  function ni(e, t) {
    let n = c("race");
    if (!n) return;
    let a = zn(l),
      i = l.monthly.length,
      o = l.yearOf(),
      s = e[i - 1] || 0,
      r = t[Math.max(0, i - 1)] || 0,
      u = l.monthly.filter((b) => b.year === o),
      d = u.reduce((b, S) => b + S.revenue, 0),
      m = u.reduce((b, S) => b + S.cost, 0),
      p = d ? (d - m) / d : null,
      g = s >= r;
    n.innerHTML = `<div class="ph"><h2>The race: you vs. a typical firm</h2><span class="lbl">${y(a.name)}</span></div>
  <div class="race"><p class="note">A typical ${y(D.state.name)} collections firm that is already up and running, working the same planned accounts at the same fees with a human staff. It keeps about ${Math.round(a.margin * 100)} cents of every fee dollar [guess, Verify]. It has no startup costs, so judge the race mostly on Year 10, once your firm is grown up too.</p>
  <div class="racegrid"><div><div class="lbl">Profit so far</div><div class="v ${g ? "pos" : "neg"}">${O(s)}</div><div class="sub">you</div></div><div><div class="lbl">Profit so far</div><div class="v">${O(r)}</div><div class="sub">typical firm</div></div><div><div class="lbl">Margin this year</div><div class="v ${p != null && p >= a.margin ? "pos" : "neg"}">${p == null ? "n/a" : `${Math.round(p * 100)}%`}</div><div class="sub">you \xB7 typical ${Math.round(a.margin * 100)}%</div></div><div><div class="lbl">Accounts per staff member</div><div class="v">${l.accts()[o] && l.fin.fte[o] ? Math.round(l.accts()[o] / l.fin.fte[o]).toLocaleString() : "n/a"}</div><div class="sub">you \xB7 typical ${a.acctsPerFte.toLocaleString()}</div></div></div></div>`;
  }
  function ai(e, t, n) {
    let a = (t - e) / n,
      i = Math.pow(10, Math.floor(Math.log10(Math.abs(a) || 1))),
      o = [1, 2, 2.5, 5, 10].map((r) => r * i).find((r) => r >= a) || a,
      s = [];
    for (let r = Math.ceil(e / o) * o; r <= t + 1e-6; r += o) s.push(r);
    return s;
  }
  document.getElementById("tabs").addEventListener("click", (e) => {
    let t = e.target.closest(".tab");
    t &&
      ((E = t.dataset.t),
      P.set("tab", E),
      K(),
      G(`tab:${E}`),
      innerWidth <= 640 &&
        document.querySelector(".desk").scrollIntoView({ block: "start" }));
  });
  var ii = [
    ["settings", "New run settings"],
    ["assumptions", "Assumptions"],
    ["about", "How it works"],
  ];
  function K() {
    for (let t of document.querySelectorAll(".tab"))
      t.setAttribute("aria-selected", String(t.dataset.t === E));
    ((c("v-desk").hidden = E !== "desk"),
      (c("v-money").hidden = E !== "money"),
      (c("v-team").hidden = E !== "team"));
    let e = c("tabbody");
    ((e.hidden = !["cases", "report", "setup"].includes(E)),
      E === "report" && (e.innerHTML = si()),
      E === "cases" && (e.innerHTML = li()),
      E === "team" && (c("staffBody").innerHTML = ci()),
      E === "setup" &&
        (e.innerHTML =
          `<div class="seg sub" role="group" aria-label="Setup sections">${ii.map(([t, n]) => `<button type="button" data-sub="${t}" aria-pressed="${t === Le}">${n}</button>`).join("")}</div>` +
          (Le === "assumptions" ? ui() : Le === "about" ? mi() : di())));
  }
  c("tabbody").addEventListener("click", (e) => {
    let t = e.target.closest("[data-sub]");
    t && ((Le = t.dataset.sub), P.set("tab", E), K());
  });
  var Ie = null,
    Ln = (e, t) =>
      t === "pct"
        ? `${(e * 100).toFixed(1)}%`
        : t === "usd"
          ? `$${e.toFixed(2)}`
          : Math.round(e).toLocaleString();
  function oi(e) {
    let t = e.race;
    return t
      ? `<h3>The race: did you beat a typical firm?</h3><p class="note"><b>${y(t.verdict)}</b> (${t.wins} of ${t.of} measures). ${y(t.rival.name)} is a typical, already-established human-run Minnesota firm working the same planned accounts at the same fees. Its numbers are guesses you can change under Setup, Assumptions [Verify]. Over the ten years it made ${O(t.themCum)} and you made ${O(t.youCum)}, but it had no startup costs, so Year 10 is the fair comparison.</p>
  <div class="tw"><table><thead><tr><th>Measure</th><th class="num">You</th><th class="num">Typical firm</th><th>Winner</th></tr></thead><tbody>${t.rows.map((n) => `<tr><td>${y(n.label)}</td><td class="num">${Ln(n.you, n.fmt)}</td><td class="num">${Ln(n.them, n.fmt)}</td><td><span class="pill ${n.win ? "pass" : "fail"}">${n.win ? "You" : "Them"}</span></td></tr>`).join("")}</tbody></table></div>`
      : "";
  }
  function ri(e) {
    let t = e.penalties;
    return t
      ? t.on
        ? `<h3>What rule breaks cost</h3><p class="note">Each test account stands for hundreds of real ones, so one rule break on a test account means the same mistake on part of the real book, and some of those consumers sue. Amounts are guesses you can change under Setup, Assumptions [Verify].</p>
  <div class="tw"><table><tbody>
  <tr><td>Consumer lawsuits settled</td><td class="num">${t.suits.toLocaleString()}</td><td class="num">${O(t.suitCost)}</td></tr>
  <tr><td>State inquiries and fines</td><td class="num">${t.fines}</td><td class="num">${O(t.fineCost)}</td></tr>
  <tr><td>Failed client audits</td><td class="num">${t.audits}</td><td class="num">${t.lostShare > 0 ? `${Math.round(t.lostShare * 100)}% of placements lost` : "none lost"}</td></tr>
  <tr><td><b>Total paid</b></td><td></td><td class="num"><b>${O(t.total)}</b></td></tr>
  ${t.pending ? `<tr><td>Lawsuits still open after Year 10 (not counted above)</td><td class="num">${t.pendingSuits}</td><td class="num">${O(t.pending)}</td></tr>` : ""}
  </tbody></table></div>`
        : '<h3>What rule breaks cost</h3><p class="note">Penalties are off for this run (Setup), so rule breaks cost nothing here.</p>'
      : "";
  }
  function si() {
    let e = ne || Ie;
    if (!e)
      return '<p class="note">Building the forecast report for the plan as written\u2026</p>';
    let t = e.verdict === "GO" ? "go" : e.verdict === "NO-GO" ? "nogo" : "cond",
      n = e.finance;
    return `<div class="verdict"><div class="vstamp ${t}">${e.verdict}</div><div><div class="lbl">${ne ? "Result of this run" : "Forecast: the v4.1 plan exactly as written, no decisions taken"}</div><div style="font-size:15px;font-weight:500">${y(e.verdictWhy)}</div><div class="note">${e.counts.cases.toLocaleString()} test cases (${e.counts.pilot} pilot files + ${e.counts.generated.toLocaleString()} generated) run through every rule. Payback ${n.paybackYear != null ? `in Year ${n.paybackYear}` : "never by Year 10"}; low point ${O(n.lowPoint)}; Year 10 margin ${Math.round(n.y10Margin * 100)}%.</div>${e.ownership ? `<div class="note">Owner: ${y(e.ownership.owner)} \xB7 You: ${y(e.ownership.you)}. ${y(e.ownership.note)}</div>` : ""}</div></div>
  <ul class="crit">${e.criteria.map((a) => `<li><span class="pill ${a.pass ? "pass" : "fail"}">${a.pass ? "PASS" : "FAIL"}</span><span><b>${y(a.label)}</b><br><span class="note">${y(a.detail)}</span></span></li>`).join("")}</ul>
  ${oi(e)}${ri(e)}
  ${e.structures?.length ? `<h3>Law firm, agency, people or AI agents</h3><p class="note">Same placements, fees and costs under each structure. AI agents take over routine drafting, scrubbing and portal work; attorney review, compliance ownership and most phone calls stay human. The agency forwards suits to outside counsel, which keeps ${Math.round(D.agency.counselShareOfFee * 100)}% of the fee on litigated collections. These rows use the money model only, before lawsuits and fines. Balance used here: ${O(e.finance ? l.pack.finance.avgBalance : 0)} (change it under Setup, Assumptions).</p><div class="tw"><table><thead><tr><th>Structure</th><th class="num">FTE Y1</th><th class="num">FTE Y10</th><th class="num">Year 10 cumulative</th><th class="num">Low point</th><th class="num">Payback</th><th class="num">Fee rise alone that pays back</th><th class="num">Extra accounts alone</th><th class="num">Avg balance that pays back</th></tr></thead><tbody>${e.structures.map((a) => `<tr><td>${y(a.label)}</td><td class="num">${a.fteY1}</td><td class="num">${a.fteY10}</td><td class="num">${O(a.y10Cum)}</td><td class="num">${O(a.lowPoint)}</td><td class="num">${a.paybackYear != null ? `Y${a.paybackYear}` : "none"}</td><td class="num">${a.feeOnly != null ? `+${a.feeOnly} points` : "none up to +15"}</td><td class="num">${a.extraOnly != null ? `+${a.extraOnly.toLocaleString()} a year` : a.id === "law-v41" ? "n/a" : "none up to +100k"}</td><td class="num">${a.balanceNeeded ? O(a.balanceNeeded) : "over $15k"}</td></tr>`).join("")}</tbody></table></div>` : ""}
  ${e.pathsToGo?.length ? `<h3>Smallest changes that make the money work</h3><p class="note">Each row is the smallest fee change that pays back by Year ${e.settings.paybackTargetYear} within ${O(e.finance.funding)} of funding, for a given amount of extra volume. Staffing is sized to the work so every deadline is met. Lawsuits and fines are not included here.</p><div class="tw"><table><thead><tr><th>Staffing</th><th class="num">Extra accounts a year</th><th class="num">Fee points added</th><th class="num">Payback</th><th class="num">Low point</th><th class="num">Year 10 cumulative</th></tr></thead><tbody>${e.pathsToGo.map((a) => `<tr><td>${a.staffing}</td><td class="num">${a.extraAccounts.toLocaleString()}</td><td class="num">+${a.feePoints}</td><td class="num">Y${a.paybackYear}</td><td class="num">${O(a.lowPoint)}</td><td class="num">${O(a.y10Cum)}</td></tr>`).join("")}</tbody></table></div>` : `<h3>Smallest changes that make the money work</h3><p class="note">No combination of up to 50,000 extra accounts a year and 8 fee points pays back by Year ${e.settings.paybackTargetYear} within ${O(e.finance.funding)} of funding.</p>`}
  <h3>Rule breaks (${e.ruleBreaks.reduce((a, i) => a + i.count, 0)})</h3>
  <div class="tw"><table><thead><tr><th>Severity</th><th>Rule</th><th class="num">Count</th><th>Where from</th><th>Fix</th></tr></thead><tbody>${
    e.ruleBreaks
      .map(
        (a) =>
          `<tr><td><span class="sev ${a.severity}">${a.severity}</span></td><td><b>${y(a.ruleId)}</b> ${y(a.title)}<br><span class="note">${y(a.cite)} \xB7 e.g. ${Ot(a.cases.slice(0, 4).join(", "))}</span></td><td class="num">${a.count}</td><td>${Object.entries(
            a.sources,
          )
            .map(([i, o]) => `${y(i)} ${o}`)
            .join("<br>")}</td><td>${y(a.fix)}</td></tr>`,
      )
      .join("") || '<tr><td colspan="5">None yet.</td></tr>'
  }</tbody></table></div>
  <h3>Blind spots: situations v4.1 has no procedure for</h3>
  <div class="tw"><table><thead><tr><th>Situation</th><th class="num">Times hit</th><th>Fix</th></tr></thead><tbody>${e.blindSpots.map((a) => `<tr><td><b>${y(a.label)}</b>${a.note ? `<br><span class="note">${y(a.note)}</span>` : ""}</td><td class="num">${a.count}</td><td>${y(a.fix)}</td></tr>`).join("")}</tbody></table></div>
  <h3>Pilot sheet data problems (${e.dataChecks.length})</h3>
  <div class="tw"><table><thead><tr><th class="num">File</th><th>Severity</th><th>Problem</th><th>Fix</th></tr></thead><tbody>${e.dataChecks.map((a) => `<tr><td class="num">${a.file}</td><td><span class="sev ${a.severity}">${a.severity}</span></td><td>${y(a.what)}</td><td>${y(a.fix)}</td></tr>`).join("")}</tbody></table></div>
  <h3>Risk register: is every row really tested?</h3>
  <p class="note">The v4.1 Blind Spot Matrix lists 29 risks with "0 gaps". Here a row counts as tested only when a rule for it actually ran against a case action in this run.</p>
  <div class="tw"><table><thead><tr><th>Risk</th><th>Status</th><th>Rule checks run</th></tr></thead><tbody>${e.riskRows.map((a) => `<tr><td>${y(a.risk)}</td><td><span class="sev ${a.status === "Tested" ? "Low" : a.status.startsWith("Rule") ? "Medium" : "High"}">${y(a.status)}</span></td><td class="mono">${y(a.exercised.join(", ") || "-")}</td></tr>`).join("")}</tbody></table></div>
  ${e.backupGaps.length ? `<h3>No backup on staff in Year 1</h3><ul>${e.backupGaps.map((a) => `<li><b>${y(a.fn)}</b>: ${y(a.primary)}. Named backups (${y(a.backups.join(", "))}) are not hired until later phases.</li>`).join("")}</ul>` : ""}
  <h3>Money, year by year</h3>
  <div class="tw"><table><thead><tr><th>Year</th><th class="num">Accounts</th><th class="num">FTE</th><th class="num">Revenue</th><th class="num">Cost</th><th class="num">Operating income</th><th class="num">Cumulative</th></tr></thead><tbody>${n.rev.map((a, i) => `<tr><td>Y${i}</td><td class="num">${n.accts[i].toLocaleString()}</td><td class="num">${n.fte[i]}</td><td class="num">${O(n.rev[i])}</td><td class="num">${O(n.opex[i])}</td><td class="num">${O(n.oi[i])}</td><td class="num">${O(n.cum[i])}</td></tr>`).join("")}</tbody></table></div>
  ${e.decisions.length ? `<h3>Your decisions</h3><ul>${e.decisions.map((a) => `<li>${a.date}: ${y(a.title)}: <b>${y(a.choice)}</b>${a.recommended ? "" : " (not the recommended option)"}</li>`).join("")}</ul>` : ""}`;
  }
  function li() {
    let e = l.cases.filter(
        (o) => o.source === "pilot" || o.placementDay <= l.day,
      ),
      t = (o) =>
        l.violations.some((s) => s.caseId === o.id)
          ? "rule"
          : l.gaps.some((s) => s.caseId === o.id)
            ? "gap"
            : "",
      n = e
        .slice()
        .sort((o, s) => (t(s) ? 1 : 0) - (t(o) ? 1 : 0))
        .slice(0, 400),
      a = l.cases.find((o) => o.id === ae),
      i = a
        ? `<dl class="kv"><dt>Case</dt><dd>${a.id} \xB7 ${a.source === "pilot" ? `pilot file ${a.n} (${y(a.scenario)})` : "generated"}</dd><dt>Client</dt><dd>${y(a.client)} \xB7 ${y(a.clientType)}</dd><dt>Consumer</dt><dd>${y(a.consumer)}${a.outOfState ? ` \xB7 out of state${a.oosState ? ` (${a.oosState})` : ""}` : ""}</dd><dt>Balance</dt><dd class="mono">$${a.balance.toLocaleString(void 0, { minimumFractionDigits: 2 })}</dd><dt>Stage</dt><dd>${y(a.stage)}${a.closed ? " \xB7 closed" : ""}</dd><dt>Holds</dt><dd>${[...a.holds].join(", ") || "none"}</dd><dt>SOL</dt><dd class="mono">${a.solDate ? a.solDate.toISOString().slice(0, 10) : "n/a"}</dd><dt>Media</dt><dd>${y(a.media)}</dd></dl><div class="lbl">Case log</div>${a.log.map((o) => `<div class="logl"><span class="mono">${o.date}</span><span>${y(o.text)}</span></div>`).join("") || '<p class="note">Nothing has happened on this case yet.</p>'}`
        : '<p class="note">Pick a case to see its full history and every rule check it hit.</p>';
    return `<div class="cases"><div><div class="lbl" style="margin-bottom:6px">${e.length.toLocaleString()} cases placed so far \xB7 flagged first</div><div class="clist">${n
      .map((o) => {
        let s = t(o);
        return `<div class="crow" data-case="${o.id}" aria-selected="${o.id === ae}"><span class="mono">${o.id}</span><span>${y(o.source === "pilot" ? o.scenario.replace(/_/g, " ") : `${o.clientType}, $${Math.round(o.balance).toLocaleString()}`)}</span><span class="sev ${s === "rule" ? "Critical" : s === "gap" ? "High" : "Low"}">${s === "rule" ? "rule break" : s === "gap" ? "blind spot" : o.closed ? "closed" : "open"}</span></div>`;
      })
      .join("")}</div></div><div class="cdetail">${i}</div></div>`;
  }
  c("tabbody").addEventListener("click", (e) => {
    let t = e.target.closest("[data-case]");
    t &&
      E !== "setup" &&
      ((ae = t.dataset.case), E !== "cases" && (E = "cases"), K());
  });
  function ci() {
    let e = l.accts(),
      t = l.clients(),
      n = Y(D, e, t, l.o),
      a = l.s.staffingMode === "lean" ? null : l.groupFte,
      i = [...Array(l.years).keys()],
      o = D.finance.fteV41;
    return `<p class="note">Leanest compliant staffing = the larger of the workload (hours of work / ${Math.round(D.capacity.productiveHoursPerFteYear * D.capacity.targetUtilization)} productive hours per FTE) and the minimum a rule forces, rounded up to a quarter FTE. Work times are FirmForge assumptions; where v4.1 states a ratio (Letter Review Attorney, Media, HR) the times come from it.</p>
  <div class="tw"><table><thead><tr><th>Year</th>${i.map((s) => `<th class="num">Y${s}</th>`).join("")}</tr></thead><tbody>
  <tr><td><b>v4.1 plan</b></td>${i.map((s) => `<td class="num">${o[s]}</td>`).join("")}</tr>
  <tr><td><b>Leanest compliant${l.o.agency || l.o.ai ? ` (${y(gt(l.s))})` : ""}</b></td>${i.map((s) => `<td class="num">${$(n[s])}</td>`).join("")}</tr>
  <tr><td>Difference</td>${i
    .map((s) => {
      let r = $(n[s]) - o[s];
      return `<td class="num" style="color:${r < 0 ? "var(--ledger)" : r > 0 ? "var(--crit)" : "inherit"}">${r > 0 ? "+" : ""}${Math.round(r * 100) / 100}</td>`;
    })
    .join("")}</tr>
  </tbody></table></div>
  <h3>By team (leanest compliant${l.o.agency || l.o.ai ? `, ${y(gt(l.s))}` : ""})</h3>
  <div class="tw"><table><thead><tr><th>Team</th>${i.map((s) => `<th class="num">Y${s}</th>`).join("")}<th>Rule that sets the minimum</th></tr></thead><tbody>${Object.keys(
    D.groups,
  )
    .map(
      (s) =>
        `<tr><td>${y(D.groups[s].label)}</td>${i.map((r) => `<td class="num">${n[r][s] || "-"}</td>`).join("")}<td class="note">${y(
          D.minimums
            .filter((r) => r.group === s)
            .map((r) => r.why)
            .join("; "),
        )}</td></tr>`,
    )
    .join("")}</tbody></table></div>`;
  }
  function di() {
    let e = A;
    return `<form id="sform" class="form" novalidate>
    <label for="s-staff">Staffing at launch<select id="s-staff"><option value="v41"${e.staffingMode === "v41" ? " selected" : ""}>v4.1 plan (15.75 FTE in Year 1)</option><option value="lean"${e.staffingMode === "lean" ? " selected" : ""}>Leanest compliant (sized to the work)</option><option value="ai"${e.staffingMode === "ai" ? " selected" : ""}>AI agents + small human team</option></select></label>
    <label for="s-state">State law<select id="s-state"><option value="MN"${e.state !== "WI" ? " selected" : ""}>Minnesota</option><option value="WI"${e.state === "WI" ? " selected" : ""}>Wisconsin (new)</option></select></label>
    <label for="s-struct">Firm structure<select id="s-struct"><option value="lawfirm"${e.structure !== "agency" ? " selected" : ""}>Law firm (a lawyer must own it)</option><option value="agency"${e.structure === "agency" ? " selected" : ""}>Licensed collection agency + outside counsel (non-lawyer owner)</option></select></label>
    <label for="s-firm">Firm or agency name (blank = Cardinal Lake)<input id="s-firm" type="text" maxlength="60" value="${y(e.firmName || "")}"></label>
    <label for="s-pname">Attorney partner (blank = fictional founder only)<input id="s-pname" type="text" maxlength="60" placeholder="e.g. Jane Q. Example" value="${y(e.partnerName || "")}"></label>
    <label for="s-pyear">Partner joins in<select id="s-pyear"><option value="">Not yet</option>${[...Array(11).keys()].map((t) => `<option value="${t}"${String(e.partnerJoinYear) === String(t) ? " selected" : ""}>Year ${t}</option>`).join("")}</select></label>
    <label for="s-prole">Partner's role<select id="s-prole"><option value="second"${e.partnerRole !== "owner" ? " selected" : ""}>Second attorney (backs up the Supervising Attorney)</option><option value="owner"${e.partnerRole === "owner" ? " selected" : ""}>Co-owner and second attorney</option></select></label>
    <label for="s-surp">Surprise situations per month (0 = off)<input id="s-surp" type="number" min="0" max="10" step="0.5" value="${e.surprises === !1 ? 0 : (e.surprisesPerMonth ?? 2)}"></label>
    <label for="s-cases">Generated test cases<input id="s-cases" type="number" min="100" max="5000" step="100" value="${e.generatedCases}"></label>
    <label for="s-seed">Random seed<input id="s-seed" type="number" value="${e.seed}"></label>
    <label for="s-fee">Fee change (points, every year)<input id="s-fee" type="number" step="0.5" value="${(e.feeDelta * 100).toFixed(1)}"></label>
    <label for="s-first">First-client volume multiplier (Y1-Y3)<input id="s-first" type="number" step="0.25" min="0.25" value="${e.firstClientMultiplier}"></label>
    <label for="s-cap">Founder capital ($)<input id="s-cap" type="number" step="250000" value="${e.founderCapital}"></label>
    <label for="s-line">Credit line ($)<input id="s-line" type="number" step="250000" value="${e.creditLine}"></label>
    <label for="s-target">Payback target (year)<input id="s-target" type="number" min="1" max="10" value="${e.paybackTargetYear}"></label>
    <label class="chk" for="s-cards"><input id="s-cards" type="checkbox"${e.cards !== !1 ? " checked" : ""}> Decision cards</label>
    <label class="chk" for="s-mgr"><input id="s-mgr" type="checkbox"${e.managerMoments ? " checked" : ""}> Manager moments</label>
    <label class="chk" for="s-fix"><input id="s-fix" type="checkbox"${e.applyFixes ? " checked" : ""}> Apply every proposed SOP fix</label>
    <label class="chk" for="s-int"><input id="s-int" type="checkbox"${e.financingCost ? " checked" : ""}> Charge interest on the credit line (8.5%)</label>
    <label class="chk" for="s-cost"><input id="s-cost" type="checkbox"${e.correctedCosts ? " checked" : ""}> Add costs v4.1 leaves out (insurance, defense reserve, processing)</label>
    <label class="chk" for="s-bad"><input id="s-bad" type="checkbox"${e.badLuck !== !1 ? " checked" : ""}> Bad-luck events (recession, losing a big client, a new law, a data breach)</label>
    <label class="chk" for="s-pen"><input id="s-pen" type="checkbox"${e.penalties !== !1 ? " checked" : ""}> Rule breaks cost money (consumer lawsuits, state fines, clients leaving)</label>
    <div style="display:flex;gap:8px;align-items:end"><button class="btn primary" type="submit">Start new run</button><button class="btn" type="button" id="s-reset">Reset to v4.1</button></div>
  </form><p class="note">A new run starts on day 1 with these settings. The current run is discarded.</p>`;
  }
  c("tabbody").addEventListener("submit", (e) => {
    e.preventDefault();
    let t = (n) => Number(c(n).value);
    ((A = {
      ...A,
      state: c("s-state").value,
      staffingMode: c("s-staff").value,
      structure: c("s-struct").value,
      generatedCases: t("s-cases"),
      seed: t("s-seed"),
      feeDelta: t("s-fee") / 100,
      firstClientMultiplier: t("s-first"),
      firmName: c("s-firm").value.trim(),
      partnerName: c("s-pname").value.trim(),
      partnerJoinYear: c("s-pyear").value,
      partnerRole: c("s-prole").value,
      founderCapital: t("s-cap"),
      creditLine: t("s-line"),
      paybackTargetYear: t("s-target"),
      cards: c("s-cards").checked,
      surprises: t("s-surp") > 0,
      surprisesPerMonth: t("s-surp"),
      managerMoments: c("s-mgr").checked,
      applyFixes: c("s-fix").checked,
      financingCost: c("s-int").checked,
      correctedCosts: c("s-cost").checked,
      penalties: c("s-pen").checked,
      badLuck: c("s-bad").checked,
    }),
      P.set("settings", A),
      (E = "desk"),
      We(),
      et());
  });
  c("tabbody").addEventListener("click", (e) => {
    e.target.id === "s-reset" &&
      ((A = { ...D.settingsDefault }), P.set("settings", {}), K());
  });
  var ee = (e) => e.unit === "%",
    Fe = (e, t) => (t == null ? "" : ee(e) ? +(t * 100).toFixed(2) : t);
  function ui() {
    let e = D.assumptions,
      t = A.overrides || {},
      n = (o) =>
        t[o.key] != null
          ? t[o.key]
          : A.calibration === "pilot" && o.adoptable && o.pilot
            ? o.pilot.value
            : o.plan,
      a = (o) =>
        o.pilot
          ? `${ee(o) ? `${(o.pilot.value * 100).toFixed(0)}% <span class="note">(95% range ${(o.pilot.ci[0] * 100).toFixed(0)}-${(o.pilot.ci[1] * 100).toFixed(0)}%)</span>` : `<b>${o.unit === "$" ? "$" : ""}${Number(o.pilot.value).toLocaleString()}</b>`}<br><span class="note">${y(o.pilot.text)}</span>`
          : '<span class="note">No pilot data</span>',
      i = {
        v41: "v4.1",
        "v4.1": "v4.1",
        pilot: "pilot",
        law: "law",
        guess: "guess",
      };
    return `<div class="atab">
  <p class="note" style="max-width:80ch">Every input the run uses. <b>Source</b> says where today's value comes from: v4.1 (stated in the master pack), law, or guess (no data yet). The pilot column shows what your 100 pilot files say. The pilot's pre-suit balances average <b>$${Math.round(e.pilot.balance.mean).toLocaleString()}</b>, against v4.1's $${D.finance.avgBalance.toLocaleString()}, and balance is the most sensitive input in the model. The pilot was built to include each exception on purpose, so its event rates overstate a real book and are shown, not used.</p>
  <form id="aform" novalidate>
  <div class="mine"><h3>Your numbers</h3><p class="note">You know these from the firms you worked at. Type yours over the plan's and click <b>Use these and start a new run</b>. Blank or unchanged means the plan's number. Your numbers are saved on this device, tagged "yours", and the typical firm in the race uses them too, so the comparison stays fair.</p>
  <div class="minegrid">${e.rows
    .filter((o) => o.mine)
    .map(
      (o) =>
        `<label>${y(o.label)}<span class="mrow">${o.unit === "$" ? "<i>$</i>" : ""}<input type="number" step="any" data-k="${o.key}" value="${Fe(o, n(o))}">${ee(o) ? "<i>%</i>" : ""}</span><span class="note">Plan: ${o.unit === "$" ? "$" : ""}${Number(Fe(o, o.plan)).toLocaleString()}${ee(o) ? "%" : ""}${t[o.key] != null ? ' \xB7 <span class="src yours">yours</span>' : ""}. ${y(o.note || "")}</span></label>`,
    )
    .join("")}</div></div>
  <label for="a-cal" style="display:flex;gap:8px;align-items:center;margin:6px 0 10px">Starting point<select id="a-cal"><option value="plan"${A.calibration !== "pilot" ? " selected" : ""}>v4.1 plan values</option><option value="pilot"${A.calibration === "pilot" ? " selected" : ""}>Pilot balances and client mix</option></select></label>
  <div class="tw"><table><thead><tr><th>Input</th><th class="num">In use</th><th>Plan value</th><th>Pilot files say</th></tr></thead><tbody>
  ${e.rows
    .filter((o) => !o.mine)
    .map(
      (
        o,
      ) => `<tr><td>${y(o.label)}${o.note ? `<br><span class="note">${y(o.note)}</span>` : ""}</td>
    <td class="num">${o.fixed ? Fe(o, o.plan) : `<input type="number" step="any" data-k="${o.key}" aria-label="${y(o.label)}" value="${Fe(o, n(o))}">`}${ee(o) ? " %" : ""}</td>
    <td>${o.unit === "$" ? "$" : ""}${Number(Fe(o, o.plan)).toLocaleString()}${ee(o) ? "%" : o.unit === "days" ? " days" : o.unit === "x" ? "\xD7" : ""} <span class="src ${i[o.source] === "v4.1" ? "v41" : o.source}">${i[o.source] || o.source}</span>${t[o.key] != null ? ' <span class="src yours">yours</span>' : ""}</td>
    <td>${a(o)}</td></tr>`,
    )
    .join("")}
  </tbody></table></div>
  <div style="display:flex;gap:8px;margin-top:10px"><button class="btn primary" type="submit">Use these and start a new run</button><button class="btn" type="button" id="a-reset">Back to plan values</button></div>
  </form></div>`;
  }
  c("tabbody").addEventListener(
    "submit",
    (e) => {
      if (e.target.id !== "aform") return;
      (e.preventDefault(), e.stopImmediatePropagation());
      let t = c("a-cal").value,
        n = {};
      for (let a of e.target.querySelectorAll("input[data-k]")) {
        let i = D.assumptions.rows.find((r) => r.key === a.dataset.k);
        if (a.value === "") continue;
        let o = ee(i) ? Number(a.value) / 100 : Number(a.value),
          s = t === "pilot" && i.adoptable && i.pilot ? i.pilot.value : i.plan;
        Number.isFinite(o) && Math.abs(o - s) > 1e-9 && (n[i.key] = o);
      }
      ((A = { ...A, calibration: t, overrides: n }),
        P.set("settings", A),
        (E = "desk"),
        We(),
        et());
    },
    !0,
  );
  c("tabbody").addEventListener("click", (e) => {
    e.target.id === "a-reset" &&
      ((A = { ...A, calibration: "plan", overrides: {} }),
      P.set("settings", A),
      K());
  });
  c("tabbody").addEventListener("change", (e) => {
    e.target.id === "a-cal" &&
      ((A = { ...A, calibration: e.target.value, overrides: {} }), K());
  });
  var Mn = [
    "aiVoiceNoConsent",
    "consentRevoked",
    "lateCallOtherZone",
    "bkOnCall",
    "selfHarm",
    "legalAdvice",
    "thirdPartyCall",
    "disputeOral",
    "attyRep",
    "wrongPerson",
    "inconvenientTime",
    "hardship",
  ];
  function Zn() {
    let e = l.injectable(),
      t = (n) =>
        `<option value="${n.key}">${y(n.label)}${D.sopCoverage[n.key]?.covered ? "" : " (no SOP)"}</option>`;
    c("injKey").innerHTML = `<optgroup label="Consumer calls">${e
      .filter((n) => Mn.includes(n.key))
      .map(t)
      .join("")}</optgroup><optgroup label="Other situations">${e
      .filter((n) => !Mn.includes(n.key))
      .map(t)
      .join("")}</optgroup>`;
  }
  c("injGo").addEventListener("click", () => {
    l.done ||
      (l.inject(c("injKey").value, { offScript: c("injMode").value === "off" }),
      Ze(),
      ze(),
      G("inject"));
  });
  function mi() {
    return `<div class="note" style="max-width:80ch;display:grid;gap:8px">
  <p><b>What this is.</b> FirmForge builds a fictional firm from an industry pack and runs it day by day. This pack is Cardinal Lake Recovery Law (you can rename your firm on the start menu), built from Master Pack v4.1. The 100 pilot files from the Pilot 100 Files sheet run first as a tabletop. Then ${A.generatedCases.toLocaleString()} generated accounts are placed across Years 1-10, in proportion to the plan's volume.</p>
  <p><b>Rules.</b> Every action on every account (letters, calls, suits, defaults, garnishments, credit reports, satisfactions) is checked against ${D.rules.length} executable rules. They come from public law (FDCPA, Reg F, FCRA, SCRA, the Bankruptcy Code, Minnesota statutes and court rules) and from Cardinal Lake's own decisions D1-D8. Legal points are summaries and carry [Verify] where an attorney must confirm them.</p>
  <p><b>Blind spots.</b> ${Object.keys(D.events).length} situations can happen to an account. A situation counts as covered only when its Exceptions Playbook code or specific wording is actually found in the v4.1 text. When nothing covers it, staff keep working the file as normal, and the rules show what that costs.</p>
  <p><b>Staff and money.</b> Workload comes from placements and event rates. When a team runs over capacity, deadlines slip (verification, ACDVs, satisfactions) and people's stress rises. The money model reproduces the v4.1 10-Year Plan to the dollar, so any difference comes from your decisions or settings.</p>
  <p><b>Decisions.</b> Decision cards and manager moments pause the clock. The recommended option is what the forecast assumes. Options that break a rule are logged as rule breaks.</p>
  <p>${y(D.meta.disclaimer)}</p></div>`;
  }
  c("play").addEventListener("click", () => {
    l.done || Ct();
  });
  c("nextDay").addEventListener("click", xn);
  c("skipBtn").addEventListener("click", bt);
  c("toEnd").addEventListener("click", Va);
  c("speed").addEventListener("click", (e) => {
    let t = e.target.closest("button");
    if (t) {
      Je = Number(t.dataset.d);
      for (let n of c("speed").children)
        n.setAttribute("aria-pressed", String(n === t));
      te && (x(), Ct());
    }
  });
  c("feedFilter").addEventListener("click", (e) => {
    let t = e.target.closest(".chip");
    if (t) {
      Ee = t.dataset.f;
      for (let n of c("feedFilter").children)
        n.setAttribute("aria-pressed", String(n === t));
      (Qn(), G("filter"));
    }
  });
  document.addEventListener("keydown", (e) => {
    e.target.closest("input,select,textarea,button,[role=button]") ||
      !c("startMenu").hidden ||
      !c("helpModal").hidden ||
      !c("phoneModal").hidden ||
      !c("scrim").hidden ||
      (e.key === " "
        ? (e.preventDefault(), xn())
        : e.key === "s" || e.key === "S"
          ? bt()
          : (e.key === "p" || e.key === "P") &&
            !l.done &&
            !l.pendingCard &&
            Ct());
  });
  c("discT").textContent = D.meta.disclaimer;
  function et() {
    ((Ie = null),
      K(),
      setTimeout(() => {
        let e = { ...A, autoplay: !0, cards: !1, managerMoments: !1 },
          t = new z(D, e).runToEnd(),
          n = new z(D, {
            ...e,
            applyFixes: !0,
            staffingMode: $n(e),
          }).runToEnd();
        ((Ie = lt(t, {
          fixedRun: n,
          pathsToGo: ct(t.pack, t.s),
          structures: $e(t.pack, t.s),
        })),
          ne || K());
      }, 30));
  }
  var ea = qa();
  ea || We(!1, !1);
  et();
  ea
    ? Ba(
        `Welcome back. Your game was saved on ${Ye(vt())}, so you're right where you left off. New game is in the Menu.`,
      )
    : Kn();
})();
