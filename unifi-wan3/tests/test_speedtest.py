"""Tests for the pure speedtest helpers; no Home Assistant needed."""
import importlib.util
import json
from pathlib import Path

import pytest

PATH = Path(__file__).parents[1] / "custom_components" / "unifi_wan3" / "speedtest.py"
spec = importlib.util.spec_from_file_location("unifi_wan3_speedtest", PATH)
st = importlib.util.module_from_spec(spec)
spec.loader.exec_module(st)


def line(**kwargs):
    return json.dumps(kwargs)


# Shaped like real `ui-speed test --intf gre1 -o json` output; IP is a documentation address.
FINAL = line(
    timestamp=1795713705395, state=6, latency=27, jitter=1, down=573197928, up=58561536,
    ipStats={"ip": "203.0.113.7", "isp": "Example ISP"}, resultUrl="https://example.invalid/?r=1",
    servers=[{"url": "http://198.51.100.1:80", "speedMbps": 1000}],
)
PROGRESS = "\n".join([
    line(timestamp=1, state=3, latency=27, jitter=1, down=0),
    line(timestamp=2, state=3, latency=27, jitter=1, down=573197928),
    line(timestamp=3, state=4, latency=27, jitter=1, down=573197928, up=58561536),
    line(timestamp=4, state=5, latency=27, jitter=1, down=573197928, up=58561536),
])


def test_final_line_is_converted_to_mbit_and_ms():
    result = st.parse_result("some banner\n" + PROGRESS + "\n" + FINAL + "\n")
    assert result == {"download": 573.2, "upload": 58.56, "ping": 27.0, "jitter": 1.0}


def test_no_ip_or_isp_data_is_returned():
    assert set(st.parse_result(PROGRESS + "\n" + FINAL)) == {"download", "upload", "ping", "jitter"}


def test_last_finished_line_wins():
    newer = line(state=6, latency=10, jitter=0, down=900_000_000, up=100_000_000)
    assert st.parse_result(FINAL + "\n" + newer)["download"] == 900.0


@pytest.mark.parametrize("output", [
    "",
    "not json at all\n{broken",
    PROGRESS,  # aborted before the finish line
    line(state=6, latency=27, down=573197928),  # upload missing
    line(state=6, latency=27, down=0, up=1),  # nothing measured
    line(state=6, latency=-1, down=1, up=1),
    '{"state": 6, "latency": 27, "down": NaN, "up": 1}',
    line(state=6, latency=27, down="x", up=1),
])
def test_incomplete_output_is_an_error_not_old_values(output):
    with pytest.raises(st.SpeedtestError):
        st.parse_result(output)


def test_command_is_fixed_and_interface_is_bound():
    assert st.speedtest_command("gre1") == "ui-speed test --intf gre1 -o json -i 60000 2>&1"


@pytest.mark.parametrize("name", ["", "gre1; reboot", "$(id)", "a b", "x" * 16, "gre1\n", None])
def test_unsafe_interface_names_are_rejected(name):
    with pytest.raises(ValueError):
        st.speedtest_command(name)
