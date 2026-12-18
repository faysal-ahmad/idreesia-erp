import React, { useContext, useEffect, useState, type ReactNode } from 'react';
import { useApolloClient, useQuery } from '@apollo/client/react';
import { Alert, Button, Collapse, Form, Input, Space } from 'antd';
import { QrcodeOutlined, SearchOutlined } from '@ant-design/icons';

import {
  VisitorCardTypes,
  type VisitorCardTypeValue,
} from 'meteor/idreesia-common/constants/security';
import type {
  SearchVisitorStayByIdQuery,
  VisitorCardByIdQuery,
} from 'meteor/idreesia-common/types/client-operations';
import CapturePhoto from '/imports/ui/modules/helpers/controls/picture/capture-photo';
import { SECURITY_BOOTH_BY_ID } from '/imports/ui/modules/security/setup/security-booths/gql';
import { IssuingBoothContext } from '/imports/ui/modules/security/visitor-cards';
import {
  SECURITY_READ_CARD_BARCODE,
  SEARCH_VISITOR_STAY_BY_ID,
  VISITOR_CARD_BY_BAG_LOCATION,
  VISITOR_CARD_BY_ID,
  VISITOR_CARD_BY_NUMBER,
  VISITOR_STAY_BY_NUMBER,
} from '/imports/ui/modules/security/visitor-registeration/gql';

import SearchVisitorCardModal from './search-visitor-card-modal';
import SearchVisitorStayModal from './search-visitor-stay-modal';

/** The visitor a found card was issued to, as the booth's result card takes them. */
export type FoundVisitor = NonNullable<
  NonNullable<VisitorCardByIdQuery['visitorCardById']>['refVisitor']
>;

/** What a booth issues: a baggage or parking card, or a night stay card. */
export type BoothCardKind = VisitorCardTypeValue | 'night-stay';

type VisitorCard = NonNullable<VisitorCardByIdQuery['visitorCardById']>;
type VisitorStay = NonNullable<SearchVisitorStayByIdQuery['visitorStayById']>;

type Found = { kind: 'card'; card: VisitorCard } | { kind: 'stay'; stay: VisitorStay };

const KindNames: Record<BoothCardKind, string> = {
  [VisitorCardTypes.BAGGAGE]: 'baggage card',
  [VisitorCardTypes.PARKING]: 'parking card',
  'night-stay': 'night stay card',
};

// A whole card number, booth code included, e.g. `G2-2612-0001`.
const FullCardNumber = /^.+-\d{4}-\d+$/;

// The same columns as the search form above it.
const fieldLayout = {
  labelCol: { span: 6 },
  wrapperCol: { span: 18 },
};

interface Props {
  /** The kind of card this booth issues; only that kind is found here. */
  kind: BoothCardKind;
  /** The visitor the card was issued to, as the booth's result card shows them. */
  renderVisitor(person: FoundVisitor): ReactNode;
  /** A visitor is open in the page's editor, e.g. one opened from the dialog: it closes. */
  visitorOpen: boolean;
}

