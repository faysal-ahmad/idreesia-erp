import React from 'react';
import { useMutation } from '@apollo/client/react';
import { message } from '/imports/ui/antd-feedback';

import type { SecurityRegistrationVisitorByIdQuery } from 'meteor/idreesia-common/types/client-operations';
import { PersonPicture } from '/imports/ui/modules/common';

import { SET_SECURITY_VISITOR_IMAGE } from '../gql';

type SecurityVisitor = NonNullable<
  SecurityRegistrationVisitorByIdQuery['securityVisitorById']
>;

interface Props {
  visitorId: string;
  securityVisitorById: SecurityVisitor;
  /** Without it the picture is shown but can't be changed. */
  canEdit: boolean;
}

const Picture = ({ visitorId, securityVisitorById, canEdit }: Props) => {
  const [setSecurityVisitorImage] = useMutation(SET_SECURITY_VISITOR_IMAGE, {
    refetchQueries: ['pagedSecurityVisitors', 'securityRegistrationVisitorById'],
  });

  const updateImage = (imageData: string) => {
    setSecurityVisitorImage({
      variables: {
        _id: visitorId,
        imageData,
      },
    }).catch((error: Error) => {
      message.error(error.message, 5);
    });
  };

  return (
    <PersonPicture
      imageUrl={securityVisitorById.sharedData?.imageUrl}
      personName={securityVisitorById.sharedData?.name ?? undefined}
      onImageSelected={canEdit ? updateImage : undefined}
    />
  );
};

export default Picture;
