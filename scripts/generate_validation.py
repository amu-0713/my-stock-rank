# scripts/generate_validation.py
"""
15 年長線蒙地卡羅（季度區塊拔靴法），輸出 public/validation.json 與 public/validation_2.json。

只讀取每日更新已產生的檔案，不需要 FinLab。策略邏輯改動後，或想更新資料截止日時，手動執行：
    python scripts/generate_validation.py

- 兩策略使用同一段季度、同一組隨機抽樣，所以兩頁的大盤數字完全相同
- 每次抽樣中，策略與大盤取同一批季度（配對），勝率才是「同樣的市場環境下贏過大盤」的機率
- 只使用完整的季度
"""
import json
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

import numpy as np
import pandas as pd

N_SIMULATIONS = 300_000
N_QUARTERS = 60          # 15 年
BATCH = 30_000
SEED = 42
PUBLIC = Path("public")


def read(name):
    return json.loads((PUBLIC / name).read_text(encoding="utf-8"))


def load_nav(name):
    rows = read(name)
    return pd.Series([r[1] for r in rows], index=pd.to_datetime([r[0] for r in rows])).sort_index()


def load_benchmark(last_date):
    """大盤淨值取自走勢圖「全部」（每週一點）；最後一週的標籤可能晚於最後資料日，改回最後資料日"""
    rows = read("chart_data.json")["全部"]
    s = pd.Series([1 + r["benchmark"] / 100 for r in rows], index=pd.to_datetime([r["date"] for r in rows]))
    s.index = s.index.where(s.index <= last_date, last_date)
    return s[~s.index.duplicated(keep="last")]


def summary(annual):
    return {
        "best": round(float(annual.max()), 2),
        "mean": round(float(annual.mean()), 2),
        "median": round(float(np.median(annual)), 2),
        "worst": round(float(annual.min()), 2),
        "var5": round(float(np.percentile(annual, 5)), 2),
    }


navs = {"dynamic": load_nav("daily_nav.json"), "highdiv": load_nav("daily_nav_2.json")}
start = max(n.index[0] for n in navs.values())
end = min(n.index[-1] for n in navs.values())
bench = load_benchmark(end)
bench[start] = 1.0
bench = bench.sort_index().loc[start:end]

# 三條淨值都取在大盤有資料的同一天，再換成每季報酬
df = pd.DataFrame({k: n.reindex(bench.index, method="ffill") for k, n in navs.items()})
df["benchmark"] = bench
quarter_end = df.groupby(df.index.to_period("Q")).last()
if (end + pd.offsets.BDay(1)).to_period("Q") == end.to_period("Q"):
    quarter_end = quarter_end.iloc[:-1]      # 最後一季還沒走完
if start.to_period("Q") == (start + pd.offsets.BDay(1)).to_period("Q"):
    base = df.iloc[[0]].set_axis([start.to_period("Q") - 1])
    quarter_end = pd.concat([base, quarter_end])
quarterly = quarter_end.pct_change().iloc[1:]

rng = np.random.default_rng(SEED)
log_ret = np.log1p(quarterly.values)
total = np.concatenate([
    log_ret[rng.integers(0, len(log_ret), (BATCH, N_QUARTERS))].sum(axis=1)
    for _ in range(N_SIMULATIONS // BATCH)
])
annual = pd.DataFrame((np.exp(total / (N_QUARTERS / 4)) - 1) * 100, columns=quarterly.columns)

note = (
    f"季度區塊拔靴法（Block Bootstrap）：把 {quarterly.index[0]}～{quarterly.index[-1]} 共 {len(quarterly)} 個季度的實際報酬，"
    "重新隨機排列組合（可重複抽樣）30萬次，模擬「這段歷史用不同順序/組合重新發生一次」的15年結果分布。"
    "策略與大盤在每次模擬中使用同一組隨機順序配對抽樣，維持同季度的關聯性。"
    "大盤基準為含息的發行量加權股價報酬指數，兩個台股策略頁使用同一份大盤模擬結果。"
    "此為歷史回測的統計驗證，不代表、也不保證未來實際報酬。"
)
for key, name in (("dynamic", "validation.json"), ("highdiv", "validation_2.json")):
    result = {
        "generated_at": datetime.now(ZoneInfo("Asia/Taipei")).strftime("%Y-%m-%d"),
        "method_note": note,
        "monte_carlo_15yr": {
            "n_simulations": len(annual),
            "strategy": summary(annual[key]),
            "benchmark": summary(annual["benchmark"]),
            "win_rate": round(float((annual[key] > annual["benchmark"]).mean() * 100), 2),
        },
    }
    (PUBLIC / name).write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
    print(name, len(quarterly), result["monte_carlo_15yr"])
