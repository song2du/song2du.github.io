import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectArticle, projectMetadata } from "@/components/project-article";
import { getProjects, projectVersions, slugParams } from "@/lib/content";

export const dynamicParams = false;

export async function generateStaticParams() {
  return slugParams(await getProjects());
}

async function findProject(slug: string) {
  const project = (await getProjects()).find((p) => p.slug === slug);
  if (!project) notFound();
  return project;
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const project = await findProject((await params).slug);
  return projectMetadata(project, projectVersions(project)[0]);
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const project = await findProject((await params).slug);
  return <ProjectArticle project={project} version={projectVersions(project)[0]} />;
}
