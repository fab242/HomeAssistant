"""Pure helpers for the on-demand WAN3 speedtest (no Home Assistant imports)."""
import json
import math
import re
import shlex

INTERFACE_RE = re.compile(r"[A-Za-z0-9_.:-]{1,15}")
SPEEDTEST_TIMEOUT = 90  # seconds for the whole test incl. connect


class SpeedtestError(ValueError):
    """The speedtest produced no complete result."""


def check_interface(interface):
    """Accept only plain interface names; they end up in a shell command."""
    if not isinstance(interface, str) or not INTERFACE_RE.fullmatch(interface):
        raise ValueError("Invalid interface")
    return interface


def speedtest_command(interface):
    """Fixed command: Ubiquiti's own speedtest bound to one interface, JSON output.

    -i 60000 suppresses the frequent progress lines; the final result line is kept.
    """
    check_interface(interface)
    return "ui-speed test --intf " + shlex.quote(interface) + " -o json -i 60000 2>&1"


def _number(item, key):
    value = float(item[key])
    if not math.isfinite(value):
        raise ValueError(key)
    return value


def parse_result(output):
    """Return Mbit/s and ms from the last finished (state 6) JSON line.

    Progress lines (state 3-5), the server list and other noise are ignored.
    Public IP and ISP data in the final line are deliberately not kept.
    """
    final = None
    for line in output.splitlines():
        line = line.strip()
        if not line.startswith("{"):
            continue
        try:
            item = json.loads(line)
        except ValueError:
            continue
        if isinstance(item, dict) and item.get("state") == 6:
            final = item
    if final is None:
        raise SpeedtestError("No final result")
    try:
        down = _number(final, "down")
        up = _number(final, "up")
        latency = _number(final, "latency")
        jitter = _number(final, "jitter") if "jitter" in final else 0.0
    except (KeyError, TypeError, ValueError) as err:
        raise SpeedtestError("Incomplete result") from err
    if down <= 0 or up <= 0 or latency < 0 or jitter < 0:
        raise SpeedtestError("Implausible result")
    return {
        "download": round(down / 1_000_000, 2),
        "upload": round(up / 1_000_000, 2),
        "ping": round(latency, 1),
        "jitter": round(jitter, 1),
    }
