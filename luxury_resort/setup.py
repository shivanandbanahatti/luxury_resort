# Copyright (c) 2026, Vanadhara Resort and contributors
# License: MIT

import frappe


def after_install():
	"""Set resort website as default home page for this site."""
	try:
		settings = frappe.get_single("Website Settings")
		settings.home_page = "resort"
		settings.save(ignore_permissions=True)
		frappe.db.commit()
		frappe.cache.delete_value("home_page")
	except Exception:
		pass
