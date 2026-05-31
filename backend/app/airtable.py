from __future__ import annotations

from urllib.parse import quote

import httpx

from app.config import Settings


class AirtableLogger:
    def __init__(self, settings: Settings):
        self.settings = settings

    async def log_audit(self, fields: dict) -> bool:
        if not self.settings.has_airtable:
            return False

        base_id = self.settings.airtable_base_id
        api_key = self.settings.airtable_api_key
        table = quote(self.settings.airtable_table_name, safe="")

        if not base_id or not api_key:
            return False

        url = f"https://api.airtable.com/v0/{base_id}/{table}"
        payload = {"records": [{"fields": fields}]}
        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        }

        timeout = httpx.Timeout(self.settings.request_timeout_s)
        async with httpx.AsyncClient(timeout=timeout) as client:
            response = await client.post(url, headers=headers, json=payload)
            response.raise_for_status()
        return True
