"""Live rates, persisted consumption and last speedtest result."""
from homeassistant.components.sensor import SensorEntity, SensorDeviceClass, SensorStateClass
from homeassistant.helpers.update_coordinator import CoordinatorEntity
from homeassistant.util import dt as dt_util
from .const import DOMAIN

SENSORS = {
    "download": ("Download", "Mbit/s", SensorDeviceClass.DATA_RATE, SensorStateClass.MEASUREMENT),
    "upload": ("Upload", "Mbit/s", SensorDeviceClass.DATA_RATE, SensorStateClass.MEASUREMENT),
    "total_download": ("Download gesamt", "GB", SensorDeviceClass.DATA_SIZE, SensorStateClass.TOTAL_INCREASING),
    "total_upload": ("Upload gesamt", "GB", SensorDeviceClass.DATA_SIZE, SensorStateClass.TOTAL_INCREASING),
    "month_download": ("Download diesen Monat", "GB", SensorDeviceClass.DATA_SIZE, SensorStateClass.TOTAL_INCREASING),
    "month_upload": ("Upload diesen Monat", "GB", SensorDeviceClass.DATA_SIZE, SensorStateClass.TOTAL_INCREASING),
    "month_total": ("Monatsverbrauch", "GB", SensorDeviceClass.DATA_SIZE, SensorStateClass.TOTAL_INCREASING),
}

# key in the stored speedtest result -> (name, unit, device class, state class)
SPEEDTEST_SENSORS = {
    "download": ("Speedtest Download", "Mbit/s", SensorDeviceClass.DATA_RATE, SensorStateClass.MEASUREMENT),
    "upload": ("Speedtest Upload", "Mbit/s", SensorDeviceClass.DATA_RATE, SensorStateClass.MEASUREMENT),
    "ping": ("Speedtest Ping", "ms", SensorDeviceClass.DURATION, SensorStateClass.MEASUREMENT),
    "time": ("Speedtest letzter Lauf", None, SensorDeviceClass.TIMESTAMP, None),
}


def device_info(entry):
    return {"identifiers": {(DOMAIN, entry.entry_id)},
            "name": "UniFi WAN3", "manufacturer": "Ubiquiti",
            "model": "UDM Pro GRE counter"}


async def async_setup_entry(hass, entry, async_add_entities):
    coordinator = hass.data[DOMAIN][entry.entry_id]
    entities = [Sensor(coordinator, entry, key) for key in SENSORS]
    entities += [SpeedtestSensor(coordinator, entry, key) for key in SPEEDTEST_SENSORS]
    async_add_entities(entities)


class Sensor(CoordinatorEntity, SensorEntity):
    _attr_has_entity_name = True
    _attr_should_poll = False

    def __init__(self, coordinator, entry, key):
        super().__init__(coordinator)
        self.key = key
        name, unit, device_class, state_class = SENSORS[key]
        self._attr_name = name
        self._attr_unique_id = entry.entry_id + "_" + key
        self._attr_native_unit_of_measurement = unit
        self._attr_device_class = device_class
        self._attr_state_class = state_class
        self._attr_suggested_display_precision = 2
        self._attr_device_info = device_info(entry)

    @property
    def native_value(self):
        return self.coordinator.data.get(self.key)

    @property
    def extra_state_attributes(self):
        saved = self.coordinator.meter.saved
        return {"interface": self.coordinator.client.config["interface"],
                "accounting_month": saved["month"],
                "partial_month": saved["partial_month"],
                "source": "kernel tunnel counters; no historical backfill"}


class SpeedtestSensor(CoordinatorEntity, SensorEntity):
    """Result of the last speedtest; keeps its value until the next successful run."""

    _attr_has_entity_name = True
    _attr_should_poll = False

    def __init__(self, coordinator, entry, key):
        super().__init__(coordinator)
        self.key = key
        name, unit, device_class, state_class = SPEEDTEST_SENSORS[key]
        self._attr_name = name
        self._attr_unique_id = entry.entry_id + "_speedtest_" + key
        self._attr_native_unit_of_measurement = unit
        self._attr_device_class = device_class
        self._attr_state_class = state_class
        if key != "time":
            self._attr_suggested_display_precision = 1 if key == "ping" else 2
        self._attr_device_info = device_info(entry)

    @property
    def native_value(self):
        result = self.coordinator.speedtest_result
        if not result or self.key not in result:
            return None
        if self.key == "time":
            return dt_util.parse_datetime(result["time"])
        return result[self.key]

    @property
    def extra_state_attributes(self):
        if self.key != "time":
            return None
        return {"running": self.coordinator.speedtest_running,
                "last_error": self.coordinator.speedtest_error,
                "interface": self.coordinator.client.config["interface"]}
