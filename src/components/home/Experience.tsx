import Container from '@/components/common/Container';
import SectionHeading from '@/components/common/SectionHeading';
import { ExperienceList } from '@/components/experience/ExperienceList';
import { experiences } from '@/config/experience';
import React from 'react';

export default function Experience() {
  return (
    <Container className="mt-20">
      <SectionHeading
        subHeading="Work"
        heading="Experience"
        link={{ href: '/work-experience', text: 'All experience' }}
      />
      <div className="mt-2">
        <ExperienceList experiences={experiences.slice(0, 3)} />
      </div>
    </Container>
  );
}
