import React, { type ReactNode, useCallback, useState } from 'react';
import { InputMask } from '@react-input/mask';
import { useQuery } from '@apollo/client/react';
import { type match } from 'react-router';
import { Button, Collapse, Empty, Form, Modal, Space, Spin } from 'antd';
import { SearchOutlined, UserAddOutlined } from '@ant-design/icons';

import { useBreadcrumbs } from 'meteor/idreesia-common/hooks/common';
import { SecurityBoothTypes, VisitorCardTypes } from 'meteor/idreesia-common/constants/security';
import { SECURITY_BOOTH_BY_ID } from '/imports/ui/modules/security/setup/security-booths/gql';
import TakePicture from '/imports/ui/modules/helpers/controls/picture/take-picture';
import SearchResult from './search-result';
import PhoneSearchResult from './phone-search-result';
import ImageSearchResult from './image-search-result';
import ScanCnicButton from './scan-cnic-button';
import SelectVisitorContext from './select-visitor-context';
import VisitorCard, { type CardPerson } from './visitor-card';
import { RecentCardsSection } from '../recent-cards';
import { SearchCardSection } from '../search-card';
import VisitorQuickEdit, { type RegistrationPrefill } from './visitor-quick-edit';
import useCanCreateVisitors from '/imports/ui/modules/security/visitor-registeration/use-can-create-visitors';
import { IssuingBoothContext } from '/imports/ui/modules/security/visitor-cards';

interface FormValues {
  cnicNumber?: string;
  phoneNumber?: string;
  /** Base64 JPEG data (no data: prefix), as TakePicture hands it back. */
  imageData?: string;
}

// The masks fill in as digits are typed, so a value only counts once every digit is there.
const CompleteCnic = /^\d{5}-\d{7}-\d$/;
const CompletePhone = /^\d{4}-\d{7}$/;

type SearchInput =
  | { kind: 'image'; imageData: string }
  | { kind: 'cnic'; cnicNumber: string }
  | { kind: 'phone'; phoneNumber: string };

// `id` changes on every click, so searching again with the same value runs the search again.
type Search = SearchInput & { id: number };

// One field is searched with: the first one, top to bottom, that holds a usable value (a
// complete CNIC or phone number, a photo).
const pickSearch = (values: FormValues | undefined): SearchInput | null => {
  const { imageData, cnicNumber, phoneNumber } = values ?? {};
  if (cnicNumber && CompleteCnic.test(cnicNumber)) return { kind: 'cnic', cnicNumber };
  if (phoneNumber && CompletePhone.test(phoneNumber)) return { kind: 'phone', phoneNumber };
  if (imageData) return { kind: 'image', imageData };
  return null;
};

const fieldLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

interface ImageInputProps {
  value?: string;
  onChange?(value: string): void;
}

// The Image field's control: a button that opens the Take Picture dialog, with the captured photo
// above it once there is one.
const ImageInput = ({ value, onChange }: ImageInputProps) => (
  <>
    {value ? (
      <img
        className="visitor-card-form-photo"
        src={`data:image/jpeg;base64,${value}`}
        alt="Visitor"
      />
    ) : null}
    <TakePicture onPictureCaptured={(imageData) => onChange?.(imageData)} />
  </>
);

interface SearchFieldProps {
  label: string;
  children: ReactNode;
}

// One row of the search form.
const SearchField = ({ label, children }: SearchFieldProps) => (
  <Form.Item label={label} {...fieldLayout}>
    <div className="visitor-registration-field-input">{children}</div>
  </Form.Item>
);

// What takes the place of the results: a visitor from them, or a new registration.
type Editor =
  | { kind: 'visitor'; person: CardPerson }
  | { kind: 'new'; prefill: RegistrationPrefill };

interface ScanFormProps {
  boothName: string;
}

