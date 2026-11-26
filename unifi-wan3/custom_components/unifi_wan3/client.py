"""SSH access: a persistent connection for counters, a one-off connection per speedtest."""
import asyncio
import shlex
import asyncssh
from .meter import parse_sample
from .speedtest import SPEEDTEST_TIMEOUT, check_interface, parse_result, speedtest_command


def command(interface):
    check_interface(interface)
    base = shlex.quote("/sys/class/net/" + interface)
    return ("set -e\ndate +%s\ncat /proc/sys/kernel/random/boot_id\n"
            "cat /proc/uptime\ncat " + base + "/ifindex\ncat " + base +
            "/statistics/rx_bytes\ncat " + base + "/statistics/tx_bytes\n")


class Client:
    def __init__(self, config):
        self.config = config
        self.connection = None

    async def _open(self):
        trusted = asyncssh.import_public_key(self.config["host_key"])
        return await asyncssh.connect(
            self.config["host"], port=self.config["port"],
            username=self.config["username"], password=self.config["password"],
            known_hosts=([trusted], [], []), config=None, client_keys=[],
            keepalive_interval=15, keepalive_count_max=2)

    async def sample(self):
        try:
            async with asyncio.timeout(12):
                if self.connection is None or self.connection.is_closed():
                    self.connection = await self._open()
                result = await self.connection.run(command(self.config["interface"]), check=True)
                return parse_sample(result.stdout)
        except (asyncssh.Error, OSError, TimeoutError, ValueError):
            await self.close()
            raise

    async def speedtest(self):
        """Run one speedtest on a separate connection so counter polling is unaffected.

        The connection is always closed afterwards; closing it also ends a test that
        ran into the timeout.
        """
        connection = None
        try:
            async with asyncio.timeout(SPEEDTEST_TIMEOUT):
                connection = await self._open()
                result = await connection.run(speedtest_command(self.config["interface"]), check=False)
            return parse_result(str(result.stdout))
        finally:
            if connection is not None:
                connection.close()
                await connection.wait_closed()

    async def close(self):
        if self.connection is not None:
            self.connection.close()
            await self.connection.wait_closed()
            self.connection = None
