import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectArticle, projectMetadata } from "@/components/project-article";
import { getProjects, translationParams } from "@/lib/content";

// A translated project, e.g. /projects/my-project/ko/ for projects/my-project.ko.mdx.
export const dynamicParams = false;

export async function generateStaticParams() {
  return translationParams(await getProjects());
}

async function findTranslation(slug: string, lang: string) {
  const project = (await getProjects()).find((p) => p.slug === slug);
  const version = project?.translations.find((t) => t.lang === lang);
  if (!project || !version) notFound();
  return { project, version };
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]/[lang]">): Promise<Metadata> {
  const { slug, lang } = await params;
  const { project, version } = await findTranslation(slug, lang);
  return projectMetadata(project, version);
}

export default async function TranslatedProjectPage({ params }: PageProps<"/projects/[slug]/[lang]">) {
  const { slug, lang } = await params;
  const { project, version } = await findTranslation(slug, lang);
  return <ProjectArticle project={project} version={version} />;
}
