"""
NIRF Scraper — National Institutional Ranking Framework
Sources:
  - Wikipedia NIRF tables (live HTML). Empty scrape fails the run.

Data extracted per institution:
  - nirf_rank
  - nirf_category
"""
import logging
import re
from typing import List
import argparse
import asyncio

from .base_scraper import BaseScraper, ScrapeResult

logger = logging.getLogger(__name__)

# Mapping of NIRF institution names → our college short names
NIRF_NAME_MAP = {
    "Indian Institute of Technology Bombay": "IIT Bombay",
    "IIT Bombay": "IIT Bombay",
    "Indian Institute of Technology Delhi": "IIT Delhi",
    "IIT Delhi": "IIT Delhi",
    "Indian Institute of Technology Madras": "IIT Madras",
    "IIT Madras": "IIT Madras",
    "Indian Institute of Technology Kanpur": "IIT Kanpur",
    "IIT Kanpur": "IIT Kanpur",
    "Indian Institute of Technology Kharagpur": "IIT Kharagpur",
    "IIT Kharagpur": "IIT Kharagpur",
    "Indian Institute of Technology Roorkee": "IIT Roorkee",
    "IIT Roorkee": "IIT Roorkee",
    "Indian Institute of Technology Guwahati": "IIT Guwahati",
    "IIT Guwahati": "IIT Guwahati",
    "Indian Institute of Technology Hyderabad": "IIT Hyderabad",
    "IIT Hyderabad": "IIT Hyderabad",
    "Indian Institute of Technology (BHU)": "IIT (BHU)",
    "IIT (BHU)": "IIT (BHU)",
    "Birla Institute of Technology and Science": "BITS Pilani",
    "National Institute of Technology Trichy": "NIT Trichy",
    "NIT Trichy": "NIT Trichy",
    "Jadavpur University": "Jadavpur University",
    "MANIPAL Academy of Higher Education": "Manipal",
    "Indian Institute of Technology (ISM) Dhanbad": "IIT ISM Dhanbad",
    "Indian School of Mines": "IIT ISM Dhanbad",
    "Vellore Institute of Technology": "VIT Vellore",
    "SRM Institute of Science and Technology": "SRM Chennai",
    "Amity University": "Amity University",
    "Christ University": "Christ University",
    "Symbiosis International University": "Symbiosis Pune",
    "The University of Delhi": "Delhi University",
    "University of Hyderabad": "University of Hyderabad",
}

class NIRFScraper(BaseScraper):
    SOURCE_NAME = "nirf"
    WIKI_URL = "https://en.wikipedia.org/wiki/National_Institutional_Ranking_Framework"

    def _fuzzy_match(self, nirf_name: str) -> str:
        # We don't have DB in dry-run necessarily, so we just return the mapped string or original
        our_name = NIRF_NAME_MAP.get(nirf_name)
        if our_name:
            return our_name

        nirf_lower = nirf_name.lower()
        for k, v in NIRF_NAME_MAP.items():
            if k.lower() in nirf_lower or nirf_lower in k.lower():
                return v

        return nirf_name

    def _parse_wikipedia(self, html: str) -> List[dict]:
        try:
            from bs4 import BeautifulSoup
            soup = BeautifulSoup(html, "html.parser")
            tables = soup.find_all('table', {'class': 'wikitable'})
            rows = []
            
            categories_map = {
                "engineering": "engineering",
                "management": "management",
                "medical": "medical",
                "law": "law",
                "overall": "overall",
            }

            for t in tables:
                headline = t.find_previous(class_="mw-headline")
                prev = t.find_previous(["h2", "h3", "h4"])
                heading = ""
                if headline:
                    heading = headline.get_text(" ", strip=True)
                elif prev:
                    heading = prev.get_text(" ", strip=True)
                heading = re.sub(r"\[.*?\]", "", heading).strip().lower()

                category = None
                for key, mapped in categories_map.items():
                    if heading.startswith(key):
                        category = mapped
                        break
                if not category:
                    continue
                for tr in t.find_all("tr")[1:]:
                    tds = tr.find_all(["td", "th"])
                    if len(tds) < 2:
                        continue
                    rank_text = re.sub(r"[^\d]", "", tds[0].get_text())
                    name = tds[1].get_text(" ", strip=True)
                    if not rank_text or not name:
                        continue
                    try:
                        rank = int(rank_text)
                    except ValueError:
                        continue
                    rows.append({
                        "rank": rank,
                        "name": name,
                        "category": category,
                    })
            return rows
        except Exception as e:
            logger.error(f"[NIRF] Wikipedia parse error: {e}")
            return []

    async def scrape(self) -> List[ScrapeResult]:
        results: List[ScrapeResult] = []
        
        logger.info(f"[NIRF] Scraping Wikipedia: {self.WIKI_URL}")
        try:
            wiki_headers = {
                "User-Agent": "IndiaLensBot/1.0 (research; contact@indialens.in; +https://indialens.in/bot)"
            }
            response = await self.get(self.WIKI_URL, headers=wiki_headers)
            rows = self._parse_wikipedia(response.text)
            
            if not rows:
                raise RuntimeError("Wikipedia NIRF scrape returned no ranking rows")
        except Exception as e:
            logger.error(f"[NIRF] Failed to fetch/parse wikipedia: {e}")
            raise

        for row in rows:
            mapped_name = self._fuzzy_match(row["name"])
            
            results.append(ScrapeResult(
                program_id=None,
                field_name="nirf_rank",
                raw_value=str(row["rank"]),
                parsed_value=float(row["rank"]),
                unit="RANK",
                source_url=self.WIKI_URL,
                metadata={"college_name": mapped_name, "category": row["category"]},
            ))
            results.append(ScrapeResult(
                program_id=None,
                field_name="nirf_category",
                raw_value=row["category"],
                parsed_value=None,
                unit="CATEGORY",
                source_url=self.WIKI_URL,
                metadata={"college_name": mapped_name, "category": row["category"]},
            ))

        logger.info(f"[NIRF] Total results extracted: {len(results)}")
        return results

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--dry-run', action='store_true', help='Print output instead of DB write')
    args = parser.parse_args()

    async def main():
        scraper = NIRFScraper(db=None, run_id="dry-run")
        async with scraper:
            results = await scraper.scrape()
            if args.dry_run:
                import json
                for r in results:
                    print(json.dumps(r.__dict__))

    asyncio.run(main())
