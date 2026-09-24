"""
FinPilot — Market Data Fetcher (yfinance)

Called by the Next.js API route to get live market data.
Outputs a single JSON line to stdout.

Usage: python scripts/fetch_market.py
"""

import json
import sys
import yfinance as yf

def fetch():
    symbols = {
        "nifty": "^NSEI",
        "sensex": "^BSESN",
        "usdinr": "USDINR=X",
    }

    result = {}

    for key, sym in symbols.items():
        try:
            ticker = yf.Ticker(sym)
            info = ticker.fast_info
            price = info.last_price
            prev_close = info.previous_close

            if price and prev_close and prev_close > 0:
                change_pct = ((price - prev_close) / prev_close) * 100
            else:
                change_pct = 0.0

            result[key] = {
                "price": round(price, 2) if price else None,
                "changePct": round(change_pct, 2),
            }
        except Exception as e:
            print(f"Error fetching {sym}: {e}", file=sys.stderr)
            result[key] = {"price": None, "changePct": 0}

    print(json.dumps(result))

if __name__ == "__main__":
    fetch()
