import React, { type ReactNode, useCallback, useState } from 'react';
import { InputMask } from '@react-input/mask';
import { Button, Collapse, Form, Space } from 'antd';
import { CameraOutlined, SearchOutlined, UserAddOutlined } from '@ant-design/icons';

import { useBreadcrumbs } from 'meteor/idreesia-common/hooks/common';
import {
  VisitorTokenTypes,
  type VisitorTokenTypeValue,
} from 'meteor/idreesia-common/constants/security';
import TakePicture from '/imports/ui/modules/helpers/controls/picture/take-picture';
import SearchResult from './search-result';
import PhoneSearchResult from './phone-search-result';
import ImageSearchResult from './image-search-result';
import TokenSearchResult from './token-search-result';
import SelectVisitorContext from './select-visitor-context';
import VisitorQuickEdit, { type RegistrationPrefill } from './visitor-quick-edit';
import useCanCreateVisitors from '../use-can-create-visitors';
import type { CardPerson } from './visitor-card';

interface FormValues {
  cnicNumber?: string;
  phoneNumber?: string;
  bagToken?: string;
  parkingToken?: string;
  /** Base64 JPEG data (no data: prefix), as TakePicture hands it back. */
  imageData?: string;
}

// The masks fill in as digits are typed, so a value only counts once every digit is there.
const CompleteCnic = /^\d{5}-\d{7}-\d$/;
const CompletePhone = /^\d{4}-\d{7}$/;

type SearchInput =
  | { kind: 'image'; imageData: string }
  | { kind: 'cnic'; cnicNumber: string }
  | { kind: 'phone'; phoneNumber: string }
  | { kind: 'token'; tokenType: VisitorTokenTypeValue; tokenNumber: string };

// `id` changes on every click, so searching again with the same value runs the search again.
type Search = SearchInput & { id: number };

// One field is searched with: the first one, top to bottom, that holds a usable value (a
// complete CNIC or phone number, a token number, a photo).
const pickSearch = (values: FormValues | undefined): SearchInput | null => {
  const { imageData, cnicNumber, phoneNumber, bagToken, parkingToken } = values ?? {};
  if (cnicNumber && CompleteCnic.test(cnicNumber)) return { kind: 'cnic', cnicNumber };
  if (phoneNumber && CompletePhone.test(phoneNumber)) return { kind: 'phone', phoneNumber };
  if (bagToken?.trim()) {
    return { kind: 'token', tokenType: VisitorTokenTypes.BAG, tokenNumber: bagToken.trim() };
  }
  if (parkingToken?.trim()) {
    return {
      kind: 'token',
      tokenType: VisitorTokenTypes.PARKING,
      tokenNumber: parkingToken.trim(),
    };
  }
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

// The Image field's control: a large photo placeholder that opens the Take Picture dialog and
// shows the captured photo in its place.
const ImageInput = ({ value, onChange }: ImageInputProps) => (
  <TakePicture
    onPictureCaptured={(imageData) => onChange?.(imageData)}
    renderTrigger={(open) => (
      <button
        type="button"
        className="visitor-registration-image"
        onClick={open}
        aria-label="Take picture"
      >
        {value ? (
          <img src={`data:image/jpeg;base64,${value}`} alt="Visitor" />
        ) : (
          <span className="visitor-registration-image-empty">
            <CameraOutlined />
            <span>Click to take picture</span>
          </span>
        )}
      </button>
    )}
  />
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

const ScanForm = () => {
  useBreadcrumbs(['Security', 'Visitor Registration']);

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
  } else if (search?.kind === 'token') {
    searchResults = (
      <TokenSearchResult
        key={search.id}
        tokenType={search.tokenType}
        tokenNumber={search.tokenNumber}
      />
    );
  }

  // Form on the left, results filling the rest of the page width on the right.
  return (
    <div className="visitor-registration-page">
      <Form
        form={form}
        layout="horizontal"
        className="visitor-registration-form"
        // Hidden, not unmounted, while a visitor is open, so the search is still there on the way back.
        hidden={editor != null}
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
                    <Form.Item name="cnicNumber" noStyle>
                      <InputMask
                        mask="_____-_______-_"
                        replacement={{ _: /\d/ }}
                        placeholder="xxxxx-xxxxxxx-x"
                      />
                    </Form.Item>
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
                  <SearchField label="Bag Token">
                    <Form.Item name="bagToken" noStyle>
                      <input type="text" />
                    </Form.Item>
                  </SearchField>
                  <SearchField label="Parking Token">
                    <Form.Item name="parkingToken" noStyle>
                      <input type="text" />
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
      <div className="visitor-result-grid">
        {/* Kept mounted while a visitor is open, so going back doesn't search again. */}
        <div hidden={editor != null}>
          <SelectVisitorContext.Provider value={selectVisitor}>
            {searchResults}
          </SelectVisitorContext.Provider>
        </div>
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

export default ScanForm;