// The Search Card section under the visitor search: finds a card this booth issues by its card
// number, by a photo of it, whose QR code (a barcode on older cards) is read on the server, or, at
// a baggage booth, by where its bags are kept. The card is shown in a dialog.
const SearchCardSection = ({ kind, renderVisitor, visitorOpen }: Props) => {
  const client = useApolloClient();
  const boothId = useContext(IssuingBoothContext) ?? '';
  // Already in the cache: the page loads the booth before showing this section.
  const { data: boothData } = useQuery(SECURITY_BOOTH_BY_ID, {
    variables: { _id: boothId },
    skip: !boothId,
  });
  const boothCode = boothData?.securityBoothById?.code;
  const codePrefix = boothCode ? `${boothCode}-` : '';
  // What follows this booth's code, or a whole number pasted from another booth's card.
  const [cardNumber, setCardNumber] = useState('');
  // Where the bags are kept; baggage booths only. A location holds one card's bags at a time.
  const [bagLocation, setBagLocation] = useState('');
  // Base64 JPEG of the card, as CapturePhoto hands it back.
  const [imageData, setImageData] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [found, setFound] = useState<Found | null>(null);
  const kindName = KindNames[kind];

  const trimmedNumber = cardNumber.trim();
  const isFullNumber = FullCardNumber.test(trimmedNumber);
  const isBaggage = kind === VisitorCardTypes.BAGGAGE;
  const trimmedLocation = isBaggage ? bagLocation.trim() : '';
  const canSearch = Boolean(trimmedNumber || trimmedLocation || imageData);

  const handleCardNumberChange = (value: string) => {
    const trimmed = value.trim();
    // A whole number of this booth's, pasted in: its code is already shown in front.
    const repeatsCode =
      codePrefix &&
      FullCardNumber.test(trimmed) &&
      trimmed.toLowerCase().startsWith(codePrefix.toLowerCase());
    if (repeatsCode) {
      setCardNumber(trimmed.slice(codePrefix.length));
    } else if (value.length > cardNumber.length && /^\d{4,}$/.test(trimmed)) {
      // The dash after the year and month. Only while adding digits, so it can be deleted.
      setCardNumber(`${trimmed.slice(0, 4)}-${trimmed.slice(4)}`);
    } else {
      setCardNumber(value);
    }
    setMessage(null);
  };

  const notFound = (by: string) => `No ${kindName} matches this ${by}.`;

  const findIdByNumber = async () => {
    const variables = {
      cardNumber: isFullNumber ? trimmedNumber : `${codePrefix}${trimmedNumber}`,
    };
    if (kind === 'night-stay') {
      const { data } = await client.query({
        query: VISITOR_STAY_BY_NUMBER,
        variables,
        fetchPolicy: 'no-cache',
      });
      return data?.visitorStayByNumber?._id;
    }
    const { data } = await client.query({
      query: VISITOR_CARD_BY_NUMBER,
      variables,
      fetchPolicy: 'no-cache',
    });
    return data?.visitorCardByNumber?._id;
  };

  // Only outstanding cards: a returned card's location may hold someone else's bags by now.
  const findIdByLocation = async () => {
    const { data } = await client.query({
      query: VISITOR_CARD_BY_BAG_LOCATION,
      variables: { boothId, bagLocation: trimmedLocation },
      fetchPolicy: 'no-cache',
    });
    return data?.visitorCardByBagLocation?._id;
  };

  const readIdFromPhoto = async (photo: string) => {
    const { data } = await client.query({
      query: SECURITY_READ_CARD_BARCODE,
      variables: { imageData: photo },
      fetchPolicy: 'no-cache',
    });
    return data?.securityReadCardBarcode;
  };

  // The card or stay with an id, or why there's none to show. `by` is what it was searched with.
  const lookUp = async (id: string, by: string): Promise<Found | string> => {
    if (kind === 'night-stay') {
      const { data } = await client.query({
        query: SEARCH_VISITOR_STAY_BY_ID,
        variables: { _id: id },
        fetchPolicy: 'network-only',
      });
      const stay = data?.visitorStayById;
      return stay ? { kind: 'stay', stay } : notFound(by);
    }

    const { data } = await client.query({
      query: VISITOR_CARD_BY_ID,
      variables: { _id: id },
      fetchPolicy: 'network-only',
    });
    const card = data?.visitorCardById;
    if (!card) return notFound(by);
    if (card.cardType !== kind) {
      return `This is a ${KindNames[card.cardType as VisitorCardTypeValue] ?? 'different card'}, not a ${kindName}.`;
    }
    return { kind: 'card', card };
  };

  // Searches with the card number when there is one, then the location, then the photo.
  const handleSearch = async () => {
    if (checking || !canSearch) return;
    let by = 'QR code';
    if (trimmedNumber) by = 'card number';
    else if (trimmedLocation) by = 'location';
    setMessage(null);
    setChecking(true);
    try {
      let id: string | null | undefined;
      if (trimmedNumber) id = await findIdByNumber();
      else if (trimmedLocation) id = await findIdByLocation();
      else id = await readIdFromPhoto(imageData ?? '');
      if (!id) {
        if (trimmedNumber) setMessage(notFound(by));
        else if (trimmedLocation) setMessage('No outstanding baggage card has its bags at this location.');
        else {
          setMessage(
            'The QR code could not be read. Please clear and take the picture again, closer and in focus.'
          );
        }
        return;
      }
      const result = await lookUp(id, by);
      if (typeof result === 'string') setMessage(result);
      else setFound(result);
    } catch (error) {
      setMessage((error as Error).message);
    } finally {
      setChecking(false);
    }
  };

  // Empties every field, ready for the next card.
  const handleClear = () => {
    setCardNumber('');
    setBagLocation('');
    setImageData(null);
    setMessage(null);
  };

  const close = () => setFound(null);

  // The editor takes the dialog's place.
  useEffect(() => {
    if (visitorOpen) setFound(null);
  }, [visitorOpen]);

  return (
    <>
      <Collapse
        className="visitor-form-sections search-card"
        defaultActiveKey={['search-card']}
        items={[
          {
            key: 'search-card',
            label: 'Search Card',
            forceRender: true,
            children: (
              <Form
                layout="horizontal"
                className="visitor-registration-form"
                onFinish={handleSearch}
              >
                <Form.Item label="Card No." {...fieldLayout}>
                  <Input
                    aria-label="Card No."
                    // Emptied for another booth's number, which has its own code. Always set:
                    // the input loses focus when a prefix comes or goes.
                    prefix={<span>{isFullNumber ? '' : codePrefix}</span>}
                    placeholder="2612-0001"
                    value={cardNumber}
                    onChange={event => handleCardNumberChange(event.target.value)}
                  />
                </Form.Item>
                {isBaggage ? (
                  <Form.Item label="Location" {...fieldLayout}>
                    <Input
                      aria-label="Location"
                      placeholder="e.g. Rack 3, Shelf B"
                      value={bagLocation}
                      onChange={event => {
                        setBagLocation(event.target.value);
                        setMessage(null);
                      }}
                    />
                  </Form.Item>
                ) : null}
                <Form.Item label="QR Code" {...fieldLayout}>
                  {imageData ? (
                    <img
                      className="visitor-card-form-photo"
                      src={`data:image/jpeg;base64,${imageData}`}
                      alt="Card"
                    />
                  ) : (
                    <CapturePhoto
                      title={`Take Photo of the ${kindName.replace(/^./, c => c.toUpperCase())}`}
                      onPictureCaptured={setImageData}
                      renderTrigger={open => (
                        <Button icon={<QrcodeOutlined />} onClick={open}>
                          Take Picture
                        </Button>
                      )}
                    />
                  )}
                </Form.Item>
                {message ? (
                  <Form.Item wrapperCol={{ offset: 6, span: 18 }}>
                    <Alert type="warning" showIcon message={message} />
                  </Form.Item>
                ) : null}
                <Form.Item wrapperCol={{ span: 24 }} className="visitor-registration-actions">
                  <Space size={8} className="visitor-registration-search-buttons">
                    <Button onClick={handleClear} disabled={checking}>
                      Clear
                    </Button>
                    <Button
                      type="primary"
                      htmlType="submit"
                      icon={<SearchOutlined />}
                      loading={checking}
                      disabled={!canSearch}
                    >
                      Search
                    </Button>
                  </Space>
                </Form.Item>
              </Form>
            ),
          },
        ]}
      />
      {found?.kind === 'card' ? (
        <SearchVisitorCardModal
          card={found.card}
          renderVisitor={renderVisitor}
          onClose={close}
        />
      ) : null}
      {found?.kind === 'stay' ? (
        <SearchVisitorStayModal
          stay={found.stay}
          renderVisitor={renderVisitor}
          onClose={close}
        />
      ) : null}
    </>
  );
};

export default SearchCardSection;
