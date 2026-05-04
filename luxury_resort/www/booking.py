# Copyright (c) 2026, Vanadhara Resort and contributors
# License: MIT

import frappe

base_template_path = "luxury_resort/templates/resort_base.html"


@frappe.whitelist(allow_guest=True)
def submit_reservation(
	check_in=None,
	check_out=None,
	adults=1,
	children=0,
	room_type=None,
	title=None,
	first_name=None,
	last_name=None,
	email=None,
	phone=None,
	country=None,
	special_requests=None,
	loyalty_number=None,
	special_occasion=None,
	**kwargs
):
	"""Create a Lead in ERPNext with guest/booking details."""
	try:
		lead_name = f"{first_name or ''} {last_name or ''}".strip() or "Resort Enquiry"
		notes = f"Reservation request.\nCheck-in: {check_in}\nCheck-out: {check_out}\nAdults: {adults}, Children: {children}\nRoom: {room_type}\n"
		if special_requests:
			notes += f"Special requests: {special_requests}\n"
		if special_occasion:
			notes += f"Occasion: {special_occasion}\n"
		if loyalty_number:
			notes += f"Loyalty: {loyalty_number}\n"

		ref = f"VDR-2026-{frappe.generate_hash(length=5).upper()}"
		notes += f"Reference: {ref}\n"

		if frappe.db.exists("DocType", "Lead"):
			doc = frappe.get_doc({
				"doctype": "Lead",
				"lead_name": lead_name,
				"email_id": email,
				"phone": phone,
				"company_name": "Vanadhara Resort",
				"notes": notes,
				"source": "Website",
			})
			doc.insert(ignore_permissions=True)
			frappe.db.commit()
		else:
			# Lead doctype not available (e.g. without ERPNext)
			pass

		return {"success": True, "reference": ref}
	except Exception as e:
		frappe.log_error(frappe.get_traceback(), "Resort Reservation")
		return {"success": False, "reference": None, "error": str(e)}
