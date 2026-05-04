app_name = "luxury_resort"
app_title = "Luxury Resort"
app_publisher = "Vanadhara Resort"
app_description = "Luxury five-star resort demo website for ERPNext"
app_email = "stay@vanadhara.com"
app_license = "MIT"

# Installation
after_install = "luxury_resort.setup.after_install"

# Website route rules: /resort and /resort/<page>
website_route_rules = [
	{"from_route": "/resort", "to_route": "index"},
	{"from_route": "/resort/rooms", "to_route": "rooms"},
	{"from_route": "/resort/dining", "to_route": "dining"},
	{"from_route": "/resort/spa", "to_route": "spa"},
	{"from_route": "/resort/experiences", "to_route": "experiences"},
	{"from_route": "/resort/gallery", "to_route": "gallery"},
	{"from_route": "/resort/booking", "to_route": "booking"},
	{"from_route": "/resort/contact", "to_route": "contact"},
]

# Use custom base template for all resort pages (index, rooms, etc.)
base_template_map = {
	"^index$": ["luxury_resort/templates/resort_base.html"],
	"^rooms$": ["luxury_resort/templates/resort_base.html"],
	"^dining$": ["luxury_resort/templates/resort_base.html"],
	"^spa$": ["luxury_resort/templates/resort_base.html"],
	"^experiences$": ["luxury_resort/templates/resort_base.html"],
	"^gallery$": ["luxury_resort/templates/resort_base.html"],
	"^booking$": ["luxury_resort/templates/resort_base.html"],
	"^contact$": ["luxury_resort/templates/resort_base.html"],
}
