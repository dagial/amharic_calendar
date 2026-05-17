{
    "name": "Amharic Calendar",
    "version": "18.0.1.0.0",
    "category": "Localization",
    "summary": "Use the Ethiopian Amharic calendar in Odoo date and datetime fields.",
    "description": """
Amharic Calendar adds Ethiopian calendar support to Odoo's web date and datetime picker.

The module helps Amharic-speaking teams view and select dates using familiar Ethiopian
month names, while keeping the standard Gregorian date values stored safely in Odoo.

Key features:
- Ethiopian calendar display for Odoo date and datetime pickers.
- Amharic month labels and localized calendar navigation.
- Gregorian date compatibility for existing Odoo records and reports.
- Lightweight backend asset patch with no extra configuration required.

This module is provided free of charge.
""",
    "author": "Dagem Alemayehu",
    "depends": ["web"],
    "assets": {
        "web.assets_backend": [
            "amharic_calendar/static/src/js/ethiopian_calendar_new.js",
            "amharic_calendar/static/src/js/datetime_picker_patch.js",
            "amharic_calendar/static/src/xml/datetime_picker_patch.xml",
        ],
    },
    "images": [
        "static/description/images/Calendar_amharic_view.png",
        "static/description/images/calendar_gregorian_view.png",
        "static/description/images/Calendar_how_the_data_is_stored.png",
    ],
    "installable": True,
    "application": True,
    "license": "LGPL-3",
}
