import React from 'react';
import { message } from '/imports/ui/antd-feedback';
import { type History } from 'history';
import { useMutation } from '@apollo/client/react';
import { Button, Popconfirm } from 'antd';
import { DeleteOutlined } from '@ant-design/icons';

import { ModuleNames } from 'meteor/idreesia-common/constants';
import { PersonGeneralInfo } from '/imports/ui/modules/common';
import type { PersonGeneralInfoFormValues } from '/imports/ui/modules/common/visitors/general-info';
import type { SecurityRegistrationVisitorByIdQuery } from 'meteor/idreesia-common/types/client-operations';
import { SecuritySubModulePaths as paths } from '/imports/ui/modules/security';

import SecurityRestrictionAlerts from '../../restrictions/restriction-alerts';
import Picture from './picture';
import useCanDeleteVisitors from '../use-can-delete-visitors';
import useCanEditVisitors from '../use-can-edit-visitors';
import {
  DELETE_SECURITY_VISITOR,
  UPDATE_SECURITY_VISITOR,
  UPDATE_SECURITY_VISITOR_NOTES,
} from '../gql';

type SecurityVisitor = NonNullable<
  SecurityRegistrationVisitorByIdQuery['securityVisitorById']
>;

interface Props {
  history: History;
  visitorId: string;
  securityVisitorById: SecurityVisitor;
}

const GeneralInfo = ({ history, visitorId, securityVisitorById }: Props) => {
  const canDeleteVisitors = useCanDeleteVisitors();
  const canEditVisitors = useCanEditVisitors();
  const refetchQueries = [
    'pagedSecurityVisitors',
    'securityRegistrationVisitorById',
  ];

  const [updateSecurityVisitor] = useMutation(
    UPDATE_SECURITY_VISITOR,
    { refetchQueries }
  );
  const [updateSecurityVisitorNotes] = useMutation(
    UPDATE_SECURITY_VISITOR_NOTES,
    { refetchQueries }
  );

  const [deleteSecurityVisitor, { loading: deleting }] = useMutation(
    DELETE_SECURITY_VISITOR,
    { refetchQueries: ['pagedSecurityVisitors'] }
  );

  const handleCancel = () => {
    history.push(paths.visitorsPath);
  };

  const handleDelete = () =>
    deleteSecurityVisitor({ variables: { _id: visitorId } })
      .then(() => {
        message.success('Visitor deleted', 2);
        history.push(paths.visitorsPath);
      })
      .catch((error: Error) => {
        message.error(error.message, 5);
      });

  const deleteButton = canDeleteVisitors ? (
    <Popconfirm
      title="Are you sure you want to delete the data for this person?"
      onConfirm={handleDelete}
      okText="Yes"
      cancelText="No"
    >
      <Button size="large" danger icon={<DeleteOutlined />} loading={deleting}>
        Delete
      </Button>
    </Popconfirm>
  ) : null;

  const handleFinish = ({
    name,
    parentName,
    cnicNumber,
    ehadDate,
    birthDate,
    referenceName,
    contactNumber1,
    contactNumber2,
    city,
    country,
    currentAddress,
    permanentAddress,
    educationalQualification,
    meansOfEarning,
    criminalRecord,
    otherNotes,
    tagIds,
  }: PersonGeneralInfoFormValues) =>
    Promise.all([
      updateSecurityVisitor({
        variables: {
          _id: securityVisitorById._id ?? '',
          name: name ?? '',
          parentName: parentName ?? '',
          cnicNumber,
          ehadDate: ehadDate as unknown as string,
          birthDate: birthDate as unknown as string | null | undefined,
          referenceName: referenceName ?? '',
          contactNumber1,
          contactNumber2,
          city,
          country,
          currentAddress,
          permanentAddress,
          educationalQualification,
          meansOfEarning,
          tagIds,
        },
      }),
      updateSecurityVisitorNotes({
        variables: {
          _id: securityVisitorById._id ?? '',
          criminalRecord,
          otherNotes,
        },
      }),
    ])
      .then(() => {
        message.success('Visitor updated', 2);
      })
      .catch((error: Error) => {
        message.error(error.message, 5);
        throw error;
      });

  return (
    <>
      <SecurityRestrictionAlerts personId={visitorId} style={{ marginBottom: 12, maxWidth: 960 }} />
      <PersonGeneralInfo
        person={securityVisitorById}
        handleFinish={handleFinish}
        handleCancel={handleCancel}
        showAdditionalInfoSection
        hideSaveButton={!canEditVisitors}
        formButtonsExtra={deleteButton}
        tagsModuleFilter={ModuleNames.security}
        sideContent={
          <Picture
            visitorId={visitorId}
            securityVisitorById={securityVisitorById}
            canEdit={canEditVisitors}
          />
        }
      />
    </>
  );
};

export default GeneralInfo;
