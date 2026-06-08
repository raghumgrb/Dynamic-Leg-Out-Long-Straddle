"""
Nifty 50 Options Strategy: Buy Call / Buy Put using Moving Average
------------------------------------------------------------------
Strategy Rules (from image):
  - Price ABOVE Moving Average → UPTREND  → BUY CALL
  - Price BELOW Moving Average → DOWNTREND → BUY PUT

Signal types:
  - Current Position : ongoing above/below MA
  - MA Crossover     : fresh cross (stronger entry signal)
"""

import sys
import warnings
import pandas as pd
import numpy as np
from datetime import datetime, timedelta

warnings.filterwarnings("ignore")

# ─────────────────────────── Configuration ───────────────────────────
SYMBOL          = "^NSEI"       # Nifty 50 Yahoo Finance ticker
MA_PERIOD       = 20            # Moving average lookback (candles)
MA_TYPE         = "EMA"         # "EMA" or "SMA"
TIMEFRAME       = "1h"          # yfinance interval: 1m,5m,15m,1h,1d
FETCH_PERIOD    = "30d"         # yfinance period string
STRIKE_INTERVAL = 50            # Nifty strike gap (₹50)
LOT_SIZE        = 75            # Nifty options lot size
# ─────────────────────────────────────────────────────────────────────


def fetch_nifty_data(symbol: str = SYMBOL,
                     period: str = FETCH_PERIOD,
                     interval: str = TIMEFRAME) -> pd.DataFrame:
    """Download OHLCV data from Yahoo Finance."""
    try:
        import yfinance as yf
    except ImportError:
        print("[ERROR] yfinance not installed. Run: pip install yfinance")
        sys.exit(1)

    ticker = yf.Ticker(symbol)
    df = ticker.history(period=period, interval=interval)
    if df.empty:
        print(f"[ERROR] No data returned for {symbol}. Check symbol/network.")
        sys.exit(1)
    df.index = pd.to_datetime(df.index)
    df = df[["Open", "High", "Low", "Close", "Volume"]].copy()
    return df


def add_moving_average(df: pd.DataFrame,
                       period: int = MA_PERIOD,
                       ma_type: str = MA_TYPE) -> pd.DataFrame:
    """Add MA column and position (above/below) to dataframe."""
    col = f"{ma_type}_{period}"
    if ma_type == "EMA":
        df[col] = df["Close"].ewm(span=period, adjust=False).mean()
    else:
        df[col] = df["Close"].rolling(window=period).mean()

    df["Price_Above_MA"] = df["Close"] > df[col]
    return df, col


def generate_signals(df: pd.DataFrame, ma_col: str) -> pd.DataFrame:
    """
    Assign BUY_CALL / BUY_PUT signals.
    - Position signal : current candle close vs MA
    - Crossover signal: price just crossed the MA (stronger entry)
    """
    df["Position_Signal"] = np.where(
        df["Close"] > df[ma_col], "BUY_CALL",
        np.where(df["Close"] < df[ma_col], "BUY_PUT", "NEUTRAL")
    )

    prev_above = df["Price_Above_MA"].shift(1)
    curr_above = df["Price_Above_MA"]

    df["Crossover_Signal"] = "NONE"
    # Bullish crossover: was below, now above → Buy Call
    df.loc[(~prev_above) & curr_above, "Crossover_Signal"] = "BUY_CALL"
    # Bearish crossover: was above, now below → Buy Put
    df.loc[(prev_above) & (~curr_above), "Crossover_Signal"] = "BUY_PUT"

    return df


def get_atm_strike(price: float, interval: int = STRIKE_INTERVAL) -> int:
    """Round price to nearest strike interval."""
    return int(round(price / interval) * interval)


def get_nearby_strikes(price: float, count: int = 5,
                       interval: int = STRIKE_INTERVAL) -> list[int]:
    """Return <count> strikes above and below ATM."""
    atm = get_atm_strike(price, interval)
    return [atm + i * interval for i in range(-count, count + 1)]


