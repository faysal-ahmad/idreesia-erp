import { useMemo } from 'react';
import { useQuery } from '@apollo/client/react';

import { HR_KARKUN_QMS_DUTIES } from '../competence/gql';
import { ALL_HR_KARKUN_DOCUMENTS } from '../documents/gql';
import { ALL_HR_KARKUN_TRAINING_COURSES } from '../training/gql';
import type { NameLookups } from './sop-tags';

/** Duties, training courses and documents, for the rule forms and for describing rules. */
export const useNameLookups = () => {
  const { data: dutyData } = useQuery(HR_KARKUN_QMS_DUTIES);
  const { data: courseData } = useQuery(ALL_HR_KARKUN_TRAINING_COURSES);
  const { data: documentData } = useQuery(ALL_HR_KARKUN_DOCUMENTS);

  return useMemo(() => {
    const duties = (dutyData?.allMSDuties ?? []).filter(duty => duty?._id).map(duty => ({
      value: duty?._id as string,
      label: duty?.name ?? '',
    }));
    const courses = (courseData?.allHrKarkunTrainingCourses ?? [])
      .filter(course => course?._id)
      .map(course => ({ value: course?._id as string, label: course?.title ?? '' }));
    const documents = (documentData?.allHrKarkunDocuments ?? [])
      .filter(document => document?._id)
      .map(document => ({
        value: document?._id as string,
        label: `${document?.documentNo}: ${document?.title}`,
        documentNo: document?.documentNo ?? '',
      }));
    const names: NameLookups = {
      duties: new Map(duties.map(item => [item.value, item.label])),
      courses: new Map(courses.map(item => [item.value, item.label])),
      documents: new Map(documents.map(item => [item.value, item.documentNo])),
    };
    return { duties, courses, documents, names };
  }, [dutyData, courseData, documentData]);
};
