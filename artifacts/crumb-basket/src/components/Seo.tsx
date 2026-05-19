import { useEffect } from "react";

interface SeoProps {
  title: string;
  description: string;
  path?: string;
  ogImage?: string;
  schema?: Record<string, any>;
}

const SITE_URL = "https://thecrumbbasket.org";

export function Seo({
  title,
  description,
  path = "/",
  ogImage = `${SITE_URL}/opengraph.jpg`,
  schema,
}: SeoProps) {
  useEffect(() => {
    // Update document title
    document.title = title;

    // Helper to set meta tags
    const setMetaTag = (selector: string, attribute: string, value: string) => {
      let element = document.querySelector(selector);
      if (!element) {
        element = document.createElement("meta");
        const attrName = selector.includes("name=") ? "name" : "property";
        const attrValue = selector.match(/["'](.*?)["']/)?.[1] || "";
        element.setAttribute(attrName, attrValue);
        document.head.appendChild(element);
      }
      element.setAttribute(attribute, value);
    };

    const setLinkTag = (rel: string, href: string) => {
      let element = document.querySelector(`link[rel="${rel}"]`);
      if (!element) {
        element = document.createElement("link");
        element.setAttribute("rel", rel);
        document.head.appendChild(element);
      }
      element.setAttribute("href", href);
    };

    // Indexing directives
    setMetaTag('meta[name="robots"]', "content", "index, follow");
    setMetaTag('meta[name="googlebot"]', "content", "index, follow");

    // Standard meta
    setMetaTag('meta[name="description"]', "content", description);

    // Open Graph
    setMetaTag('meta[property="og:title"]', "content", title);
    setMetaTag('meta[property="og:description"]', "content", description);
    setMetaTag('meta[property="og:url"]', "content", `${SITE_URL}${path}`);
    setMetaTag('meta[property="og:image"]', "content", ogImage);
    setMetaTag('meta[property="og:type"]', "content", "website");

    // Twitter Card
    setMetaTag('meta[name="twitter:card"]', "content", "summary_large_image");
    setMetaTag('meta[name="twitter:title"]', "content", title);
    setMetaTag('meta[name="twitter:description"]', "content", description);
    setMetaTag('meta[name="twitter:image"]', "content", ogImage);

    // Canonical
    setLinkTag("canonical", `${SITE_URL}${path}`);

    // JSON-LD Schema
    let scriptTag = document.querySelector('script[type="application/ld+json"]');
    if (schema) {
      if (!scriptTag) {
        scriptTag = document.createElement("script");
        scriptTag.setAttribute("type", "application/ld+json");
        document.head.appendChild(scriptTag);
      }
      scriptTag.textContent = JSON.stringify(schema);
    } else if (scriptTag) {
      scriptTag.remove();
    }

  }, [title, description, path, ogImage, schema]);

  return null;
}