def next_expiry_thursday() -> str:
    """
    Nifty weekly options expire every Thursday.
    Returns the nearest upcoming Thursday as DD-MMM-YYYY.
    """
    today = datetime.today()
    days_ahead = (3 - today.weekday()) % 7       # Thursday = weekday 3
    if days_ahead == 0 and today.hour >= 15:      # past 3:30 PM → next week
        days_ahead = 7
    expiry = today + timedelta(days=days_ahead)
    return expiry.strftime("%d-%b-%Y").upper()


def print_separator(char: str = "─", width: int = 62) -> None:
    print(char * width)


def display_trade_setup(df: pd.DataFrame, ma_col: str) -> None:
    """Print a structured trade setup summary."""
    latest        = df.iloc[-1]
    current_price = latest["Close"]
    ma_value      = latest[ma_col]
    signal        = latest["Position_Signal"]
    crossover     = latest["Crossover_Signal"]

    atm_strike    = get_atm_strike(current_price)
    expiry        = next_expiry_thursday()
    timestamp     = df.index[-1].strftime("%Y-%m-%d %H:%M")

    print_separator("═")
    print("   NIFTY 50 OPTIONS STRATEGY  —  MOVING AVERAGE SIGNAL")
    print_separator("═")

    print(f"\n  Timestamp      : {timestamp}")
    print(f"  Nifty 50 Price : {current_price:>10,.2f}")
    print(f"  {ma_col:<14} : {ma_value:>10,.2f}")
    gap = current_price - ma_value
    print(f"  Gap (Price-MA) : {gap:>+10,.2f}  ({'above' if gap > 0 else 'below'} MA)")

    trend = "UPTREND (Price > MA)" if signal == "BUY_CALL" else \
            "DOWNTREND (Price < MA)" if signal == "BUY_PUT" else "NEUTRAL"
    print(f"  Trend          : {trend}")

    print_separator()
    print(f"  SIGNAL         : {signal}")
    cross_text = f"  MA Crossover   : {crossover} (fresh cross — strong entry!)" \
                 if crossover != "NONE" else \
                 "  MA Crossover   : none on this candle"
    print(cross_text)
    print_separator()

    if signal == "BUY_CALL":
        itm_strike = atm_strike - STRIKE_INTERVAL    # slightly ITM
        otm_strike = atm_strike + STRIKE_INTERVAL    # slightly OTM
        print(f"\n  TRADE  :  BUY CALL")
        print(f"  ─────────────────────────────────────")
        print(f"  Recommended    : {atm_strike} CE  (ATM)    ← best balance")
        print(f"  Aggressive     : {itm_strike} CE  (ITM)    ← higher delta")
        print(f"  Conservative   : {otm_strike} CE  (OTM)    ← cheaper premium")
        print(f"  Expiry         : {expiry}  (weekly)")
        print(f"  Lot Size       : {LOT_SIZE} units")
        print(f"  Stop-Loss Idea : Exit if Nifty closes BELOW {ma_col} ({ma_value:,.0f})")
        print(f"  Target Idea    : {atm_strike + 100} (approx +100 pts from ATM)")

    elif signal == "BUY_PUT":
        itm_strike = atm_strike + STRIKE_INTERVAL
        otm_strike = atm_strike - STRIKE_INTERVAL
        print(f"\n  TRADE  :  BUY PUT")
        print(f"  ─────────────────────────────────────")
        print(f"  Recommended    : {atm_strike} PE  (ATM)    ← best balance")
        print(f"  Aggressive     : {itm_strike} PE  (ITM)    ← higher delta")
        print(f"  Conservative   : {otm_strike} PE  (OTM)    ← cheaper premium")
        print(f"  Expiry         : {expiry}  (weekly)")
        print(f"  Lot Size       : {LOT_SIZE} units")
        print(f"  Stop-Loss Idea : Exit if Nifty closes ABOVE {ma_col} ({ma_value:,.0f})")
        print(f"  Target Idea    : {atm_strike - 100} (approx -100 pts from ATM)")

    else:
        print("\n  No clear signal — price is at the MA. Wait for confirmation.")

    print(f"\n  Nearby Strike Ladder:")
    strikes = get_nearby_strikes(current_price, count=4)
    for s in reversed(strikes):
        marker = " <── ATM" if s == atm_strike else ""
        print(f"    {s:>6}{marker}")

    print()
    print_separator("═")
    print("  DISCLAIMER: Educational use only. Not financial advice.")
    print("              Always manage risk. Options can expire worthless.")
    print_separator("═")


