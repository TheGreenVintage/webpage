type Args = {
  name: string;
  description?: string | null;
  path: string;
  image?: string;
};

const domain = "https://www.thegreenvintage.com";

// Ratings are left out on purpose: they must come from real reviews that
// visitors can read on the page.
export default function serviceJsonLD({
  name,
  description,
  path,
  image,
}: Args) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    url: `${domain}${path}`,
    ...(description ? { description } : {}),
    ...(image ? { image } : {}),
    provider: {
      "@type": "Organization",
      name: "The Green Vintage Events",
      url: domain,
    },
  };
}
