import { useMemo } from 'react';
import { useQuery } from '@apollo/client/react';

import { useAllJobs } from '../common/hooks';
import { ALL_HR_DOCUMENTS } from '../documents/gql';
import { ALL_TRAINING_COURSES } from '../training/gql';
import type { NameLookups } from './sop-tags';

/** Jobs, training courses and documents, for the rule forms and for describing rules. */
export const useNameLookups = () => {
  const { allJobs } = useAllJobs();
  const { data: courseData } = useQuery(ALL_TRAINING_COURSES);
  const { data: documentData } = useQuery(ALL_HR_DOCUMENTS);

  return useMemo(() => {
    const jobs = (allJobs ?? []).filter(job => job?._id).map(job => ({
      value: job?._id as string,
      label: job?.name ?? '',
    }));
    const courses = (courseData?.allTrainingCourses ?? [])
      .filter(course => course?._id)
      .map(course => ({ value: course?._id as string, label: course?.title ?? '' }));
    const documents = (documentData?.allHrDocuments ?? [])
      .filter(document => document?._id)
      .map(document => ({
        value: document?._id as string,
        label: `${document?.documentNo}: ${document?.title}`,
        documentNo: document?.documentNo ?? '',
      }));
    const names: NameLookups = {
      jobs: new Map(jobs.map(item => [item.value, item.label])),
      courses: new Map(courses.map(item => [item.value, item.label])),
      documents: new Map(documents.map(item => [item.value, item.documentNo])),
    };
    return { jobs, courses, documents, names };
  }, [allJobs, courseData, documentData]);
};