def show_recent_signals(df: pd.DataFrame, ma_col: str, n: int = 10) -> None:
    """Print last <n> candles with signal data."""
    cols = ["Close", ma_col, "Position_Signal", "Crossover_Signal"]
    recent = df[cols].tail(n).copy()
    recent.index = recent.index.strftime("%Y-%m-%d %H:%M")
    recent["Close"]  = recent["Close"].map("{:,.2f}".format)
    recent[ma_col]   = recent[ma_col].map("{:,.2f}".format)
    print(f"\n  Last {n} candles ({TIMEFRAME} chart):\n")
    print(recent.to_string())
    print()


def plot_chart(df: pd.DataFrame, ma_col: str) -> None:
    """Optional matplotlib chart. Skipped gracefully if not installed."""
    try:
        import matplotlib.pyplot as plt
        import matplotlib.dates as mdates
    except ImportError:
        print("  [INFO] matplotlib not installed — skipping chart.")
        return

    fig, ax = plt.subplots(figsize=(14, 6))
    ax.plot(df.index, df["Close"], label="Nifty 50", color="#1f77b4", linewidth=1.5)
    ax.plot(df.index, df[ma_col], label=ma_col, color="#ff7f0e",
            linewidth=2, linestyle="--")

    # Shade regions
    ax.fill_between(df.index, df["Close"], df[ma_col],
                    where=(df["Close"] >= df[ma_col]),
                    interpolate=True, alpha=0.15, color="green",
                    label="Uptrend (Buy Call)")
    ax.fill_between(df.index, df["Close"], df[ma_col],
                    where=(df["Close"] < df[ma_col]),
                    interpolate=True, alpha=0.15, color="red",
                    label="Downtrend (Buy Put)")

    # Mark crossovers
    buy_call_cross = df[df["Crossover_Signal"] == "BUY_CALL"]
    buy_put_cross  = df[df["Crossover_Signal"] == "BUY_PUT"]
    ax.scatter(buy_call_cross.index, buy_call_cross["Close"],
               marker="^", color="green", s=100, zorder=5, label="Buy Call Signal")
    ax.scatter(buy_put_cross.index, buy_put_cross["Close"],
               marker="v", color="red", s=100, zorder=5, label="Buy Put Signal")

    ax.set_title(f"Nifty 50 — {MA_TYPE}({MA_PERIOD}) Strategy  [{TIMEFRAME}]",
                 fontsize=14, fontweight="bold")
    ax.set_ylabel("Price (₹)")
    ax.xaxis.set_major_formatter(mdates.DateFormatter("%d-%b"))
    ax.xaxis.set_major_locator(mdates.DayLocator(interval=2))
    plt.xticks(rotation=30)
    ax.legend(loc="upper left", fontsize=9)
    ax.grid(alpha=0.3)
    plt.tight_layout()

    fname = "nifty50_ma_strategy_chart.png"
    plt.savefig(fname, dpi=150)
    print(f"  Chart saved → {fname}")
    plt.show()


def main() -> None:
    print("\nFetching Nifty 50 data …")
    df = fetch_nifty_data()
    df, ma_col = add_moving_average(df)
    df = generate_signals(df, ma_col)

    show_recent_signals(df, ma_col)
    display_trade_setup(df, ma_col)

    plot_chart(df, ma_col)


if __name__ == "__main__":
    main()
