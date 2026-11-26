"""UI setup with explicit SSH host-key pinning."""
import asyncio
import asyncssh
import voluptuous as vol
from homeassistant import config_entries
from homeassistant.helpers import selector
from .client import Client, command
from .const import DOMAIN


class ConfigFlow(config_entries.ConfigFlow, domain=DOMAIN):
    VERSION = 1

    async def async_step_user(self, user_input=None):
        errors = {}
        if user_input is not None:
            try:
                command(user_input["interface"])
                async with asyncio.timeout(10):
                    key = await asyncssh.get_server_host_key(user_input["host"], port=user_input["port"], config=None)
                if key is None:
                    raise ValueError("No host key")
                self.pending = dict(user_input, host_key=key.export_public_key().decode())
                self.fingerprint = key.get_fingerprint()
                return await self.async_step_confirm()
            except (asyncssh.Error, OSError, TimeoutError, ValueError):
                errors["base"] = "cannot_connect"
        return self.async_show_form(step_id="user", errors=errors, data_schema=vol.Schema({
            vol.Required("host", default="192.168.1.1"): str,
            vol.Required("port", default=22): vol.All(vol.Coerce(int), vol.Range(min=1, max=65535)),
            vol.Required("username", default="root"): str,
            vol.Required("password"): selector.TextSelector(selector.TextSelectorConfig(type=selector.TextSelectorType.PASSWORD)),
            vol.Required("interface", default="gre1"): str,
            vol.Required("interval", default=5): vol.All(vol.Coerce(int), vol.Range(min=2, max=60)),
        }))

    async def async_step_confirm(self, user_input=None):
        errors = {}
        if user_input is not None:
            await self.async_set_unique_id(self.pending["host"] + ":" + str(self.pending["port"]) + "/" + self.pending["interface"])
            self._abort_if_unique_id_configured()
            client = Client(self.pending)
            try:
                await client.sample()
                return self.async_create_entry(title="UniFi WAN3", data=self.pending)
            except asyncssh.PermissionDenied:
                return await self.async_step_user()
            except (asyncssh.Error, OSError, TimeoutError, ValueError):
                errors["base"] = "cannot_connect"
            finally:
                await client.close()
        return self.async_show_form(step_id="confirm", data_schema=vol.Schema({}), errors=errors,
                                    description_placeholders={"fingerprint": self.fingerprint})

    async def async_step_reconfigure(self, user_input=None):
        entry = self._get_reconfigure_entry()
        errors = {}
        if user_input is not None:
            data = dict(entry.data, password=user_input["password"])
            client = Client(data)
            try:
                await client.sample()
                return self.async_update_reload_and_abort(entry, data_updates=user_input)
            except (asyncssh.Error, OSError, TimeoutError, ValueError):
                errors["base"] = "cannot_connect"
            finally:
                await client.close()
        return self.async_show_form(step_id="reconfigure", errors=errors, data_schema=vol.Schema({
            vol.Required("password"): selector.TextSelector(selector.TextSelectorConfig(type=selector.TextSelectorType.PASSWORD))
        }))
