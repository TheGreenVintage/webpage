import Post from "@/components/Post";
import { generateStaticParamsForLocale } from "@/lib/blog";
import { generateMetadataByLocale } from "@/lib/generateMetadata";
import imgproxyLoader from "@/lib/imgproxyLoader";
import { es as locale } from "@/lib/locale";
import { nl, np } from "@/lib/navigation";
import { loader as postLoader } from "@/loaders/post";
import { postTranslations } from "@/loaders/translations";
import { notFound, permanentRedirect } from "next/navigation";

type Props = {
  params: Promise<{
    year: string;
    month: string;
    day: string;
    slug: string;
  }>;
};

// Although we precompute the static paths, we still need to set this to true
// because new blog posts can be created after the build.
export const dynamicParams = true;

export async function generateStaticParams() {
  return generateStaticParamsForLocale(locale);
}

export async function generateMetadata(props: Props) {
  const params = await props.params;
  const data = await postLoader(locale, params.slug);

  if (!data) return;

  const { post } = data;

  const p = np(locale);
  const tail = p(post.date || post.publishedAt, params.slug, true);

  const metaTitle = post.meta_title;
  const metaDescription = post.meta_description;

  return generateMetadataByLocale({
    locale,
    section: "blog",
    tail,
    subtitle: post.title,
    metaTitle,
    metaDescription,
    includeCompanyName: false,
    translations: await postTranslations(post.documentId),
    twitterImage: {
      url: imgproxyLoader({
        src: `${tail}/twitter-image`,
        width: 1200,
        format: "png",
      }),
      width: 1200,
      height: 630,
    },
    openGraphImage: {
      url: imgproxyLoader({
        src: `${tail}/opengraph-image`,
        width: 1200,
        format: "png",
      }),
      width: 1200,
      height: 630,
    },
  });
}

export default async function Page(props: Props) {
  const params = await props.params;
  const data = await postLoader(locale, params.slug);

  if (!data) notFound();

  const { post, recent, related } = data;

  // The post is found by its slug, so any other date is a duplicate URL.
  const path = np(locale)(post.date || post.publishedAt, params.slug);
  const { year, month, day, slug } = params;

  if (path !== `${nl(locale)("blog")}/${year}/${month}/${day}/${slug}`)
    permanentRedirect(path);

  return <Post locale={locale} post={post} recent={recent} related={related} />;
}
