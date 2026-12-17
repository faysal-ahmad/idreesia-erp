import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Form, Input, Modal, Space, Spin, Table, Tag } from 'antd';
import { PlusCircleOutlined, SyncOutlined } from '@ant-design/icons';
import { message } from '/imports/ui/antd-feedback';

import {
  OrgLocationAllowedChildTypes,
  OrgLocationTypes,
} from 'meteor/idreesia-common/constants/organization';

import NewForm, { type NewLocationFormValues } from './new-form';
import {
  ORG_LOCATION_TYPE_COLORS,
  ORG_LOCATION_TYPE_LABELS,
  parentIdFromPath,
  type LocationRecord,
} from './org-location-types';

const TABLE_HEADER_ROW_HEIGHT = 55;
const VIEWPORT_BOTTOM_GAP = 16;

interface TreeRow extends LocationRecord {
  children?: TreeRow[];
}

const buildTree = (locations: LocationRecord[]): TreeRow[] => {
  const rows = new Map<string, TreeRow>(
    locations.map(l => [l._id, { ...l }])
  );
  const roots: TreeRow[] = [];
  rows.forEach(row => {
    const parent = row.parentId ? rows.get(row.parentId) : undefined;
    if (parent) (parent.children ??= []).push(row);
    else roots.push(row);
  });
  return roots;
};

/**
 * Keeps the rows whose name matches, with all their descendants (so a matching
 * city still lists its mehfils) and their ancestors (so a match always shows
 * where it sits). Other branches are dropped.
 */
const filterTree = (rows: TreeRow[], term: string): TreeRow[] =>
  rows.flatMap(row => {
    if (row.name.toLowerCase().includes(term)) return [row];
    const children = row.children ? filterTree(row.children, term) : [];
    return children.length > 0 ? [{ ...row, children }] : [];
  });

const collectParentKeys = (rows: TreeRow[]): string[] =>
  rows.flatMap(row =>
    row.children ? [row._id, ...collectParentKeys(row.children)] : []
  );

export interface NewLocationValues {
  name: string;
  type: LocationRecord['type'];
  parentId: string | null;
}

interface Props {
  locations: LocationRecord[];
  /** True while there is nothing to show yet, or the data is reloading. */
  loading: boolean;
  /** Adding locations and moving them by drag-and-drop. */
  canManage?: boolean;
  showObservers?: boolean;
  locationPath(locationId: string): string;
  /** Where a committee's name links to; plain text when omitted. */
  committeePath?(locationId: string, committeeId: string): string;
  onCreate(values: NewLocationValues): Promise<unknown>;
  onMove(location: LocationRecord, parentId: string): Promise<unknown>;
  onRefresh(): Promise<unknown>;
}

/**
 * The organization locations as a searchable tree, with the committees of
 * each. Shared by Admin and Mehfil Coordination: the caller loads the
 * locations and runs the mutations, through its own module's API.
 */