const ScanForm = ({ boothName }: ScanFormProps) => {
  useBreadcrumbs(['Security', boothName]);

  const [form] = Form.useForm<FormValues>();
  const values = Form.useWatch([], form);
  const searchInput = pickSearch(values);
  const [search, setSearch] = useState<Search | null>(null);
  const [editor, setEditor] = useState<Editor | null>(null);
  const canCreateVisitors = useCanCreateVisitors();

  const selectVisitor = useCallback(
    (person: CardPerson) => setEditor({ kind: 'visitor', person }),
    []
  );

  // Starts from whatever identifies the visitor in the search form.
  const handleNewRegistration = () => {
    const { cnicNumber, phoneNumber, imageData } = form.getFieldsValue();
    setEditor({
      kind: 'new',
      prefill: {
        cnicNumber: cnicNumber && CompleteCnic.test(cnicNumber) ? cnicNumber : undefined,
        contactNumber1: phoneNumber && CompletePhone.test(phoneNumber) ? phoneNumber : undefined,
        imageData,
      },
    });
  };

  const handleSearch = () => {
    if (!searchInput) return;
    setEditor(null);
    setSearch({ ...searchInput, id: (search?.id ?? 0) + 1 });
  };

  // Empties every field and the results, ready for the next visitor.
  const handleClear = () => {
    form.resetFields();
    setSearch(null);
    setEditor(null);
  };

  let searchResults = null;
  if (search?.kind === 'image') {
    searchResults = <ImageSearchResult key={search.id} imageData={search.imageData} />;
  } else if (search?.kind === 'cnic') {
    searchResults = <SearchResult key={search.id} cnicNumbers={[search.cnicNumber]} />;
  } else if (search?.kind === 'phone') {
    searchResults = <PhoneSearchResult key={search.id} phoneNumber={search.phoneNumber} />;
  }

  // The search, Search Card and Recent Issued Cards sections; results open in dialogs over them.
  return (
    <div className="visitor-registration-page">
      {/* Hidden, not unmounted, while a visitor is open, so the search is still there on the way back. */}
      <div className="visitor-registration-column" hidden={editor != null}>
        <Form
          form={form}
          layout="horizontal"
          className="visitor-registration-form"
          onFinish={handleSearch}
        >
          <Collapse
            className="visitor-form-sections"
            defaultActiveKey={['search']}
            items={[
              {
                key: 'search',
                label: 'Search Visitor',
                forceRender: true,
                children: (
                  <>
                    <SearchField label="CNIC">
                      <div className="visitor-registration-cnic-row">
                        <Form.Item name="cnicNumber" noStyle>
                          <InputMask
                            mask="_____-_______-_"
                            replacement={{ _: /\d/ }}
                            placeholder="xxxxx-xxxxxxx-x"
                          />
                        </Form.Item>
                        {/* Fills in the CNIC field, to search by like a typed one. */}
                        <ScanCnicButton
                          onScanned={cnicNumber => form.setFieldsValue({ cnicNumber })}
                        />
                      </div>
                    </SearchField>
                    <SearchField label="Phone No.">
                      <Form.Item name="phoneNumber" noStyle>
                        <InputMask
                          mask="____-_______"
                          replacement={{ _: /\d/ }}
                          placeholder="03xx-xxxxxxx"
                        />
                      </Form.Item>
                    </SearchField>
                    <SearchField label="Image">
                      <Form.Item name="imageData" noStyle>
                        <ImageInput />
                      </Form.Item>
                    </SearchField>
                    <Form.Item wrapperCol={{ span: 24 }} className="visitor-registration-actions">
                      {canCreateVisitors ? (
                        <Button icon={<UserAddOutlined />} onClick={handleNewRegistration}>
                          New Registration
                        </Button>
                      ) : null}
                      <Space size={8} className="visitor-registration-search-buttons">
                        <Button onClick={handleClear}>Clear</Button>
                        <Button
                          type="primary"
                          htmlType="submit"
                          icon={<SearchOutlined />}
                          disabled={!searchInput}
                        >
                          Search
                        </Button>
                      </Space>
                    </Form.Item>
                  </>
                ),
              },
            ]}
          />
        </Form>
        {/* Clicking the visitor in its dialog opens them, as a search result does. */}
        <SelectVisitorContext.Provider value={selectVisitor}>
          <SearchCardSection
            kind={VisitorCardTypes.PARKING}
            visitorOpen={editor != null}
            renderVisitor={person => <VisitorCard person={person} />}
          />
        </SelectVisitorContext.Provider>
        <RecentCardsSection kind={VisitorCardTypes.PARKING} onVisitorClicked={selectVisitor} />
      </div>
      {/* Only hidden while a visitor is open, so going back to the results doesn't search again. */}
      <Modal
        title="Search Results"
        open={search != null && editor == null}
        onCancel={() => setSearch(null)}
        footer={null}
        centered
        width={760}
        // A fixed size: more results than fit scroll sideways in one row.
        className="visitor-result-modal"
      >
        <SelectVisitorContext.Provider value={selectVisitor}>
          {searchResults}
        </SelectVisitorContext.Provider>
      </Modal>
      <div className="visitor-result-grid">
        {editor ? (
          <VisitorQuickEdit
            key={editor.kind === 'visitor' ? editor.person._id : 'new'}
            person={editor.kind === 'visitor' ? editor.person : null}
            prefill={editor.kind === 'new' ? editor.prefill : undefined}
            backLabel={
              editor.kind === 'visitor' && search ? 'Back to results' : 'Back to search'
            }
            onBack={() => setEditor(null)}
            // Once saved, the new visitor opens like any other, with all their tabs.
            onCreated={visitorId =>
              setEditor({ kind: 'visitor', person: { _id: visitorId } })
            }
          />
        ) : null}
      </div>
    </div>
  );
};

interface Props {
  match: match<{ boothId: string }>;
}

// The registration page of a parking card booth. Every booth of this type shares the page; the
// booth comes from the route.
const BoothRegistration = ({ match }: Props) => {
  const { boothId } = match.params;
  const { data, loading } = useQuery(SECURITY_BOOTH_BY_ID, { variables: { _id: boothId } });
  const booth = data?.securityBoothById;

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }

  // A booth of another type has its own page.
  if (!booth?.name || booth.boothType !== SecurityBoothTypes.PARKING_CARD) {
    return <Empty description="Booth not found" />;
  }

  // Keyed by booth, so moving to another booth of the same type starts afresh.
  return (
    <IssuingBoothContext.Provider value={boothId}>
      <ScanForm key={boothId} boothName={booth.name} />
    </IssuingBoothContext.Provider>
  );
};

export default BoothRegistration;
