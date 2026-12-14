import React from 'react';
import { useQuery } from '@apollo/client/react';

import { ImageVectorStatus } from 'meteor/idreesia-common/constants';
import { StatusMessages } from '/imports/ui/modules/helpers/controls/picture/search-by-picture';

import ResultGrid from './result-grid';
import FaceSearchResult from './face-search-result';
import { SECURITY_FACE_VECTOR_FROM_IMAGE } from '/imports/ui/modules/security/visitor-registeration/gql';

interface Props {
  /** Base64 JPEG data, as TakePicture hands it back. */
  imageData: string;
}

// Turns the photo into a face vector first, then runs the face search with it. A photo that can't
// be searched with (no face, blurry, ...) is explained in place of the results, so the operator
// knows to retake it.
const ImageSearchResult = ({ imageData }: Props) => {
  const { data, loading, error } = useQuery(SECURITY_FACE_VECTOR_FROM_IMAGE, {
    variables: { imageData },
    fetchPolicy: 'no-cache',
  });

  if (loading) return <ResultGrid loading people={[]} emptyMessage="" />;

  const result = data?.securityFaceVectorFromImage;
  if (error || !result || result.status !== ImageVectorStatus.COMPUTED || !result.vector) {
    const status = error ? ImageVectorStatus.ERROR : (result?.status ?? ImageVectorStatus.ERROR);
    return (
      <ResultGrid
        people={[]}
        emptyMessage={StatusMessages[status] ?? StatusMessages[ImageVectorStatus.ERROR]}
      />
    );
  }

  return <FaceSearchResult vector={result.vector} />;
};

export default ImageSearchResult;
