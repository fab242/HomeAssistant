"""Button that starts one speedtest over the WAN3 tunnel."""
from homeassistant.components.button import ButtonEntity
from homeassistant.helpers.update_coordinator import CoordinatorEntity
from .const import DOMAIN
from .sensor import device_info


async def async_setup_entry(hass, entry, async_add_entities):
    async_add_entities([SpeedtestButton(hass.data[DOMAIN][entry.entry_id], entry)])


class SpeedtestButton(CoordinatorEntity, ButtonEntity):
    _attr_has_entity_name = True
    _attr_should_poll = False
    _attr_name = "Speedtest"
    _attr_icon = "mdi:speedometer"

    def __init__(self, coordinator, entry):
        super().__init__(coordinator)
        self._attr_unique_id = entry.entry_id + "_speedtest"
        self._attr_device_info = device_info(entry)

    async def async_press(self):
        # The test takes about 30 s: run it in the background so the service call returns
        # at once. A second press while a test runs does nothing (the coordinator's lock).
        self.coordinator.config_entry.async_create_background_task(
            self.hass, self.coordinator.async_run_speedtest(), "unifi_wan3_speedtest")
