=== CheemaForge ===
Contributors: anmolcheema
Tags: page builder, visual editor, header footer builder, gutenberg, blocks
Requires at least: 6.4
Tested up to: 7.2
Requires PHP: 8.1
Stable tag: 1.0.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Open-source, self-hosted WordPress visual website builder with native Gutenberg block serialization and a dedicated Header & Footer Builder.

== Description ==

CheemaForge is a free, open-source WordPress visual website builder with zero SaaS dependencies, no mandatory accounts, and no external API keys.

* **WordPress-Native Storage:** Saves layouts as standard Gutenberg block markup in `post_content` and renders on the frontend with lightweight PHP/HTML/CSS.
* **Header & Footer Builder:** Create and manage multiple headers and footers with display conditions, sticky/transparent modes, and responsive mobile menus.
* **Visual 3-Panel Editor:** Elements, Navigator, Templates, responsive Desktop/Tablet/Mobile preview, drag-and-drop reordering, and Undo/Redo history.
* **Design System & Fonts:** Global CSS tokens, local `@font-face` support, and optional Google Fonts.
* **Motion & Dynamic Content:** Entrance animations with `prefers-reduced-motion` support, Dynamic Post Title, and Dynamic Post Grid widgets.

== External services ==

This plugin can optionally connect to external services only when specific blocks or opt-in settings are used:

1. **Google Maps**
   * **What it is used for:** When you add a Map block to a page, it embeds an interactive map via an iframe from `https://maps.google.com/maps`.
   * **What data is sent and when:** Whenever a visitor views a page containing a Map block, their browser requests the map embed from Google Maps, transmitting the configured location query, zoom level, map type, and standard HTTP request data (such as IP address and User-Agent).
   * **Service provider:** Google LLC — [Terms of Service](https://policies.google.com/terms), [Privacy Policy](https://policies.google.com/privacy).

2. **Google Fonts (Optional, Disabled by Default)**
   * **What it is used for:** Loads web font stylesheets from `https://fonts.googleapis.com` only if the site administrator explicitly enables the Google Fonts opt-in setting in CheemaForge Fonts settings.
   * **What data is sent and when:** Only when enabled by the administrator, a visitor's browser requests the configured font CSS from Google Fonts, sending standard HTTP request data (such as IP address and User-Agent). When disabled (the default), no requests are made to Google Fonts.
   * **Service provider:** Google LLC — [Terms of Service](https://policies.google.com/terms), [Privacy Policy](https://policies.google.com/privacy).

== Installation ==

1. Upload `cheemaforge-1.0.0.zip` via **Plugins > Add New > Upload Plugin** in WordPress.
2. Activate the plugin.
3. Open **CheemaForge** in the WordPress admin menu to create pages, headers, and footers.

== Changelog ==

= 1.0.0 =
* Production release: GPL-2.0 LICENSE, WordPress readme.txt, admin-bar sticky header offset fix, and release packager.

= 0.7.0 =
* Added Template JSON import, Dynamic Post Title & Post Grid widgets, and `package.ps1`.

= 0.6.0 =
* Added entrance animations, Font Manager, and Template delete/export.

= 0.5.0 =
* Added Sticky/Transparent headers, mobile menu toggle, and Reusable Templates.