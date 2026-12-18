import React, { Component, Fragment, type CSSProperties } from 'react';
import { useQuery, useMutation } from '@apollo/client/react';
import dayjs from 'dayjs';

import { find } from 'meteor/idreesia-common/utilities/lodash';
import { VISITOR_REPORT_SORT_BY as SORT_BY } from 'meteor/idreesia-common/constants/security/list-options';
import {
  StayReasons,
  VehicleTypeNames,
  VisitorCardStatus,
  type VehicleTypeValue,
} from 'meteor/idreesia-common/constants/security';
import { Formats } from 'meteor/idreesia-common/constants';
import {
  Button,
  Pagination,
  Modal,
  Spin,
  Table,
  Tag,
  Tooltip,
} from 'antd';
import { message } from '/imports/ui/antd-feedback';
import { VisitorName } from '/imports/ui/modules/security/common/controls';
import { useUserNameMap } from '/imports/ui/modules/security/common/hooks';
import { baggageSummary } from '/imports/ui/modules/security/visitor-cards';
import { SortableColumnHeader } from '/imports/ui/modules/helpers/controls';

import ListFilter, { VisitorReportFilterChips } from './list-filter';
import FixSpelling from './fix-spelling';
import useCanEditVisitors from '../visitor-registeration/use-can-edit-visitors';
import ViewForm from '../visitor-stays/view-form';
import type { PageParams } from './list-container';

import {
  FIX_NAME_SPELLING,
  PAGED_VISITOR_REPORT,
} from './gql';

const LinkStyle: CSSProperties = {
  width: '100%',
  color: '#1890FF',
  cursor: 'pointer',
};

const StayDetailDivStyle: CSSProperties = {
  width: '100%',
  color: '#1890FF',
  cursor: 'pointer',
};

const SPELLING_TYPE = {
  NAME: 'name',
};

const TABLE_HEADER_ROW_HEIGHT = 55;
const VIEWPORT_BOTTOM_GAP = 16;

interface VisitorRecord {
  _id: string;
  name: string;
  imageUrl?: string | null;
  city?: string | null;
  country?: string | null;
  criminalRecord?: string | null;
  otherNotes?: string | null;
}

interface VisitorStay {
  _id: string;
  fromDate?: string | null;
  toDate?: string | null;
  numOfDays?: number | null;
  stayReason?: string | null;
  stayAllowedBy?: string | null;
}

interface VisitorCard {
  _id: string;
  baggageDetails?: string | null;
  bagLocation?: string | null;
  vehicleType?: string | null;
  registrationNumber?: string | null;
  status?: string | null;
  issuedAt?: string | null;
  issuedBy?: string | null;
  returnedAt?: string | null;
}

/** One visitor on the report, with their stays and cards in the date range. */
interface VisitorRow {
  _id: string;
  latestActivityDate?: string | null;
  visitor: VisitorRecord;
  stays: VisitorStay[];
  baggageCards: VisitorCard[];
  parkingCards: VisitorCard[];
}

interface PagedVisitorRows {
  totalResults: number;
  data: VisitorRow[];
}

const formatDate = (value?: string | null) =>
  value ? dayjs(Number(value)).format('DD MMM, YYYY') : '';
const formatDateTime = (value?: string | null) =>
  value ? dayjs(Number(value)).format(Formats.DATE_TIME_FORMAT) : '';

interface ListProps {
  pageIndex?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: string;
  queryString?: string;
  queryParams?: Record<string, unknown>;
  setPageParams(params: PageParams): void;
  handleItemSelected(visitor: { _id: string }): void;
  fixNameSpelling(args: {
    variables: { existingSpelling: string; newSpelling: string };
  }): Promise<unknown>;
  refreshData?: () => Promise<unknown>;
  loading?: boolean;
  pagedVisitorRows?: PagedVisitorRows;
  // Who issued each card, by user id, for the card tooltips.
  issuerNames: Record<string, string>;
  // Fixing a name's spelling needs the Edit Visitors permission.
  canEditVisitors: boolean;
}

