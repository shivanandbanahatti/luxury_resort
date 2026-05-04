# Controller for homepage — no_cache so video tag is not mangled by markdown/Jinja
import frappe

no_cache = 1
base_template_path = "luxury_resort/templates/resort_base.html"

# Fallback: lightweight 1080p Pexels video if local 4K is slow or fails to load
HERO_VIDEO_FALLBACK = "https://videos.pexels.com/video-files/2565896/2565896-hd_1920_1080_30fps.mp4"


def get_context(context):
	context.no_cache = 1
	context.hero_video_url = frappe.utils.get_url("/assets/luxury_resort/videos/hero.mp4")
	context.hero_video_fallback_url = HERO_VIDEO_FALLBACK
	return context
