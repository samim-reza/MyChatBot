'use client';

import Tag from '@/components/common/Tag';
import Github from '@/components/icons/Github';
import Website from '@/components/icons/Website';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useAnalytics } from '@/hooks/use-analytics';
import type { AnalyticsEventData } from '@/types/analytics';
import { type Project } from '@/types/project';
import Image from 'next/image';
import Link from 'next/link';
import React from 'react';

import { ProjectCover } from './ProjectCover';

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const { trackEvent } = useAnalytics();

  const trackProject = (
    action: AnalyticsEventData['project_click']['action'],
  ) =>
    trackEvent({
      name: 'project_click',
      data: {
        projectId: project.slug,
        projectTitle: project.title,
        action,
        location: 'project_card',
      },
    });

  return (
    <Card className="group hover:border-primary/50 h-full w-full gap-0 overflow-hidden rounded-2xl p-3 shadow-none transition-colors">
      <CardHeader className="p-0">
        <div className="group relative overflow-hidden rounded-xl">
          {project.image ? (
            <Image
              className="border-border aspect-video h-full w-full rounded-xl border object-cover object-top-left"
              src={project.image}
              alt={project.title}
              width={1920}
              height={1080}
            />
          ) : (
            <ProjectCover project={project} />
          )}
        </div>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-3 px-2 pt-4 pb-2">
        {/* Title and links */}
        <div className="flex items-start justify-between gap-4">
          {project.link ? (
            <Link
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackProject('visit_website')}
            >
              <h3 className="group-hover:text-primary text-lg leading-tight font-bold transition-colors">
                {project.title}
              </h3>
            </Link>
          ) : (
            <h3 className="text-lg leading-tight font-bold">{project.title}</h3>
          )}
          <div className="flex shrink-0 items-center gap-2">
            {project.link && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Link
                    className="text-muted-foreground hover:text-foreground flex size-5 items-center justify-center transition-colors"
                    href={project.link}
                    target="_blank"
                    aria-label={`Open ${project.title}`}
                    onClick={() => trackProject('visit_website')}
                  >
                    <Website />
                  </Link>
                </TooltipTrigger>
                <TooltipContent>
                  <p>View Website</p>
                </TooltipContent>
              </Tooltip>
            )}
            {project.github && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Link
                    className="text-muted-foreground hover:text-foreground flex size-5 items-center justify-center transition-colors"
                    href={project.github}
                    target="_blank"
                    aria-label={`${project.title} on GitHub`}
                    onClick={() => trackProject('visit_github')}
                  >
                    <Github />
                  </Link>
                </TooltipTrigger>
                <TooltipContent>
                  <p>View GitHub</p>
                </TooltipContent>
              </Tooltip>
            )}
          </div>
        </div>

        <p className="text-muted-foreground line-clamp-3 text-sm">
          {project.description}
        </p>

        <div className="mt-auto flex flex-wrap gap-1.5 pt-1">
          {project.technologies.map((technology) => (
            <Tag key={technology}>{technology}</Tag>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
