# 02: Zero-Cost Live Market & Mutual Fund Data Layer

**What to build:**
Implement a 100% free, keyless primary financial data layer for Indian equities and mutual funds that requires zero API keys, zero paid subscriptions, and zero authentication. Integrates live market quotes (Nifty 50, Sensex, Gold, top Indian equities) and AMFI mutual fund daily NAVs into `marketIntelligence.tool.js` with offline benchmark fallback.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [ ] Implement keyless live market quote adapter querying public endpoints (`^NSEI`, `^BSESN`, `GC=F`, Indian equities) with a graceful offline fallback to curated benchmark statistics.
- [ ] Implement keyless open AMFI mutual fund adapter using `MFAPI.in` to look up scheme NAV, 1y/3y CAGR, and fund details.
- [ ] Connect the live data adapter to `marketIntelligence.tool.js` (`market-intelligence`) without altering the external tool contract.
- [ ] Add stress tests asserting that network timeouts or malformed symbols fall back gracefully without crashing the agent process.
