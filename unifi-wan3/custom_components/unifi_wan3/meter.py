"""Pure counter accounting, independent of Home Assistant."""
from datetime import datetime
from zoneinfo import ZoneInfo


def parse_sample(output):
    lines = output.strip().splitlines()
    if len(lines) != 6:
        raise ValueError("Expected six counter fields")
    stamp, boot, uptime, index, rx, tx = lines
    sample = dict(time=int(stamp), boot=boot.strip(), uptime=float(uptime.split()[0]),
                  index=int(index), rx=int(rx), tx=int(tx))
    if any(sample[k] < 0 for k in ("time", "uptime", "index", "rx", "tx")):
        raise ValueError("Negative counter")
    return sample


class Meter:
    def __init__(self, timezone, saved=None, max_gap=15):
        self.timezone = ZoneInfo(timezone)
        self.max_gap = max_gap
        self.saved = saved or {"previous": None, "total_rx": 0, "total_tx": 0,
                               "month_rx": 0, "month_tx": 0, "month": "",
                               "partial_month": True}

    def update(self, current):
        s = self.saved
        previous = s["previous"]
        month = datetime.fromtimestamp(current["time"], self.timezone).strftime("%Y-%m")
        elapsed = None
        delta = {"rx": 0, "tx": 0}
        same_session = previous and (previous["boot"], previous["index"]) == (current["boot"], current["index"])
        if same_session:
            elapsed = current["uptime"] - previous["uptime"]
            if elapsed <= 0:
                raise ValueError("Non-increasing sampling time")
            # A lower counter means reset. Discard this interval rather than invent usage.
            if current["rx"] >= previous["rx"] and current["tx"] >= previous["tx"]:
                delta = {k: current[k] - previous[k] for k in ("rx", "tx")}
            else:
                elapsed = None
                s["partial_month"] = True
        elif previous:
            # Restart or tunnel recreation: traffic in the gap cannot be attributed safely.
            s["partial_month"] = True
        changed_month = month != s["month"]
        if changed_month:
            s["month"] = month
            s["month_rx"] = s["month_tx"] = 0
            # At a normal midnight crossing, omit the one boundary interval.
            # An outage across midnight is explicitly marked incomplete.
            s["partial_month"] = not (same_session and elapsed is not None and elapsed <= self.max_gap)
        for k in ("rx", "tx"):
            s["total_" + k] += delta[k]
            if not changed_month:
                s["month_" + k] += delta[k]
        s["previous"] = current
        rate_elapsed = elapsed if elapsed and elapsed <= self.max_gap else None
        return {
            "download": delta["rx"] * 8 / rate_elapsed / 1_000_000 if rate_elapsed else None,
            "upload": delta["tx"] * 8 / rate_elapsed / 1_000_000 if rate_elapsed else None,
            "total_download": s["total_rx"] / 1_000_000_000,
            "total_upload": s["total_tx"] / 1_000_000_000,
            "month_download": s["month_rx"] / 1_000_000_000,
            "month_upload": s["month_tx"] / 1_000_000_000,
            "month_total": (s["month_rx"] + s["month_tx"]) / 1_000_000_000,
        }