interface ListState {
  showViewDialog: boolean;
  visitorStayId: string | null;
  showFixSpellingDialog: boolean;
  spellingType: string | null;
  existingSpelling: string | null;
  scrollY: number;
}

interface ListFilterQueryParams {
  startDate?: string;
  endDate?: string;
  name?: string;
  city?: string;
  stayReason?: string;
  additionalInfo?: string;
  activities?: string;
}

const emptyPagedVisitorRows: PagedVisitorRows = {
  data: [],
  totalResults: 0,
};

class List extends Component<ListProps, ListState> {
  containerRef = React.createRef<HTMLDivElement>();

  state: ListState = {
    showViewDialog: false,
    visitorStayId: null,
    showFixSpellingDialog: false,
    spellingType: null,
    existingSpelling: null,
    scrollY: 360,
  };

  componentDidMount() {
    this.updateScrollY();
    window.addEventListener('resize', this.updateScrollY);
  }

  componentDidUpdate() {
    this.updateScrollY();
  }

  componentWillUnmount() {
    window.removeEventListener('resize', this.updateScrollY);
  }

  updateScrollY = () => {
    // Measure after layout so filter chips in the table title are included.
    requestAnimationFrame(() => {
      const container = this.containerRef.current;
      if (!container) return;

      const table = container.querySelector('.list-table');
      if (!table) return;

      const title = table.querySelector('.ant-table-title');
      const footer = table.querySelector('.ant-table-footer');
      const thead = table.querySelector('.ant-table-thead');
      const titleBottom = title
        ? title.getBoundingClientRect().bottom
        : table.getBoundingClientRect().top;
      const theadHeight = thead
        ? Math.ceil((thead as HTMLElement).getBoundingClientRect().height)
        : TABLE_HEADER_ROW_HEIGHT;
      const footerHeight = footer
        ? Math.ceil((footer as HTMLElement).getBoundingClientRect().height)
        : 64;

      // Stay inside Layout.Content's padding box (padding: 24), not the
      // window edge — otherwise chips grow the title and clip pagination.
      const contentEl = container.closest(
        '.ant-layout-content'
      ) as HTMLElement | null;
      let bottomLimit = window.innerHeight;
      if (contentEl) {
        const paddingBottom =
          Number.parseFloat(getComputedStyle(contentEl).paddingBottom) || 0;
        bottomLimit =
          contentEl.getBoundingClientRect().bottom - paddingBottom;
      }

      const nextScrollY = Math.max(
        200,
        Math.floor(
          bottomLimit -
            titleBottom -
            theadHeight -
            footerHeight -
            VIEWPORT_BOTTOM_GAP
        )
      );

      if (Math.abs(nextScrollY - this.state.scrollY) > 2) {
        this.setState({ scrollY: nextScrollY });
      }
    });
  };

  getNameColumn = () => {
    const { sortBy, sortOrder } = this.props;

    return {
      title: () => (
        <SortableColumnHeader
          headerKey={SORT_BY.NAME}
          title="Name"
          sortBy={sortBy}
          sortOrder={sortOrder as 'asc' | 'desc' | undefined}
          handleSortChange={this.handleSortChange}
        />
      ),
      key: 'name',
      render: (_text: unknown, record: VisitorRow) => (
        <VisitorName
          visitor={{
            _id: record.visitor._id,
            name: record.visitor.name,
            imageUrl: record.visitor.imageUrl ?? undefined,
          }}
          onVisitorNameClicked={(visitor) => this.props.handleItemSelected(visitor)}
        />
      ),
    };
  };

  getCityCountryColumn = () => {
    const { sortBy, sortOrder } = this.props;

    return {
      title: () => (
        <SortableColumnHeader
          headerKey={SORT_BY.CITY}
          title="City / Country"
          sortBy={sortBy}
          sortOrder={sortOrder as 'asc' | 'desc' | undefined}
          handleSortChange={this.handleSortChange}
        />
      ),
      key: 'cityCountry',
      width: 180,
      render: (_text: unknown, record: VisitorRow) => {
        const { visitor } = record;
        return [visitor.city, visitor.country].filter(Boolean).join(', ');
      },
    };
  };

