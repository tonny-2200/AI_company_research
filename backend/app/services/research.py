import asyncio
import os
from dataclasses import dataclass, field
from urllib.parse import urlparse

from crawl4ai import AsyncWebCrawler, BrowserConfig, CrawlerRunConfig, CacheMode
from duckduckgo_search import DDGS


@dataclass
class VisitedSource:
    url: str
    title: str
    snippet: str = ""
    status: str = "success"  # success | failed


@dataclass
class ResearchResult:
    combined_content: str
    sources: list[VisitedSource] = field(default_factory=list)


def _normalize_url(url: str) -> str:
    if not url.startswith(("http://", "https://")):
        return f"https://{url}"
    return url


def _search_company_urls(company_name: str, company_url: str, max_results: int = 4) -> list[dict]:
    """Search the web for articles and pages about the company."""
    queries = [
        f'"{company_name}" company overview',
        f'"{company_name}" news funding growth',
        f'"{company_name}" products services',
    ]
    found: list[dict] = []
    seen_urls: set[str] = set()
    company_domain = urlparse(_normalize_url(company_url)).netloc

    try:
        with DDGS() as ddgs:
            for query in queries:
                try:
                    for r in ddgs.text(query, max_results=max_results):
                        href = r.get("href", "")
                        if not href or href in seen_urls:
                            continue
                        domain = urlparse(href).netloc
                        domain_count = sum(
                            1 for f in found if urlparse(f["url"]).netloc == domain
                        )
                        if domain_count >= 2 and domain != company_domain:
                            continue
                        seen_urls.add(href)
                        found.append({
                            "url": href,
                            "title": r.get("title", href),
                            "snippet": r.get("body", ""),
                        })
                except Exception:
                    continue
    except Exception:
        pass

    return found[: max_results * 2]


async def gather_company_research(
    company_name: str,
    company_url: str,
    on_source=None,
) -> ResearchResult:
    """
    Search the web for company info, crawl multiple pages with crawl4ai,
    and return combined content plus the list of visited sources.
    """
    company_url = _normalize_url(company_url)
    max_pages = int(os.getenv("MAX_CRAWL_PAGES", "6"))

    search_results = _search_company_urls(company_name, company_url)
    urls_to_crawl: list[tuple[str, str]] = [(company_url, f"{company_name} (official site)")]

    for r in search_results:
        if r["url"] != company_url:
            urls_to_crawl.append((r["url"], r.get("title", r["url"])))

    urls_to_crawl = urls_to_crawl[:max_pages]
    sources: list[VisitedSource] = []
    content_blocks: list[str] = []

    crawl_config = CrawlerRunConfig(
        cache_mode=CacheMode.BYPASS,
        word_count_threshold=10,
        excluded_tags=["nav", "footer", "header", "aside", "script", "style"],
        remove_overlay_elements=True,
    )
    browser_config = BrowserConfig(headless=True, verbose=False)

    async with AsyncWebCrawler(config=browser_config) as crawler:
        for url, fallback_title in urls_to_crawl:
            try:
                result = await crawler.arun(url=url, config=crawl_config)
                if result.success and result.markdown:
                    page_title = (result.metadata or {}).get("title") or fallback_title
                    markdown = result.markdown.strip()
                    snippet = markdown[:300].replace("\n", " ")
                    source = VisitedSource(
                        url=url,
                        title=page_title,
                        snippet=snippet,
                        status="success",
                    )
                    content_blocks.append(
                        f"--- Source: {page_title} ---\nURL: {url}\n\n{markdown[:8000]}"
                    )
                else:
                    source = VisitedSource(
                        url=url,
                        title=fallback_title,
                        snippet="Could not extract content",
                        status="failed",
                    )
            except Exception as exc:
                source = VisitedSource(
                    url=url,
                    title=fallback_title,
                    snippet=str(exc)[:200],
                    status="failed",
                )

            sources.append(source)
            if on_source:
                await on_source(source)

            await asyncio.sleep(0.5)

    if not content_blocks:
        content_blocks.append(
            f"[Limited web content retrieved for {company_name}. "
            f"Company URL: {company_url}. Use company name and general knowledge.]"
        )

    combined = "\n\n".join(content_blocks)
    max_chars = int(os.getenv("MAX_RESEARCH_CHARS", "40000"))
    if len(combined) > max_chars:
        combined = combined[:max_chars] + "\n...[truncated]"

    return ResearchResult(combined_content=combined, sources=sources)
