"""Fetch and persist WAN3 accounting; run speedtests on demand."""
import asyncio
from datetime import timedelta
import logging
import time
import asyncssh
from homeassistant.helpers.storage import Store
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed
from homeassistant.util import dt as dt_util
from .client import Client
from .const import DOMAIN
from .meter import Meter

LOGGER = logging.getLogger(__name__)


class Coordinator(DataUpdateCoordinator):
    def __init__(self, hass, entry):
        super().__init__(hass, LOGGER, name=DOMAIN, config_entry=entry,
                         update_interval=timedelta(seconds=entry.data["interval"]))
        self.client = Client(entry.data)
        self.store = Store(hass, 1, DOMAIN + "." + entry.entry_id)
        self.speedtest_store = Store(hass, 1, DOMAIN + "." + entry.entry_id + ".speedtest")
        self.meter = None
        self.last_save = 0
        self.sample_interval = entry.data["interval"]
        self.speedtest_lock = asyncio.Lock()
        self.speedtest_result = None
        self.speedtest_running = False
        self.speedtest_error = None

    async def _async_setup(self):
        saved = await self.store.async_load()
        self.meter = Meter(self.hass.config.time_zone, saved, self.sample_interval * 3)
        self.speedtest_result = await self.speedtest_store.async_load()

    async def _async_update_data(self):
        try:
            data = self.meter.update(await self.client.sample())
            if time.monotonic() - self.last_save >= 30:
                await self.store.async_save(self.meter.saved)
                self.last_save = time.monotonic()
            return data
        except (asyncssh.Error, OSError, TimeoutError, ValueError) as err:
            # Do not log server output or credentials.
            raise UpdateFailed("WAN3 counter read failed: " + type(err).__name__) from err

    async def async_run_speedtest(self):
        """Run one speedtest. Returns False without doing anything if one is running."""
        if self.speedtest_lock.locked():
            return False
        async with self.speedtest_lock:
            self.speedtest_running = True
            self.speedtest_error = None
            self.async_update_listeners()
            try:
                result = await self.client.speedtest()
                result["time"] = dt_util.utcnow().isoformat()
                self.speedtest_result = result
                await self.speedtest_store.async_save(result)
            except (asyncssh.Error, OSError, TimeoutError, ValueError) as err:
                # Keep the last good result; never log server output or credentials.
                self.speedtest_error = type(err).__name__
                LOGGER.warning("WAN3 speedtest failed: %s", self.speedtest_error)
            finally:
                self.speedtest_running = False
                self.async_update_listeners()
        return True

    async def close(self):
        await self.client.close()
        if self.meter is not None:
            await self.store.async_save(self.meter.saved)