  // One line per stay: the dates (opening the stay), then its reason and who allowed it.
  getNightStayColumn = () => ({
    title: 'Night Stay',
    key: 'nightStay',
    width: 300,
    render: (_text: unknown, record: VisitorRow) => {
      if (record.stays.length === 0) return '—';
      return record.stays.map(stay => {
        const days = stay.numOfDays;
        const detail =
          days === 1
            ? `1 day - [${formatDate(stay.fromDate)}]`
            : `${days} days - [${formatDate(stay.fromDate)} - ${formatDate(stay.toDate)}]`;
        const reason = stay.stayReason
          ? find(StayReasons, ({ _id }) => _id === stay.stayReason)?.name
          : null;

        return (
          <div key={stay._id} className="visitor-report-entry">
            <div
              style={StayDetailDivStyle}
              onClick={() => {
                this.handleStayDetailClicked(stay._id);
              }}
            >
              {detail}
            </div>
            {reason || stay.stayAllowedBy ? (
              <div className="visitor-report-entry-meta">
                {reason}
                {reason && stay.stayAllowedBy ? ' · ' : null}
                {stay.stayAllowedBy ? this.renderAllowedBy(stay.stayAllowedBy) : null}
              </div>
            ) : null}
          </div>
        );
      });
    },
  });

  renderAllowedBy = (text: string) =>
    this.props.canEditVisitors ? (
      <span
        style={LinkStyle}
        onClick={() => {
          this.handleFixSpellingShow(SPELLING_TYPE.NAME, text);
        }}
      >
        {text}
      </span>
    ) : (
      text
    );

  renderCard = (card: VisitorCard, details: string | null | undefined) => {
    const { issuerNames } = this.props;
    const isOut = card.status === VisitorCardStatus.ISSUED;
    const issuedBy = card.issuedBy ? issuerNames[card.issuedBy] : null;

    return (
      <Tooltip
        key={card._id}
        title={
          <>
            {details ? <div>{details}</div> : null}
            <div>
              Issued {formatDateTime(card.issuedAt)}
              {issuedBy ? ` by ${issuedBy}` : ''}
            </div>
            {card.returnedAt ? <div>Returned {formatDateTime(card.returnedAt)}</div> : null}
          </>
        }
      >
        <div className="visitor-report-entry visitor-report-card">
          <span className="visitor-report-card-date">{formatDate(card.issuedAt)}</span>
          {details ? <span className="visitor-report-card-details">{details}</span> : null}
          <Tag color={isOut ? 'orange' : 'default'}>{isOut ? 'Outstanding' : 'Returned'}</Tag>
        </div>
      </Tooltip>
    );
  };

  getBaggageColumn = () => ({
    title: 'Baggage',
    key: 'baggage',
    width: 240,
    render: (_text: unknown, record: VisitorRow) =>
      record.baggageCards.length === 0
        ? '—'
        : record.baggageCards.map(card => this.renderCard(card, baggageSummary(card))),
  });

  getParkingColumn = () => ({
    title: 'Parking',
    key: 'parking',
    width: 240,
    render: (_text: unknown, record: VisitorRow) =>
      record.parkingCards.length === 0
        ? '—'
        : record.parkingCards.map(card =>
            this.renderCard(
              card,
              [
                VehicleTypeNames[card.vehicleType as VehicleTypeValue],
                card.registrationNumber,
              ]
                .filter(Boolean)
                .join(' · ')
            )
          ),
  });

  getLatestActivityColumn = () => {
    const { sortBy, sortOrder } = this.props;

    return {
      title: () => (
        <SortableColumnHeader
          headerKey={SORT_BY.ACTIVITY_DATE}
          title="Last Activity"
          sortBy={sortBy}
          sortOrder={sortOrder as 'asc' | 'desc' | undefined}
          handleSortChange={this.handleSortChange}
        />
      ),
      key: 'latestActivityDate',
      width: 150,
      render: (_text: unknown, record: VisitorRow) => formatDate(record.latestActivityDate),
    };
  };

