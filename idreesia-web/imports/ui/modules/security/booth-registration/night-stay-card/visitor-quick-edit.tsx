import React, { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import dayjs, { type Dayjs } from 'dayjs';
import { Alert, Button, Empty, Form, Spin, Tabs, Tag } from 'antd';
import {
  ArrowLeftOutlined,
  CameraOutlined,
  SaveOutlined,
  UserOutlined,
} from '@ant-design/icons';

import { message } from '/imports/ui/antd-feedback';
import { Formats } from 'meteor/idreesia-common/constants';
import {
  useDistinctCities,
  useDistinctCountries,
} from 'meteor/idreesia-common/hooks/security';
import {
  AgeField,
  AutoCompleteField,
  EhadDurationField,
  InputCnicField,
  InputMobileField,
  InputTextField,
} from '/imports/ui/modules/helpers/fields';
import TakePicture from '/imports/ui/modules/helpers/controls/picture/take-picture';
import { VisitorStaysList } from '/imports/ui/modules/security/visitor-stays';
import { PAGED_VISITOR_STAYS } from '/imports/ui/modules/security/visitor-stays/gql';

import {
  CREATE_SECURITY_VISITOR,
  SECURITY_VISITOR_BY_ID,
  SET_SECURITY_VISITOR_IMAGE,
  UPDATE_SECURITY_VISITOR,
} from '/imports/ui/modules/security/visitor-registeration/gql';
import useCanCreateVisitors from '/imports/ui/modules/security/visitor-registeration/use-can-create-visitors';
import useCanEditVisitors from '/imports/ui/modules/security/visitor-registeration/use-can-edit-visitors';
import type { CardPerson } from './visitor-card';
import ScanCnicDetailsButton, { type ScannedCnicDetails } from '../scan-cnic-details-button';
import SecurityRestrictionAlerts from '../../restrictions/restriction-alerts';

interface FormValues {
  name?: string;
  parentName?: string;
  birthDate?: Dayjs | null;
  cnicNumber?: string;
  contactNumber1?: string;
  contactNumber2?: string;
  city?: string;
  country?: string;
  ehadDate?: Dayjs;
  referenceName?: string;
}

// Labels sit above the inputs, so the fields can pack into columns.
const stacked = {};

// Everything on the page that shows this visitor, so a save shows up when going back.
const refetchQueries = [
  'securityRegistrationVisitorById',
  'pagedSecurityVisitors',
  'securityVisitorByCnic',
  'securityVisitorsByFaceVector',
  'visitorCardById',
];

const hasText = (value?: string | null) => Boolean(value?.trim());

/** What the search form held when a new registration was started. */
export interface RegistrationPrefill {
  cnicNumber?: string;
  contactNumber1?: string;
  /** Base64 JPEG data, as TakePicture hands it back. */
  imageData?: string;
}

interface Props {
  /**
   * The card that was clicked (its roles aren't part of the visitor query), or null to
   * register a new visitor.
   */
  person: CardPerson | null;
  prefill?: RegistrationPrefill;
  onBack(): void;
  /** A new registration was saved; called with the new visitor's id. */
  onCreated?(visitorId: string): void;
}

// The Visitor Registration page's editor for one visitor: their details in a compact form,
// with their stays on a tab - the only thing a night stay booth issues. Shown in place of
// the search results. A new registration only has the details tab until it is saved.
const VisitorQuickEdit = ({ person, prefill, onBack, onCreated }: Props) => {
  const isNew = person == null;
  const visitorId = person?._id ?? '';
  const [form] = Form.useForm<FormValues>();
  // What is typed or scanned, checked against the ban / watch list as it changes.
  const watchedCnic = Form.useWatch('cnicNumber', form);
  const watchedPhone1 = Form.useWatch('contactNumber1', form);
  const watchedPhone2 = Form.useWatch('contactNumber2', form);
  const [isTouched, setIsTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  // A new visitor's photo waits here until the visitor has been created.
  const [newImage, setNewImage] = useState(prefill?.imageData);

  const canCreateVisitors = useCanCreateVisitors();
  const canEditVisitors = useCanEditVisitors();
  const canEdit = isNew ? canCreateVisitors : canEditVisitors;

  const { data, loading } = useQuery(SECURITY_VISITOR_BY_ID, {
    variables: { _id: visitorId },
    skip: !visitorId,
  });
  const { distinctCities, distinctCitiesLoading } = useDistinctCities();
  const { distinctCountries, distinctCountriesLoading } = useDistinctCountries();

  const [createSecurityVisitor] = useMutation(CREATE_SECURITY_VISITOR, { refetchQueries });
  const [updateSecurityVisitor] = useMutation(UPDATE_SECURITY_VISITOR, { refetchQueries });
  const [setSecurityVisitorImage, { loading: savingImage }] = useMutation(
    SET_SECURITY_VISITOR_IMAGE,
    { refetchQueries }
  );

  const visitor = data?.securityVisitorById;

  // The count on the Stay History tab: stays that haven't ended yet.
  const { data: activeStaysData } = useQuery(PAGED_VISITOR_STAYS, {
    variables: {
      queryString: new URLSearchParams({
        visitorId,
        excludeCancelled: 'true',
        startDate: dayjs().format(Formats.DATE_FORMAT),
        pageIndex: '0',
        pageSize: '1',
      }).toString(),
    },
    skip: !visitorId,
  });
  const activeStays = activeStaysData?.pagedVisitorStays?.totalResults ?? 0;

  const backButton = (
    <Button type="text" icon={<ArrowLeftOutlined />} onClick={onBack}>
      Back to main
    </Button>
  );

  if (loading || distinctCitiesLoading || distinctCountriesLoading) {
    return (
      <div className="visitor-quick-edit visitor-quick-edit-status">
        <Spin size="large" />
      </div>
    );
  }

  if (!isNew && !visitor) {
    return (
      <div className="visitor-quick-edit visitor-quick-edit-status">
        <Empty description="Visitor not found" />
        {backButton}
      </div>
    );
  }

  const sharedData = visitor?.sharedData;
  const visitorData = visitor?.visitorData;
  const name = sharedData?.name ?? '';

  // What the stays list's printable cards show.
  const cardVisitor = {
    name: sharedData?.name,
    parentName: sharedData?.parentName,
    cnicNumber: sharedData?.cnicNumber,
    referenceName: sharedData?.referenceName,
    contactNumber1: sharedData?.contactNumber1,
    imageUrl: sharedData?.imageUrl,
    city: visitorData?.city,
    country: visitorData?.country,
    criminalRecord: visitorData?.criminalRecord,
  };

  const hasCriminalRecord = hasText(visitorData?.criminalRecord);
  const hasOtherNotes = hasText(visitorData?.otherNotes);

  const handleImage = (imageData: string) => {
    if (isNew) {
      setNewImage(imageData);
      return;
    }
    setSecurityVisitorImage({ variables: { _id: visitorId, imageData } })
      .then(() => message.success('Picture updated', 2))
      .catch((error: Error) => message.error(error.message, 5));
  };

  // Fills in what was read off the card; a field that couldn't be read keeps its value.
  const handleCnicScanned = ({ name, parentName, cnicNumber, birthDate }: ScannedCnicDetails) => {
    form.setFieldsValue({
      ...(name ? { name } : {}),
      ...(parentName ? { parentName } : {}),
      ...(cnicNumber ? { cnicNumber } : {}),
      ...(birthDate ? { birthDate: dayjs(birthDate) } : {}),
    });
  };

  const handleFinish = (values: FormValues) => {
    if (!values.cnicNumber && !values.contactNumber1) {
      const errors = ['Please input the CNIC or Mobile Number for the person'];
      form.setFields([
        { name: 'cnicNumber', errors },
        { name: 'contactNumber1', errors },
      ]);
      return;
    }

    setSaving(true);
    if (isNew) {
      createSecurityVisitor({
        variables: {
          name: values.name ?? '',
          parentName: values.parentName ?? '',
          cnicNumber: values.cnicNumber,
          ehadDate: values.ehadDate as unknown as string,
          birthDate: values.birthDate as unknown as string | null | undefined,
          referenceName: values.referenceName ?? '',
          contactNumber1: values.contactNumber1,
          contactNumber2: values.contactNumber2,
          city: values.city,
          country: values.country,
          tagIds: [],
        },
      })
        .then(async response => {
          const newId = response.data?.createSecurityVisitor?._id;
          if (!newId) throw new Error('Visitor was created but no id was returned');
          message.success('Visitor registered', 2);
          if (newImage) {
            // The visitor is already saved, so a failed upload only loses the photo.
            await setSecurityVisitorImage({ variables: { _id: newId, imageData: newImage } }).catch(
              (error: Error) =>
                message.warning(`The picture could not be saved: ${error.message}`, 5)
            );
          }
          onCreated?.(newId);
        })
        .catch((error: Error) => {
          message.error(error.message, 5);
          setSaving(false);
        });
      return;
    }

    // Fields this editor doesn't show are sent back unchanged.
    updateSecurityVisitor({
      variables: {
        _id: visitorId,
        name: values.name ?? '',
        parentName: values.parentName ?? '',
        cnicNumber: values.cnicNumber,
        ehadDate: values.ehadDate as unknown as string,
        birthDate: values.birthDate as unknown as string | null | undefined,
        referenceName: values.referenceName ?? '',
        contactNumber1: values.contactNumber1,
        contactNumber2: values.contactNumber2,
        city: values.city,
        country: values.country,
        currentAddress: sharedData?.currentAddress,
        permanentAddress: sharedData?.permanentAddress,
        educationalQualification: sharedData?.educationalQualification,
        meansOfEarning: sharedData?.meansOfEarning,
        tagIds: (sharedData?.tagIds ?? []).filter((tagId): tagId is string => tagId != null),
      },
    })
      .then(() => {
        message.success('Visitor updated', 2);
        setIsTouched(false);
      })
      .catch((error: Error) => message.error(error.message, 5))
      .finally(() => setSaving(false));
  };

  const imageSrc =
    sharedData?.imageUrl ?? (newImage ? `data:image/jpeg;base64,${newImage}` : null);
  const photo = imageSrc ? (
    <img src={imageSrc} alt="" />
  ) : (
    <span className="visitor-quick-edit-photo-empty">
      <UserOutlined />
      <span>No picture</span>
    </span>
  );

  return (
    <div className="visitor-quick-edit">
      <div className="visitor-quick-edit-header">
        <div className="visitor-quick-edit-title">
          {backButton}
          <span className="visitor-quick-edit-name">{isNew ? 'New Registration' : name}</span>
          {person?.isKarkun ? <Tag color="green">Karkun</Tag> : null}
          {person?.isEmployee ? <Tag color="blue">Employee</Tag> : null}
        </div>
        {isNew && canEdit ? <ScanCnicDetailsButton onScanned={handleCnicScanned} /> : null}
      </div>

      <Tabs
        className="visitor-quick-edit-tabs"
        defaultActiveKey="info"
        items={[
          {
            key: 'info',
            label: 'Visitor Info',
            children: (
              <div className="visitor-quick-edit-body">
                <div className="visitor-quick-edit-side">
                  {canEdit ? (
                    <TakePicture
                      onPictureCaptured={handleImage}
                      renderTrigger={open => (
                        <button
                          type="button"
                          className="visitor-quick-edit-photo"
                          onClick={open}
                          aria-label="Take a new picture"
                          disabled={savingImage}
                        >
                          {photo}
                          <span className="visitor-quick-edit-photo-hint">
                            <CameraOutlined /> {imageSrc ? 'Retake' : 'Take picture'}
                          </span>
                        </button>
                      )}
                    />
                  ) : (
                    <div className="visitor-quick-edit-photo">{photo}</div>
                  )}
                </div>

                <Form
                  form={form}
                  layout="vertical"
                  className="visitor-quick-edit-form"
                  disabled={!canEdit}
                  onFinish={handleFinish}
                  onFieldsChange={() => setIsTouched(true)}
                >
                  <SecurityRestrictionAlerts
                    personId={visitorId || null}
                    cnicNumber={watchedCnic ?? sharedData?.cnicNumber ?? prefill?.cnicNumber}
                    phoneNumbers={[
                      watchedPhone1 ?? sharedData?.contactNumber1 ?? prefill?.contactNumber1,
                      watchedPhone2 ?? sharedData?.contactNumber2,
                    ]}
                    className="visitor-quick-edit-alert"
                  />
                  {hasCriminalRecord ? (
                    <Alert
                      type="error"
                      showIcon
                      className="visitor-quick-edit-alert"
                      message="Criminal record on file"
                      description={visitorData?.criminalRecord}
                    />
                  ) : null}
                  {hasOtherNotes ? (
                    <Alert
                      type="warning"
                      showIcon
                      className="visitor-quick-edit-alert"
                      message="Notes on file"
                      description={visitorData?.otherNotes}
                    />
                  ) : null}

                  <div className="visitor-quick-edit-section">Personal</div>
                  <div className="visitor-quick-edit-grid">
                    <InputTextField
                      fieldName="name"
                      fieldLabel="Name"
                      fieldLayout={stacked}
                      required
                      requiredMessage="Please input the name for the person."
                      initialValue={sharedData?.name}
                    />
                    <InputTextField
                      fieldName="parentName"
                      fieldLabel="S/O"
                      fieldLayout={stacked}
                      required
                      requiredMessage="Please input the parent name for the person."
                      initialValue={sharedData?.parentName}
                    />
                    <InputCnicField
                      fieldName="cnicNumber"
                      fieldLabel="CNIC Number"
                      fieldLayout={stacked}
                      initialValue={sharedData?.cnicNumber ?? prefill?.cnicNumber}
                    />
                    <AgeField
                      fieldName="birthDate"
                      fieldLabel="Age (years)"
                      fieldLayout={stacked}
                      initialValue={sharedData?.birthDate ? dayjs(Number(sharedData.birthDate)) : null}
                    />
                  </div>

                  <div className="visitor-quick-edit-section">Contact</div>
                  <div className="visitor-quick-edit-grid">
                    <InputMobileField
                      fieldName="contactNumber1"
                      fieldLabel="Mobile Number"
                      fieldLayout={stacked}
                      initialValue={sharedData?.contactNumber1 ?? prefill?.contactNumber1}
                    />
                    <InputTextField
                      fieldName="contactNumber2"
                      fieldLabel="Home Number"
                      fieldLayout={stacked}
                      initialValue={sharedData?.contactNumber2}
                    />
                    <AutoCompleteField
                      fieldName="city"
                      fieldLabel="City"
                      fieldLayout={stacked}
                      options={distinctCities ?? []}
                      required
                      requiredMessage="Please input the city for the person."
                      initialValue={visitorData?.city}
                    />
                    <AutoCompleteField
                      fieldName="country"
                      fieldLabel="Country"
                      fieldLayout={stacked}
                      options={distinctCountries ?? []}
                      required
                      requiredMessage="Please input the country for the person."
                      initialValue={visitorData?.country}
                    />
                  </div>

                  <div className="visitor-quick-edit-section">Ehad</div>
                  <div className="visitor-quick-edit-grid">
                    <InputTextField
                      fieldName="referenceName"
                      fieldLabel="R/O"
                      fieldLayout={stacked}
                      required
                      requiredMessage="Please input the reference name for the person."
                      initialValue={sharedData?.referenceName}
                    />
                    <div className="visitor-quick-edit-ehad">
                      <EhadDurationField
                        fieldName="ehadDate"
                        fieldLabel="Ehad Duration"
                        fieldLayout={stacked}
                        required
                        requiredMessage="Please specify the Ehad duration for the person."
                        initialValue={
                          sharedData?.ehadDate ? dayjs(Number(sharedData.ehadDate)) : undefined
                        }
                      />
                    </div>
                  </div>

                  {canEdit ? (
                    <div className="visitor-quick-edit-footer">
                      <Button
                        type="primary"
                        htmlType="submit"
                        icon={<SaveOutlined />}
                        // A new registration can be saved straight away; the form checks it.
                        disabled={!isNew && !isTouched}
                        loading={saving}
                      >
                        Save
                      </Button>
                    </div>
                  ) : null}
                </Form>
              </div>
            ),
          },
          // Stays need a saved visitor.
          ...(isNew
            ? []
            : [
              {
                key: 'stays',
                label: `Stay History (${activeStays})`,
                children: (
                  <div className="visitor-quick-edit-tab-pane">
                    <VisitorStaysList
                      visitorId={visitorId}
                      showNewButton
                      showDutyColumn
                      showActionsColumn
                      visitor={cardVisitor}
                    />
                  </div>
                ),
              },
              ]),
        ]}
      />
    </div>
  );
};

export default VisitorQuickEdit;
