#!/usr/bin/env python3
"""Generate the dataset the Looker Studio automation is verified against.

Writes one CSV per table to ./csv and the same tables as one sheet each to
./looker-studio-dataset.xlsx. The output is the same on every run.
"""

import csv
import math
import random
import statistics
from datetime import date, datetime, time, timedelta
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Font

# The range reaches past today on purpose: relative date ranges ("last 28
# days", "previous year") keep finding rows for months after the import.
FIRST_DAY = date(2025, 1, 1)
LAST_DAY = date(2027, 6, 30)

PERCENT = "0.00%"

HERE = Path(__file__).resolve().parent


def main():
    tables = {
        "orders": orders(),
        "web_traffic": web_traffic(),
        "kpi_targets": kpi_targets(),
        "stock_prices": stock_prices(),
        "user_flows": user_flows(),
        "funnel": funnel(),
        "project_tasks": project_tasks(),
        "shipping_routes": shipping_routes(),
        "score_stats": score_stats(),
        "pnl_steps": pnl_steps(),
    }
    write_csvs(tables)
    write_workbook(tables)
    for name, table in tables.items():
        print(f"{name}: {len(table['rows'])} rows x {len(table['columns'])} columns")


def orders():
    rng = random.Random(1)
    columns = [
        "Order ID", "Order Date", "Order Datetime",
        "Region", "Country", "Country Code", "State", "State Code", "City",
        "Lat Long", "Latitude", "Longitude",
        "Channel", "Segment", "Payment Method",
        "Category", "Category JA", "Subcategory", "Product",
        "Is Member", "Is Returned",
        "Quantity", "Unit Price", "Discount Rate", "Sales", "Cost", "Profit",
        "Shipping Days", "Handling Seconds", "Rating", "Customer Age",
        "Product URL", "Image URL",
    ]
    products = product_catalog(rng)
    rows = []
    for day in days():
        for _ in range(orders_on(day, rng)):
            city = rng.choices(CITIES, weights=[c["weight"] for c in CITIES])[0]
            product = rng.choices(products, weights=[p["weight"] for p in products])[0]
            quantity = rng.choices([1, 2, 3, 4, 5, 8, 12], weights=[40, 25, 12, 8, 6, 5, 4])[0]
            discount = rng.choices([0, 0.05, 0.1, 0.2, 0.3, 0.5], weights=[45, 15, 18, 12, 7, 3])[0]
            sales = round(product["price"] * quantity * (1 - discount), 2)
            cost = round(product["price"] * quantity * product["cost_ratio"], 2)
            minute = rng.randrange(24 * 60) if rng.random() < 0.2 else int(rng.gauss(14 * 60, 180)) % (24 * 60)
            rows.append([
                f"ORD-{len(rows) + 1:06d}",
                day,
                datetime.combine(day, time(minute // 60, minute % 60, rng.randrange(60))),
                city["region"], city["country"], city["country_code"],
                city["state"], city["state_code"], city["city"],
                f"{city['lat']},{city['lng']}", city["lat"], city["lng"],
                rng.choices(CHANNELS, weights=[50, 25, 15, 10])[0],
                rng.choices(SEGMENTS, weights=[55, 30, 15])[0],
                rng.choices(PAYMENT_METHODS, weights=[50, 20, 20, 10])[0],
                product["category"], CATEGORY_JA[product["category"]],
                product["subcategory"], product["name"],
                rng.random() < 0.4,
                rng.random() < 0.06,
                quantity, product["price"], discount, sales, cost, round(sales - cost, 2),
                rng.choices([1, 2, 3, 4, 5, 7, 10, 14], weights=[10, 25, 25, 15, 10, 8, 5, 2])[0],
                int(rng.lognormvariate(8.5, 0.7)),
                # Blank on purpose: missing values are a case charts must handle.
                None if rng.random() < 0.15 else rng.choices([1, 2, 3, 4, 5], weights=[4, 6, 15, 35, 40])[0],
                max(18, min(85, int(rng.gauss(41, 13)))),
                f"https://example.com/products/{product['slug']}",
                f"https://picsum.photos/seed/{product['slug']}/120/80",
            ])
    return {
        "columns": columns,
        "rows": rows,
        "formats": {"Discount Rate": PERCENT},
    }


def web_traffic():
    rng = random.Random(2)
    columns = [
        "Date", "Channel", "Device",
        "Sessions", "Users", "New Users", "Pageviews", "Conversions",
        "Revenue", "Ad Cost", "Bounce Rate", "Avg Session Seconds",
    ]
    rows = []
    for day in days():
        for channel in TRAFFIC_CHANNELS:
            # A hole in one series, so "missing data" options have something to act on.
            if channel["name"] == "Email" and date(2026, 9, 7) <= day <= date(2026, 9, 20):
                continue
            for device, share in DEVICES:
                sessions = max(1, int(channel["sessions"] * share * growth(day) * weekly(day) * rng.uniform(0.8, 1.2)))
                users = max(1, int(sessions * rng.uniform(0.7, 0.9)))
                conversions = int(sessions * channel["conversion"] * rng.uniform(0.6, 1.4))
                rows.append([
                    day, channel["name"], device,
                    sessions, users, int(users * rng.uniform(0.3, 0.6)),
                    int(sessions * rng.uniform(2.0, 4.5)), conversions,
                    round(conversions * rng.uniform(40, 90), 2),
                    round(sessions * channel["cost_per_session"] * rng.uniform(0.8, 1.2), 2),
                    round(min(0.95, max(0.1, rng.gauss(channel["bounce"], 0.05))), 4),
                    int(rng.gauss(150, 40)),
                ])
    return {"columns": columns, "rows": rows, "formats": {"Bounce Rate": PERCENT}}


def kpi_targets():
    rng = random.Random(3)
    columns = [
        "Month", "Region",
        "Revenue", "Revenue Target", "Revenue Previous Year",
        "Range Low", "Range Mid", "Range High",
        "NPS", "NPS Target", "Achievement Rate",
    ]
    rows = []
    for month in months():
        for region, base in [("APAC", 420_000), ("EMEA", 310_000), ("AMER", 380_000)]:
            target = round(base * growth(month), -3)
            revenue = round(target * rng.uniform(0.75, 1.2), 2)
            rows.append([
                month, region,
                revenue, target, round(target * rng.uniform(0.7, 0.9), 2),
                round(target * 0.6, -3), round(target * 0.9, -3), round(target * 1.3, -3),
                int(rng.gauss(35, 12)), 40, round(revenue / target, 4),
            ])
    return {"columns": columns, "rows": rows, "formats": {"Achievement Rate": PERCENT}}


def stock_prices():
    rng = random.Random(4)
    columns = ["Date", "Ticker", "Open", "High", "Low", "Close", "Volume"]
    rows = []
    for ticker, start, drift in [("ALFA", 120.0, 0.0006), ("BRVO", 48.0, -0.0002), ("CHRL", 310.0, 0.0003)]:
        close = start
        for day in days():
            if day.weekday() >= 5:
                continue
            open_ = round(close * (1 + rng.gauss(0, 0.004)), 2)
            close = round(open_ * (1 + rng.gauss(drift, 0.015)), 2)
            high = round(max(open_, close) * (1 + abs(rng.gauss(0, 0.006))), 2)
            low = round(min(open_, close) * (1 - abs(rng.gauss(0, 0.006))), 2)
            rows.append([day, ticker, open_, high, low, close, int(rng.lognormvariate(13, 0.5))])
    return {"columns": columns, "rows": rows, "formats": {}}


def user_flows():
    rng = random.Random(5)
    columns = ["Month", "Source", "Landing Page", "Outcome", "Users"]
    landings = [("Home", 30), ("Product", 35), ("Campaign", 15), ("Blog", 12), ("Pricing", 8)]
    outcomes = [("Purchase", 8), ("Signup", 14), ("Add to Cart", 18), ("Bounce", 60)]
    rows = []
    for month in months():
        for channel in TRAFFIC_CHANNELS:
            for landing, landing_share in landings:
                for outcome, outcome_share in outcomes:
                    users = int(
                        channel["sessions"] * 30 * growth(month)
                        * landing_share / 100 * outcome_share / 100 * rng.uniform(0.6, 1.4)
                    )
                    rows.append([month, channel["name"], landing, outcome, users])
    return {"columns": columns, "rows": rows, "formats": {}}


def funnel():
    rng = random.Random(6)
    columns = ["Month", "Channel", "Stage", "Stage Order", "Users"]
    stages = ["Visit", "Product View", "Add to Cart", "Checkout", "Purchase"]
    rows = []
    for month in months():
        for channel in TRAFFIC_CHANNELS:
            users = int(channel["sessions"] * 30 * growth(month))
            for order, stage in enumerate(stages, start=1):
                rows.append([month, channel["name"], stage, order, users])
                users = int(users * rng.uniform(0.35, 0.65))
    return {"columns": columns, "rows": rows, "formats": {}}


def project_tasks():
    rng = random.Random(7)
    columns = [
        "Project", "Phase", "Task", "Owner", "Team", "Status",
        "Start Date", "End Date", "Start Datetime", "End Datetime",
        "Progress", "Budget",
    ]
    phases = [
        ("Discovery", ["Kickoff", "Research", "Requirements"]),
        ("Design", ["Wireframes", "Visual design", "Design review"]),
        ("Build", ["Backend", "Frontend", "Integration"]),
        ("Launch", ["QA", "Rollout", "Retrospective"]),
    ]
    owners = [("Aiko", "Product"), ("Ben", "Engineering"), ("Chloe", "Design"), ("Daichi", "Engineering"), ("Emma", "Marketing")]
    rows = []
    for index, project in enumerate(["Atlas", "Borealis", "Cascade", "Delta", "Evergreen", "Fjord"]):
        cursor = date(2026, 6, 1) + timedelta(days=index * 35)
        for phase, tasks in phases:
            for task in tasks:
                start = cursor + timedelta(days=rng.randrange(0, 4))
                end = start + timedelta(days=rng.randrange(5, 25))
                owner, team = rng.choice(owners)
                rows.append([
                    project, phase, task, owner, team, status_on(start, end),
                    start, end,
                    datetime.combine(start, time(9, 0)), datetime.combine(end, time(18, 0)),
                    progress_on(start, end), rng.randrange(5, 80) * 1000,
                ])
                cursor = end - timedelta(days=rng.randrange(0, 4))
    return {"columns": columns, "rows": rows, "formats": {"Progress": PERCENT}}


def shipping_routes():
    rng = random.Random(8)
    columns = [
        "Route", "Mode", "Carrier",
        "Origin City", "Origin Country", "Origin Lat Long",
        "Destination City", "Destination Country", "Destination Lat Long",
        "Shipments", "Weight Kg", "Distance Km", "Transit Days",
    ]
    hubs = [c for c in CITIES if c["city"] in ("Tokyo", "Singapore", "London", "New York", "São Paulo")]
    rows = []
    for hub in hubs:
        for city in CITIES:
            if city is hub or rng.random() < 0.45:
                continue
            distance = distance_km(hub, city)
            mode = "Road" if distance < 1500 and hub["country"] == city["country"] else rng.choice(["Air", "Sea"])
            speed = {"Air": 6000, "Sea": 700, "Road": 600}[mode]
            rows.append([
                f"{hub['city']} → {city['city']}", mode, rng.choice(["Kestrel", "Northwind", "Pelican"]),
                hub["city"], hub["country"], f"{hub['lat']},{hub['lng']}",
                city["city"], city["country"], f"{city['lat']},{city['lng']}",
                rng.randrange(20, 900), rng.randrange(500, 60_000),
                round(distance), max(1, math.ceil(distance / speed)),
            ])
    return {"columns": columns, "rows": rows, "formats": {}}


def score_stats():
    rng = random.Random(9)
    columns = ["Quarter", "Team", "Responses", "Min", "Q1", "Median", "Q3", "Max", "Mean"]
    rows = []
    for quarter in [m for m in months() if m.month in (1, 4, 7, 10)]:
        for team, center, spread in [
            ("Support", 72, 12), ("Sales", 65, 18), ("Engineering", 78, 9), ("Design", 81, 7),
            ("Marketing", 68, 14), ("Finance", 74, 10), ("Operations", 60, 20), ("HR", 76, 11),
        ]:
            scores = sorted(max(0, min(100, rng.gauss(center, spread))) for _ in range(rng.randrange(40, 120)))
            q1, median, q3 = statistics.quantiles(scores, n=4)
            rows.append([
                quarter, team, len(scores),
                round(scores[0], 1), round(q1, 1), round(median, 1), round(q3, 1), round(scores[-1], 1),
                round(statistics.fmean(scores), 1),
            ])
    return {"columns": columns, "rows": rows, "formats": {}}


def pnl_steps():
    rng = random.Random(10)
    columns = ["Fiscal Year", "Step Order", "Step", "Kind", "Amount"]
    steps = [
        ("Product revenue", "increase", 5_200_000), ("Service revenue", "increase", 1_400_000),
        ("Cost of goods", "decrease", -2_900_000), ("Salaries", "decrease", -1_600_000),
        ("Marketing", "decrease", -700_000), ("Rent and utilities", "decrease", -300_000),
        ("Other income", "increase", 150_000), ("Taxes", "decrease", -380_000),
    ]
    rows = []
    for year in ("FY2025", "FY2026", "FY2027"):
        for order, (step, kind, amount) in enumerate(steps, start=1):
            rows.append([year, order, step, kind, round(amount * rng.uniform(0.85, 1.2), -3)])
    return {"columns": columns, "rows": rows, "formats": {}}


def write_csvs(tables):
    folder = HERE / "csv"
    folder.mkdir(exist_ok=True)
    for name, table in tables.items():
        with open(folder / f"{name}.csv", "w", newline="", encoding="utf-8") as file:
            writer = csv.writer(file)
            writer.writerow(table["columns"])
            for row in table["rows"]:
                writer.writerow([csv_value(value) for value in row])


def csv_value(value):
    if value is None:
        return ""
    if isinstance(value, bool):
        return "TRUE" if value else "FALSE"
    if isinstance(value, datetime):
        return value.strftime("%Y-%m-%d %H:%M:%S")
    return value


def write_workbook(tables):
    workbook = Workbook()
    workbook.remove(workbook.active)
    for name, table in tables.items():
        sheet = workbook.create_sheet(name)
        sheet.append(table["columns"])
        for cell in sheet[1]:
            cell.font = Font(name="Arial", bold=True)
        sheet.freeze_panes = "A2"
        for row in table["rows"]:
            sheet.append(row)
        for column, number_format in table["formats"].items():
            index = table["columns"].index(column) + 1
            for (cell,) in sheet.iter_rows(min_row=2, min_col=index, max_col=index):
                cell.number_format = number_format
    workbook.save(HERE / "looker-studio-dataset.xlsx")


def days():
    return [FIRST_DAY + timedelta(days=offset) for offset in range((LAST_DAY - FIRST_DAY).days + 1)]


def months():
    return [day for day in days() if day.day == 1]


def orders_on(day, rng):
    season = 1.35 if day.month in (11, 12) else 0.85 if day.month in (1, 2) else 1.0
    return max(1, int(rng.gauss(15 * growth(day) * weekly(day) * season, 3)))


def growth(day):
    return 1 + 0.35 * (day - FIRST_DAY).days / 365


def weekly(day):
    return 0.75 if day.weekday() >= 5 else 1.05


def status_on(start, end):
    today = date(2026, 12, 1)
    if end < today:
        return "Done"
    if start > today:
        return "Planned"
    return "In progress"


def progress_on(start, end):
    today = date(2026, 12, 1)
    if end < today:
        return 1.0
    if start > today:
        return 0.0
    return round((today - start).days / max(1, (end - start).days), 2)


def distance_km(a, b):
    lat1, lng1, lat2, lng2 = map(math.radians, (a["lat"], a["lng"], b["lat"], b["lng"]))
    h = math.sin((lat2 - lat1) / 2) ** 2 + math.cos(lat1) * math.cos(lat2) * math.sin((lng2 - lng1) / 2) ** 2
    return 2 * 6371 * math.asin(math.sqrt(h))


def product_catalog(rng):
    products = []
    for category, subcategories in CATALOG.items():
        for subcategory, (low, high) in subcategories.items():
            for number in range(1, 5):
                name = f"{subcategory} {'ABCD'[number - 1]}{rng.randrange(100, 999)}"
                products.append({
                    "category": category,
                    "subcategory": subcategory,
                    "name": name,
                    "slug": name.lower().replace(" ", "-"),
                    "price": round(rng.uniform(low, high), 2),
                    # Above 1 for a few products, so profit goes negative.
                    "cost_ratio": round(rng.uniform(0.45, 0.8) if rng.random() < 0.9 else rng.uniform(0.9, 1.1), 2),
                    "weight": rng.lognormvariate(0, 0.9),
                })
    return products


def city(region, country, country_code, state, state_code, name, lat, lng, weight):
    return {
        "region": region, "country": country, "country_code": country_code,
        "state": state, "state_code": state_code, "city": name,
        "lat": lat, "lng": lng, "weight": weight,
    }


CITIES = [
    city("APAC", "Japan", "JP", "Tokyo", "JP-13", "Tokyo", 35.6762, 139.6503, 14),
    city("APAC", "Japan", "JP", "Osaka", "JP-27", "Osaka", 34.6937, 135.5023, 7),
    city("APAC", "Japan", "JP", "Aichi", "JP-23", "Nagoya", 35.1815, 136.9066, 4),
    city("APAC", "Japan", "JP", "Fukuoka", "JP-40", "Fukuoka", 33.5902, 130.4017, 3),
    city("APAC", "Japan", "JP", "Hokkaido", "JP-01", "Sapporo", 43.0618, 141.3545, 2),
    city("APAC", "South Korea", "KR", "Seoul", "KR-11", "Seoul", 37.5665, 126.9780, 4),
    city("APAC", "Singapore", "SG", "Central Singapore", "SG-01", "Singapore", 1.3521, 103.8198, 3),
    city("APAC", "India", "IN", "Maharashtra", "IN-MH", "Mumbai", 19.0760, 72.8777, 4),
    city("APAC", "India", "IN", "Karnataka", "IN-KA", "Bengaluru", 12.9716, 77.5946, 3),
    city("APAC", "Australia", "AU", "New South Wales", "AU-NSW", "Sydney", -33.8688, 151.2093, 4),
    city("APAC", "Australia", "AU", "Victoria", "AU-VIC", "Melbourne", -37.8136, 144.9631, 3),
    city("EMEA", "United Kingdom", "GB", "England", "GB-ENG", "London", 51.5074, -0.1278, 8),
    city("EMEA", "United Kingdom", "GB", "England", "GB-ENG", "Manchester", 53.4808, -2.2426, 2),
    city("EMEA", "Germany", "DE", "Berlin", "DE-BE", "Berlin", 52.5200, 13.4050, 4),
    city("EMEA", "Germany", "DE", "Bavaria", "DE-BY", "Munich", 48.1351, 11.5820, 3),
    city("EMEA", "France", "FR", "Île-de-France", "FR-IDF", "Paris", 48.8566, 2.3522, 5),
    city("EMEA", "France", "FR", "Auvergne-Rhône-Alpes", "FR-ARA", "Lyon", 45.7640, 4.8357, 2),
    city("EMEA", "South Africa", "ZA", "Gauteng", "ZA-GP", "Johannesburg", -26.2041, 28.0473, 2),
    city("AMER", "United States", "US", "New York", "US-NY", "New York", 40.7128, -74.0060, 10),
    city("AMER", "United States", "US", "California", "US-CA", "Los Angeles", 34.0522, -118.2437, 7),
    city("AMER", "United States", "US", "Illinois", "US-IL", "Chicago", 41.8781, -87.6298, 4),
    city("AMER", "United States", "US", "Texas", "US-TX", "Houston", 29.7604, -95.3698, 3),
    city("AMER", "United States", "US", "Washington", "US-WA", "Seattle", 47.6062, -122.3321, 3),
    city("AMER", "Canada", "CA", "Ontario", "CA-ON", "Toronto", 43.6532, -79.3832, 4),
    city("AMER", "Canada", "CA", "British Columbia", "CA-BC", "Vancouver", 49.2827, -123.1207, 2),
    city("AMER", "Mexico", "MX", "Mexico City", "MX-CMX", "Mexico City", 19.4326, -99.1332, 3),
    city("AMER", "Brazil", "BR", "São Paulo", "BR-SP", "São Paulo", -23.5505, -46.6333, 4),
    city("AMER", "Brazil", "BR", "Rio de Janeiro", "BR-RJ", "Rio de Janeiro", -22.9068, -43.1729, 2),
]

CHANNELS = ["Online", "Store", "Partner", "Phone"]
SEGMENTS = ["Consumer", "Corporate", "Small Business"]
PAYMENT_METHODS = ["Credit Card", "Bank Transfer", "Mobile Pay", "Invoice"]

# Subcategory -> the price range its products fall in.
CATALOG = {
    "Electronics": {"Laptop": (600, 2400), "Phone": (300, 1300), "Headphones": (40, 400)},
    "Furniture": {"Chair": (60, 700), "Desk": (150, 1200), "Shelf": (40, 350)},
    "Office Supplies": {"Paper": (4, 30), "Pen": (1, 25), "Binder": (3, 20)},
    "Grocery": {"Coffee": (6, 40), "Tea": (4, 30), "Snack": (2, 15)},
    "Apparel": {"Jacket": (50, 400), "Shoes": (40, 250), "Bag": (25, 300)},
}

CATEGORY_JA = {
    "Electronics": "家電",
    "Furniture": "家具",
    "Office Supplies": "文具",
    "Grocery": "食品",
    "Apparel": "衣料",
}

TRAFFIC_CHANNELS = [
    {"name": "Organic Search", "sessions": 900, "conversion": 0.030, "bounce": 0.45, "cost_per_session": 0.0},
    {"name": "Paid Search", "sessions": 500, "conversion": 0.045, "bounce": 0.40, "cost_per_session": 0.9},
    {"name": "Social", "sessions": 400, "conversion": 0.015, "bounce": 0.62, "cost_per_session": 0.5},
    {"name": "Email", "sessions": 200, "conversion": 0.060, "bounce": 0.35, "cost_per_session": 0.1},
    {"name": "Direct", "sessions": 350, "conversion": 0.035, "bounce": 0.48, "cost_per_session": 0.0},
    {"name": "Referral", "sessions": 150, "conversion": 0.025, "bounce": 0.52, "cost_per_session": 0.0},
]

DEVICES = [("mobile", 0.55), ("desktop", 0.38), ("tablet", 0.07)]


if __name__ == "__main__":
    main()