  getColumns = () => [
    this.getNameColumn(),
    this.getCityCountryColumn(),
    this.getNightStayColumn(),
    this.getBaggageColumn(),
    this.getParkingColumn(),
    this.getLatestActivityColumn(),
  ];

  getRowClassName = (record: VisitorRow) => {
    if (record.visitor.criminalRecord) return 'visitors-list-row-alert';
    if (record.visitor.otherNotes) return 'visitors-list-row-warning';
    return '';
  };

  handleSortChange = (sortBy: string, sortOrder: string) => {
    const { setPageParams } = this.props;
    setPageParams({
      sortBy,
      sortOrder,
    });
  };

  onChange = (pageIndex: number, pageSize: number) => {
    const { setPageParams } = this.props;
    setPageParams({
      pageIndex: pageIndex - 1,
      pageSize,
    });
  };

  onShowSizeChange = (pageIndex: number, pageSize: number) => {
    const { setPageParams } = this.props;
    setPageParams({
      pageIndex: pageIndex - 1,
      pageSize,
    });
  };

  handleStayDetailClicked = (visitorStayId: string) => {
    this.setState({
      visitorStayId,
      showViewDialog: true,
    });
  };

  handleStayDetailClose = () => {
    this.setState({
      visitorStayId: null,
      showViewDialog: false,
    });
  };

  handleFixSpellingShow = (spellingType: string, existingSpelling: string) => {
    this.setState({
      spellingType,
      existingSpelling,
      showFixSpellingDialog: true,
    });
  };

  handleFixSpellingSave = (
    spellingType: string,
    existingSpelling: string,
    newSpelling: string
  ) => {
    const { fixNameSpelling } = this.props;
    this.setState({
      spellingType: null,
      existingSpelling: null,
      showFixSpellingDialog: false,
    });

    if (existingSpelling !== newSpelling) {
      fixNameSpelling({
        variables: {
          existingSpelling,
          newSpelling,
        },
      }).catch((error: Error) => {
        message.error(error.message, 5);
      });
    }
  };

  handleFixSpellingClose = () => {
    this.setState({
      spellingType: null,
      existingSpelling: null,
      showFixSpellingDialog: false,
    });
  };

  getTableHeader = () => {
    const { queryParams, setPageParams, refreshData } = this.props;
    const filterProps = {
      queryParams: queryParams as ListFilterQueryParams,
      setPageParams,
      refreshData,
    };

    return (
      <div className="list-table-header">
        <div />
        <div className="list-table-header-utilities">
          <ListFilter {...filterProps} />
          <VisitorReportFilterChips {...filterProps} />
        </div>
      </div>
    );
  };

