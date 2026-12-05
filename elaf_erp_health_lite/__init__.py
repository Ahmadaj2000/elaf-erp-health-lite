from odoo import SUPERUSER_ID, api

from . import models


def post_init_hook(cr, registry):
    # Create the protected usage counter row once, at install time.
    from .models.limits import USAGE_KEY_SCANS
    env = api.Environment(cr, SUPERUSER_ID, {})
    env['elaf.health.usage']._get_row(USAGE_KEY_SCANS)
