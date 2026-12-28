import React, { useEffect, useRef, useState } from 'react';
import { Input, Space } from 'antd';

const TYPING_PAUSE_MS = 300;

interface SearchBoxProps {
  /** What the list is searched for now. */
  value: string;
  loading: boolean;
  onSearch(value: string): void;
}

/** The search box above the conversations in a state. Searches while typing, after a short pause. */
const SearchBox = ({ value, loading, onSearch }: SearchBoxProps) => {
  const [text, setText] = useState(value);
  const searchedFor = useRef(value);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Changed from elsewhere, such as by going back. What was typed here isn't overwritten.
  useEffect(() => {
    if (value === searchedFor.current) return;
    clearTimeout(timer.current);
    searchedFor.current = value;
    setText(value);
  }, [value]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const search = (typed: string) => {
    clearTimeout(timer.current);
    const next = typed.trim();
    if (next === searchedFor.current) return;
    searchedFor.current = next;
    onSearch(next);
  };

  return (
    <Space size={8}>
      <span>Search:</span>
      <Input.Search
        aria-label="Search"
        allowClear
        dir="auto"
        placeholder="Conversation number, person name, phone number or CNIC"
        style={{ width: 460 }}
        value={text}
        loading={loading}
        onChange={event => {
          const typed = event.target.value;
          setText(typed);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => search(typed), TYPING_PAUSE_MS);
        }}
        // Enter, the button or clearing doesn't wait.
        onSearch={search}
      />
    </Space>
  );
};

export default SearchBox;