  render() {
    const { loading } = this.props;
    if (loading) {
      return (
        <div style={{ textAlign: 'center', padding: '80px 0' }}>
          <Spin size="large" />
        </div>
      );
    }

    const {
      visitorStayId,
      showViewDialog,
      spellingType,
      existingSpelling,
      showFixSpellingDialog,
      scrollY,
    } = this.state;
    const {
      pageIndex,
      pageSize,
      pagedVisitorRows = emptyPagedVisitorRows,
    } = this.props;
    const { totalResults, data } = pagedVisitorRows;

    const numPageIndex = pageIndex ? pageIndex + 1 : 1;
    const numPageSize = pageSize || 20;

    const viewForm =
      visitorStayId && showViewDialog ? (
        <ViewForm visitorStayId={visitorStayId} />
      ) : null;

    const fixSpellingForm =
      spellingType && existingSpelling && showFixSpellingDialog ? (
        <FixSpelling
          spellingType={spellingType}
          existingSpelling={existingSpelling}
          onSave={this.handleFixSpellingSave}
          onCancel={this.handleFixSpellingClose}
        />
      ) : null;

    return (
      <Fragment>
        <div className="list-container" ref={this.containerRef}>
          <Table
            className="list-table"
            rowKey="_id"
            dataSource={data}
            columns={this.getColumns() as any[]}
            title={this.getTableHeader}
            rowClassName={this.getRowClassName}
            bordered
            size="medium"
            tableLayout="fixed"
            pagination={false}
            scroll={{ y: scrollY }}
            footer={() => (
              <Pagination
                current={numPageIndex}
                pageSize={numPageSize}
                showSizeChanger
                showTotal={(total, range) =>
                  `${range[0]}-${range[1]} of ${total} items`
                }
                onChange={this.onChange}
                onShowSizeChange={this.onShowSizeChange}
                total={totalResults}
              />
            )}
          />
        </div>
        <Modal
          title="Visitor Stay"
          open={showViewDialog}
          onCancel={this.handleStayDetailClose}
          width={400}
          footer={[
            <Button
              key="close"
              type="primary"
              onClick={this.handleStayDetailClose}
            >
              Close
            </Button>,
          ]}
        >
          <div>{viewForm}</div>
        </Modal>
        <Modal
          title="Fix Spelling"
          open={showFixSpellingDialog}
          onCancel={this.handleFixSpellingClose}
          width={600}
          footer={null}
        >
          <div>{fixSpellingForm}</div>
        </Modal>
      </Fragment>
    );
  }
}

interface ListWithDataProps extends Omit<
  ListProps,
  | 'fixNameSpelling'
  | 'pagedVisitorRows'
  | 'issuerNames'
  | 'loading'
  | 'refreshData'
  | 'canEditVisitors'
> {}

const ListWithData = (props: ListWithDataProps) => {
  const { queryString = '' } = props;
  const { data, loading, refetch } = useQuery(PAGED_VISITOR_REPORT, {
    variables: { queryString },
  });
  const canEditVisitors = useCanEditVisitors();
  const [fixNameSpelling] = useMutation(FIX_NAME_SPELLING, {
    refetchQueries: ['pagedSecurityVisitors', 'pagedVisitorReport'],
  });

  const pagedData = data?.pagedVisitorReport;
  const rows = (pagedData?.data ?? []).flatMap((row): VisitorRow[] => {
    const visitor = row?.visitor;
    const name = visitor?.sharedData?.name;
    if (row?._id == null || visitor?._id == null || name == null) return [];

    const present = <T,>(items: (T | null | undefined)[] | null | undefined) =>
      (items ?? []).flatMap(item => (item ? [item] : []));

    return [
      {
        _id: row._id,
        latestActivityDate: row.latestActivityDate,
        visitor: {
          _id: visitor._id,
          name,
          imageUrl: visitor.sharedData?.imageUrl,
          city: visitor.visitorData?.city,
          country: visitor.visitorData?.country,
          criminalRecord: visitor.visitorData?.criminalRecord,
          otherNotes: visitor.visitorData?.otherNotes,
        },
        stays: present(row.stays).flatMap(stay => (stay._id ? [{ ...stay, _id: stay._id }] : [])),
        baggageCards: present(row.baggageCards).flatMap(card =>
          card._id ? [{ ...card, _id: card._id }] : []
        ),
        parkingCards: present(row.parkingCards).flatMap(card =>
          card._id ? [{ ...card, _id: card._id }] : []
        ),
      },
    ];
  });
  const issuerNames = useUserNameMap(
    rows.flatMap(row => [...row.baggageCards, ...row.parkingCards].map(card => card.issuedBy))
  );

  return (
    <List
      {...props}
      loading={loading}
      pagedVisitorRows={{ totalResults: pagedData?.totalResults ?? 0, data: rows }}
      issuerNames={issuerNames}
      fixNameSpelling={fixNameSpelling}
      canEditVisitors={canEditVisitors}
      refreshData={refetch}
    />
  );
};

export default ListWithData;