const LocationsTree = ({
  locations,
  loading,
  canManage = true,
  showObservers = false,
  locationPath,
  committeePath,
  onCreate,
  onMove,
  onRefresh,
}: Props) => {
  const [creating, setCreating] = useState(false);
  const [showNewFormModal, setShowNewFormModal] = useState(false);
  const [newForm] = Form.useForm<NewLocationFormValues>();
  const [dragId, setDragId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollY, setScrollY] = useState(360);
  const [searchText, setSearchText] = useState('');
  const [expandedKeys, setExpandedKeys] = useState<string[]>([]);

  const byId = useMemo(
    () => new Map(locations.map(l => [l._id, l])),
    [locations]
  );
  const fullTree = useMemo(() => buildTree(locations), [locations]);
  const searchTerm = searchText.trim().toLowerCase();
  const tree = useMemo(
    () => (searchTerm ? filterTree(fullTree, searchTerm) : fullTree),
    [fullTree, searchTerm]
  );

  // Searching opens every branch so the matches are visible; clearing the
  // search goes back to just the top level. Reloading the data keeps the
  // current expansion; it only resets when the search text changes or the
  // first data arrives.
  const hasLocations = locations.length > 0;
  useEffect(() => {
    setExpandedKeys(
      searchTerm ? collectParentKeys(tree) : fullTree.map(row => row._id)
    );
  }, [searchTerm, hasLocations]);

  // A drop target is valid when the dragged location may be a direct child of
  // it, and it is not the current parent, itself, or inside the dragged subtree.
  const canDrop = (draggedId: string | null, targetId: string) => {
    const dragged = draggedId ? byId.get(draggedId) : undefined;
    const target = byId.get(targetId);
    if (!dragged || !target) return false;
    if (dragged.type === OrgLocationTypes.ROOT) return false;
    if (dragged._id === target._id) return false;
    if (dragged.parentId === target._id) return false;
    if (target.allParentIds.includes(dragged._id)) return false;
    return OrgLocationAllowedChildTypes[target.type].includes(dragged.type);
  };

  const resetDrag = () => {
    setDragId(null);
    setOverId(null);
  };

  const handleDrop = (targetId: string) => {
    const dragged = dragId ? byId.get(dragId) : undefined;
    const target = byId.get(targetId);
    const valid = canDrop(dragId, targetId);
    resetDrag();
    if (!dragged || !target || !valid) return;

    Modal.confirm({
      title: `Move "${dragged.name}" under "${target.name}"?`,
      content: 'Everything inside it moves along.',
      okText: 'Move',
      onOk: () =>
        onMove(dragged, target._id)
          .then(() => {
            message.success('Location moved', 2);
          })
          .catch((error: Error) => {
            message.error(error.message, 5);
          }),
    });
  };

  // Sizes the table body to the space left in the page, so only the rows
  // scroll and the toolbar stays in view.
  const updateScrollY = () => {
    requestAnimationFrame(() => {
      const container = containerRef.current;
      if (!container) return;
      const table = container.querySelector('.list-table');
      if (!table) return;

      const title = table.querySelector('.ant-table-title');
      const thead = table.querySelector('.ant-table-thead');
      const titleBottom = title
        ? title.getBoundingClientRect().bottom
        : table.getBoundingClientRect().top;
      const theadHeight = thead
        ? Math.ceil((thead as HTMLElement).getBoundingClientRect().height)
        : TABLE_HEADER_ROW_HEIGHT;

      const contentEl = container.closest(
        '.ant-layout-content'
      ) as HTMLElement | null;
      let bottomLimit = window.innerHeight;
      if (contentEl) {
        const paddingBottom =
          Number.parseFloat(getComputedStyle(contentEl).paddingBottom) || 0;
        bottomLimit = contentEl.getBoundingClientRect().bottom - paddingBottom;
      }

      const nextScrollY = Math.max(
        200,
        Math.floor(bottomLimit - titleBottom - theadHeight - VIEWPORT_BOTTOM_GAP)
      );
      setScrollY(prev => (Math.abs(nextScrollY - prev) > 2 ? nextScrollY : prev));
    });
  };

  useEffect(() => {
    updateScrollY();
    window.addEventListener('resize', updateScrollY);
    return () => window.removeEventListener('resize', updateScrollY);
  });

  if (loading && !hasLocations) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }

  const columns: any[] = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      width: '33%',
      render: (text: string, record: TreeRow) => (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
          }}
        >
          <Link to={locationPath(record._id)}>{text}</Link>
          <Tag color={ORG_LOCATION_TYPE_COLORS[record.type]} style={{ marginInlineEnd: 0 }}>
            {ORG_LOCATION_TYPE_LABELS[record.type]}
          </Tag>
        </div>
      ),
    },
    {
      title: 'Committees',
      dataIndex: 'committees',
      key: 'committees',
      render: (committees: TreeRow['committees'], record: TreeRow) =>
        committees.map((committee, index) => (
          <React.Fragment key={committee._id}>
            {index > 0 ? ', ' : null}
            {committeePath ? (
              <Link to={committeePath(record._id, committee._id)}>
                {committee.name}
              </Link>
            ) : (
              committee.name
            )}
          </React.Fragment>
        )),
    },
    ...(showObservers
      ? [
          {
            title: 'Observers',
            dataIndex: 'observerCount',
            key: 'observers',
            width: 100,
          },
        ]
      : []),
  ];

  const handleCloseNewForm = () => {
    setShowNewFormModal(false);
    newForm.resetFields();
  };

  const handleCreate = () =>
    newForm
      .validateFields()
      .then(values => {
        setCreating(true);
        return onCreate({
          name: values.name,
          type: values.type,
          parentId: parentIdFromPath(values.parentPath),
        });
      })
      .then(() => {
        message.success('Location created', 2);
        handleCloseNewForm();
      })
      .catch((error: Error) => {
        if (error?.message) message.error(error.message, 5);
      })
      .finally(() => setCreating(false));

  const handleRefresh = () => {
    onRefresh()
      .then(() => {
        message.success('Data Reloaded', 2);
      })
      .catch((error: Error) => {
        message.error(error.message, 5);
      });
  };

  const getTableHeader = () => (
    <div className="list-table-header">
      <Space size={12}>
        {canManage ? (
          <Button
            type="primary"
            icon={<PlusCircleOutlined />}
            onClick={() => {
              newForm.resetFields();
              setShowNewFormModal(true);
            }}
          >
            New Location
          </Button>
        ) : null}
      </Space>
      <div className="list-table-header-utilities">
        <Space size={8}>
          <Input.Search
            allowClear
            placeholder="Search locations"
            style={{ width: 280 }}
            value={searchText}
            onChange={event => setSearchText(event.target.value)}
          />
          <Button
            icon={<SyncOutlined />}
            onClick={handleRefresh}
            title="Reload Data"
          />
        </Space>
      </div>
    </div>
  );

  return (
    <div className="list-container org-locations-list" ref={containerRef}>
      <Table
        className="list-table"
        rowKey="_id"
        dataSource={tree}
        columns={columns}
        title={getTableHeader}
        loading={loading}
        bordered
        size="middle"
        tableLayout="fixed"
        pagination={false}
        scroll={{ y: scrollY }}
        locale={{ emptyText: searchTerm ? 'No matching locations' : 'No data' }}
        expandable={{
          expandedRowKeys: expandedKeys,
          onExpandedRowsChange: keys => setExpandedKeys(keys as string[]),
        }}
        onRow={(record: TreeRow) => {
          if (!canManage) return {};
          let dropClass = '';
          if (dragId && overId === record._id) {
            dropClass = canDrop(dragId, record._id)
              ? 'org-location-row-drop-valid'
              : 'org-location-row-drop-invalid';
          }
          const classes = [
            dragId === record._id ? 'org-location-row-dragging' : '',
            dropClass,
          ];
          return {
            className: classes.filter(Boolean).join(' '),
            draggable: record.type !== OrgLocationTypes.ROOT,
            onDragStart: (event: React.DragEvent) => {
              const { dataTransfer } = event;
              dataTransfer.effectAllowed = 'move';
              dataTransfer.setData('text/plain', record._id);
              setDragId(record._id);
            },
            onDragOver: (event: React.DragEvent) => {
              if (!dragId) return;
              if (canDrop(dragId, record._id)) event.preventDefault();
              if (overId !== record._id) setOverId(record._id);
            },
            onDrop: (event: React.DragEvent) => {
              event.preventDefault();
              handleDrop(record._id);
            },
            onDragEnd: resetDrag,
          };
        }}
      />

      <Modal
        title="New Location"
        open={showNewFormModal}
        width={720}
        okText="Save"
        confirmLoading={creating}
        onOk={handleCreate}
        onCancel={handleCloseNewForm}
        destroyOnHidden
      >
        <NewForm form={newForm} locations={locations} />
      </Modal>
    </div>
  );
};

export default LocationsTree;
